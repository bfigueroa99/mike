// Keeps serverMessages.ts in step with the backend (UI-ES-I): every sentence a
// person can read in a refusal of the covered files has its entry, and every
// entry still matches a sentence one of them writes.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import ts from "typescript";
import { describe, expect, it, vi } from "vitest";
import { MikeApiError } from "@/app/lib/mikeApi";
import {
    describeError,
    interfaceMessage,
    userFacingApiError,
} from "@/app/lib/userFacingError";
import { ES } from "./i18n/es";
import { SERVER_MESSAGES, SERVER_MESSAGE_SOURCES, serverMessage } from "./serverMessages";

const BACKEND = resolve(__dirname, "../../../../backend/src");

/** Functions and errors whose first sentence ends up in a `detail`. */
const REFUSALS = new Set([
    "BlockedDestinationError",
    "GoogleDriveAuthRequiredError",
    "GoogleDriveUserError",
    "GoogleWorkspaceError",
    "GoogleWriteUncertainError",
    "McpOAuthRequiredError",
    "PlaybookRequestError",
    "ProviderConfigurationError",
    "UploadSessionValidationError",
    "UserFacingError",
    "authError",
    "err",
    "failure",
    "missingApiKey",
    "rateLimitedBody",
    "sentences.push",
    "unavailableTool",
]);

/**
 * Functions, tables and constants whose sentences travel some other way: in a
 * variable, or as the `error` a run or an import is stored with.
 */
const SHOWN = new Set([
    "INTERRUPTED_IMPORT_ERROR",
    "INTERRUPTED_RUN_ERROR",
    "MESSAGES",
    "SETTINGS_REQUIREMENT",
    "TOOL_ERROR_MESSAGE",
    "WEB_TOOL_ERROR_MESSAGES",
    "googleServiceUnavailableMessage",
    "notOfferedOnDesktopMessage",
    "playbookImportFailureMessage",
    "runFailureMessage",
    "validateOpenSourceWorkflow",
    "zipExportLimitDetail",
]);

/**
 * What the model reads, not the person: the tools' own refusals. A failed
 * tool's block shows one of the few sentences listed in SHOWN instead.
 */
const READ_BY_THE_MODEL = /^modules\/chat\/engine\/tools\//;

/** Where the sentences a failed or stopped answer ends with are written. */
const ANSWER_FAILURES = new Set([
    "lib/llm/providerErrors.ts",
    "lib/streamRuns.ts",
    "modules/chat/chat.desktopJournal.ts",
    "modules/chat/chat.routes.ts",
    "modules/chat/engine/streaming.ts",
]);

/** The other 5xx answers and the Word add-in's own contract. */
const DEVELOPER_SENTENCES = new Set([
    "Generation failed",
    "Invalid upload session request",
    "LLM returned an empty prompt",
    "Manifest signing key is misconfigured",
    "No edit fields supplied",
    "Organization resources lookup failed",
    "Unknown or expired tool call",
    "Workflow type must be 'assistant' or 'tabular'.",
]);

/**
 * Sentences no screen shows. "Failed to …" goes with a 5xx, which the web app
 * replaces by its own sentence. The rest name a field of the request: they
 * answer a client that broke the API's contract, which the web app does not.
 */
function isForDevelopers(sentence: string): boolean {
    return (
        /^Failed to /.test(sentence) ||
        /^[a-z]/.test(sentence) ||
        /^\{(field|key|family)\}/.test(sentence) ||
        /^(Unsupported|Invalid) (field|\w*\s?\w+ field|preference|\w+[A-Z_]\w*|\{field\})/.test(
            sentence,
        ) ||
        /^Expected (a JSON object|one of)/.test(sentence) ||
        DEVELOPER_SENTENCES.has(sentence)
    );
}

function sourceFiles(dir: string): string[] {
    return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
        const path = join(dir, entry.name);
        if (entry.isDirectory()) {
            return entry.name === "__tests__" ? [] : sourceFiles(path);
        }
        return /\.ts$/.test(entry.name) && !/\.test\./.test(entry.name)
            ? [path]
            : [];
    });
}

/** A literal's text, with `{name}` where the code fills something in. */
function sentenceOf(node: ts.Node): string | null {
    if (ts.isStringLiteralLike(node)) return node.text;
    if (ts.isTemplateExpression(node)) {
        return node.templateSpans.reduce(
            (text, span) =>
                `${text}{${/(\w+)\W*$/.exec(span.expression.getText())?.[1] ?? "value"}}${span.literal.text}`,
            node.head.text,
        );
    }
    if (
        ts.isBinaryExpression(node) &&
        node.operatorToken.kind === ts.SyntaxKind.PlusToken
    ) {
        const [left, right] = [sentenceOf(node.left), sentenceOf(node.right)];
        return left === null || right === null ? null : left + right;
    }
    return null;
}

/** Every branch of `a ? b : c`, `a ?? b` and `a || b`. */
function branches(node: ts.Expression): ts.Expression[] {
    if (ts.isParenthesizedExpression(node) || ts.isAsExpression(node)) {
        return branches(node.expression);
    }
    if (ts.isConditionalExpression(node)) {
        return [...branches(node.whenTrue), ...branches(node.whenFalse)];
    }
    if (
        ts.isBinaryExpression(node) &&
        [ts.SyntaxKind.QuestionQuestionToken, ts.SyntaxKind.BarBarToken].includes(
            node.operatorToken.kind,
        )
    ) {
        return [...branches(node.left), ...branches(node.right)];
    }
    return [node];
}

/** What a call calls; for `super(…)`, the class it extends. */
function calleeOf(node: ts.CallExpression | ts.NewExpression): string {
    if (node.expression.kind !== ts.SyntaxKind.SuperKeyword) {
        return node.expression.getText();
    }
    const owner = ts.findAncestor(node, ts.isClassLike);
    return owner?.heritageClauses?.[0]?.types[0]?.expression.getText() ?? "";
}

/** Sentence -> the backend files that write it. */
function backendSentences(): Map<string, string[]> {
    const sources = sourceFiles(BACKEND).map((path) => ({
        file: relative(BACKEND, path),
        source: ts.createSourceFile(
            path,
            readFileSync(path, "utf8"),
            ts.ScriptTarget.Latest,
            true,
        ),
    }));
    const constants = new Map<string, string>();
    for (const { source } of sources) {
        const visit = (node: ts.Node) => {
            if (
                ts.isVariableDeclaration(node) &&
                ts.isIdentifier(node.name) &&
                node.initializer
            ) {
                const text = sentenceOf(node.initializer);
                if (text?.includes(" ")) constants.set(node.name.text, text);
            }
            ts.forEachChild(node, visit);
        };
        visit(source);
    }

    const found = new Map<string, string[]>();
    for (const { file, source } of sources) {
        const add = (expression: ts.Expression) => {
            for (const branch of branches(expression)) {
                const text = ts.isIdentifier(branch)
                    ? constants.get(branch.text)
                    : sentenceOf(branch);
                if (text?.includes(" ") && !isForDevelopers(text)) {
                    found.set(text, [...(found.get(text) ?? []), file]);
                }
            }
        };
        const addReturned = (node: ts.Node) => {
            if (ts.isReturnStatement(node) && node.expression) add(node.expression);
            ts.forEachChild(node, addReturned);
        };
        const visit = (node: ts.Node) => {
            if (
                (ts.isFunctionDeclaration(node) || ts.isVariableDeclaration(node)) &&
                (SHOWN.has(node.name?.getText() ?? "") ||
                    /^[A-Z][A-Z0-9_]*_DETAILS?$/.test(node.name?.getText() ?? ""))
            ) {
                if (ts.isFunctionDeclaration(node)) addReturned(node);
                else if (node.initializer && ts.isObjectLiteralExpression(node.initializer)) {
                    for (const row of node.initializer.properties) {
                        if (ts.isPropertyAssignment(row)) add(row.initializer);
                    }
                } else if (node.initializer) add(node.initializer);
            }
            // A rate limiter's own sentence.
            if (
                ts.isPropertyAssignment(node) &&
                node.name.getText() === "message" &&
                node.parent.parent.getText().startsWith("makeLimiter(")
            ) {
                add(node.initializer);
            }
            if (READ_BY_THE_MODEL.test(file)) return void ts.forEachChild(node, visit);
            if (ts.isPropertyAssignment(node) && node.name.getText() === "detail") {
                add(node.initializer);
            }
            if (
                (ts.isCallExpression(node) || ts.isNewExpression(node)) &&
                REFUSALS.has(calleeOf(node))
            ) {
                node.arguments?.forEach(add);
            }
            // What a stopped answer says is an event's message, and the reasons a
            // provider refuses are what these functions return.
            if (
                ANSWER_FAILURES.has(file) &&
                (ts.isReturnStatement(node) ||
                    ts.isArrowFunction(node) ||
                    ts.isVariableDeclaration(node) ||
                    (ts.isPropertyAssignment(node) && node.name.getText() === "message"))
            ) {
                const value = ts.isReturnStatement(node)
                    ? node.expression
                    : ts.isArrowFunction(node)
                      ? node.body
                      : node.initializer;
                if (value && ts.isExpression(value)) {
                    for (const branch of branches(value)) {
                        if (/[a-z] .*[.}]$/.test(sentenceOf(branch) ?? "")) add(branch);
                    }
                }
            }
            ts.forEachChild(node, visit);
        };
        visit(source);
    }
    return found;
}

/** Two sentences are the same when only the names they fill in differ. */
const shape = (sentence: string) => sentence.replace(/\{[^{}]*\}/g, "{}");

const covered = (file: string) =>
    SERVER_MESSAGE_SOURCES.some((source) => file.startsWith(source));

describe("the server's sentences", () => {
    const all = backendSentences();
    const sentences = new Map([...all].filter(([, files]) => files.some(covered)));

    it("reads the backend's sentences (a positive control)", () => {
        expect(all.size).toBeGreaterThan(300);
        // A refusal, a table's row, a template and a concatenation.
        expect(sentences.has("Single sign-on is not enabled.")).toBe(true);
        expect(sentences.has("Authenticator apps are not enabled.")).toBe(true);
        expect([...sentences.keys()].map(shape)).toContain(
            "Password must be at least {} characters.",
        );
        expect(
            [...sentences.keys()].some((sentence) =>
                sentence.startsWith("Sign-up isn't open on this Mike deployment yet, because it can't send"),
            ),
        ).toBe(true);
    });

    it("covers files and folders that exist", () => {
        for (const source of SERVER_MESSAGE_SOURCES) {
            expect(existsSync(join(BACKEND, source)), source).toBe(true);
        }
    });

    it("shows every one of them in the interface's language", () => {
        const listed = new Set([...SERVER_MESSAGES.keys()].map(shape));
        const missing = [...sentences]
            .filter(
                ([sentence]) =>
                    !listed.has(shape(sentence)) &&
                    // The few the web app also throws itself.
                    interfaceMessage(sentence) === sentence,
            )
            .map(([sentence, files]) => `${files[0]}: ${sentence}`);
        expect(missing).toEqual([]);
    });

    it("keeps no entry that no covered file writes", () => {
        const written = new Set([...sentences.keys()].map(shape));
        expect(
            [...SERVER_MESSAGES.keys()].filter(
                (sentence) => {
                    const text = shape(sentence);
                    // One sentence, or two the server joins with a space.
                    return (
                        !written.has(text) &&
                        ![...written].some(
                            (first) =>
                                text.startsWith(`${first} `) &&
                                written.has(text.slice(first.length + 1)),
                        )
                    );
                },
            ),
        ).toEqual([]);
    });

    it("takes a filled-in sentence to its own text and no other", () => {
        const fill = (text: string) =>
            text.replace(/\{(\w+)\}/g, (_, name: string) => `<${name}>`);
        for (const [sentence, text] of SERVER_MESSAGES) {
            expect(serverMessage(fill(sentence)), sentence).toBe(fill(text));
        }
    });

    it("fills in only what the sentence brings", () => {
        const names = (value: string) => new Set(value.match(/\{\w+\}/g));
        const unknown = [...SERVER_MESSAGES].filter(
            ([sentence, text]) =>
                [...names(text)].some((name) => !names(sentence).has(name)),
        );
        expect(unknown).toEqual([]);
    });

    it("leaves out nothing the sentence brings", () => {
        // These repeat a name the text already gives, or carry a word
        // of English grammar.
        const REDUNDANT = new Set(["{address}", "{item}", "{label}", "{provider2}", "{s}", "{verb}"]);
        const lost = [...SERVER_MESSAGES].flatMap(([sentence, text]) =>
            (sentence.match(/\{\w+\}/g) ?? []).filter(
                (name) => !text.includes(name) && !REDUNDANT.has(name),
            ),
        );
        expect(lost).toEqual([]);
    });
});

describe("serverMessage", () => {
    it("reaches the screen through describeError and userFacingApiError", () => {
        const refusal = new MikeApiError({ message: "Single sign-on is not available for this domain.", status: 403 });
        expect(describeError(refusal).message).toBe(ES["Single sign-on is not available for this domain."]);
        expect(userFacingApiError(refusal, "x")).toBe(ES["Single sign-on is not available for this domain."]);
    });

    it("says the two reasons an account cannot be deleted as one", () => {
        const members =
            "You are the only owner of Acme, Beta. Make another member an owner, or delete the organization, before deleting your account.";
        const content =
            "You are the only owner of Gamma, and must appoint another owner or explicitly delete the organization before deleting your account.";
        expect(serverMessage(`${members} ${content}`)).toBe(
            "Eres la única persona propietaria de Acme, Beta, que tiene otros miembros, y de Gamma, que tiene contenido. Antes de eliminar tu cuenta, nombra a otra persona propietaria en cada una o elimina la organización.",
        );
        expect(serverMessage(content)).toMatch(/propietaria de Gamma\. Antes/);
    });

    it("translates a fixed sentence", () => {
        expect(serverMessage("This account is being deleted.")).toBe(ES["This account is being deleted."]);
    });

    it("shows a sentence it does not know as it came", () => {
        expect(serverMessage("The moon is full.")).toBeNull();
        expect(serverMessage("toString")).toBeNull();
        expect(interfaceMessage("The moon is full.")).toBe("The moon is full.");
    });

    it("leaves an English interface alone", async () => {
        vi.stubEnv("NEXT_PUBLIC_UI_LANGUAGE", "en");
        vi.resetModules();
        try {
            const english = await import("./serverMessages");
            expect(english.serverMessage("This account is being deleted.")).toBeNull();
        } finally {
            vi.unstubAllEnvs();
            vi.resetModules();
        }
    });
});
