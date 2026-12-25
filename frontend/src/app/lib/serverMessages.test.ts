// Keeps serverMessages.ts in step with the backend (UI-ES-I): every sentence a
// person can read in a refusal has its entry, and every
// entry still matches a sentence the backend writes.
import { readdirSync, readFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import ts from "typescript";
import { describe, expect, it, vi } from "vitest";
import { MikeApiError } from "@/app/lib/mikeApi";
import {
    describeError,
    interfaceMessage,
    userFacingApiError,
} from "@/app/lib/userFacingError";
import { SERVER_MESSAGES, SHARED_ES as ES, serverMessage } from "@mike/client";

const BACKEND = resolve(__dirname, "../../../../backend/src");

/** Functions and errors whose first sentence ends up in a `detail`. */
const REFUSALS = new Set([
    "BlockedDestinationError",
    "ConnectorSetupError",
    "GoogleDriveAuthRequiredError",
    "GoogleDriveUserError",
    "GoogleWorkspaceError",
    "GoogleWriteUncertainError",
    "McpOAuthRequiredError",
    "PlaybookModelOutputError",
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
    "endpointHint",
    "googleDriveSetupInstructions",
    "googleServiceUnavailableMessage",
    "googleWorkspaceSetupInstructions",
    "notOfferedOnDesktopMessage",
    "playbookImportFailureMessage",
    "runFailureMessage",
    "setupInstructions",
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
    "modules/word-chat/wordChat.routes.ts",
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
 * Where a refusal's `detail` is a value this test cannot follow, and why it
 * loses no sentence: the caller writes it, and the caller is read too.
 */
const CARRIED = new Set([
    // Helpers that receive the sentence (REFUSALS names them).
    "lib/httpError.ts: detail",
    "lib/serviceResult.ts: detail",
    "modules/auth/auth.messages.ts: fallback",
    "modules/library/library.service.ts: detail",
    "modules/models/models.service.ts: detail",
    // The name of the field that came wrong: a broken client reads it.
    "modules/chat/engine/requestValidation.ts: detail",
    // Its sentences are pushed one by one (REFUSALS, sentences.push).
    "modules/user/user.routes.ts: describeAccountDeletionBlockers",
    // The page a connector's sign-in window closes with: its own `message`.
    "modules/user/user.routes.ts: JSON.stringify",
    // A failure's cause, for the log.
    "application/exports/requestExport.ts: errorMessage",
    "modules/models/models.service.ts: response.text",
    "lib/orgAccessOverrides.ts: detail",
]);

/**
 * Sentences no screen shows. "Failed to …" goes with a 5xx, which the web app
 * replaces by its own sentence. The rest name a field of the request: they
 * answer a client that broke the API's contract, which the web app does not.
 */
function isForDevelopers(sentence: string, refusal: boolean): boolean {
    return (
        (!refusal && /^Failed to /.test(sentence)) ||
        /^[a-z]/.test(sentence) ||
        /^\{(field|key|family)\}/.test(sentence) ||
        /^(Unsupported|Invalid) (field|\w*\s?\w+ field|preference|[a-z]\w*[A-Z_]\w*|\{field\})/.test(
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

/** Every branch of `a ? b : c`, `a ?? b`, `a || b` and `a && b`. */
function branches(node: ts.Expression): ts.Expression[] {
    if (ts.isParenthesizedExpression(node) || ts.isAsExpression(node)) {
        return branches(node.expression);
    }
    if (ts.isConditionalExpression(node)) {
        return [...branches(node.whenTrue), ...branches(node.whenFalse)];
    }
    if (
        ts.isBinaryExpression(node) &&
        node.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken
    ) {
        return branches(node.right);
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

/** Whether the `detail` is written next to a 4xx status. */
function isRefusal(detail: ts.PropertyAssignment): boolean {
    const status = detail.parent.properties.find(
        (property): property is ts.PropertyAssignment =>
            ts.isPropertyAssignment(property) && property.name.getText() === "status",
    );
    const answer = /\.status\((\d+)\)/.exec(detail.parent.parent.getText().split("{")[0]!)?.[1];
    const code = answer ?? status?.initializer.getText();
    return /^4\d\d$/.test(code ?? "");
}

/** Sentence -> the backend files that write it. */
function backendSentences(unreadable: string[] = []): Map<string, string[]> {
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
        /** The values a name of this file takes, or a function of it returns. */
        const valuesOf = (name: string): ts.Expression[] => {
            const values: ts.Expression[] = [];
            const collect = (node: ts.Node) => {
                if (
                    ts.isVariableDeclaration(node) &&
                    node.name.getText() === name &&
                    node.initializer
                ) {
                    const value = node.initializer;
                    if (!ts.isArrowFunction(value)) values.push(value);
                    else if (ts.isBlock(value.body)) returned(value.body);
                    else values.push(value.body);
                }
                if (ts.isFunctionDeclaration(node) && node.name?.text === name) returned(node);
                ts.forEachChild(node, collect);
            };
            const returned = (node: ts.Node) => {
                if (ts.isReturnStatement(node) && node.expression) values.push(node.expression);
                ts.forEachChild(node, returned);
            };
            collect(source);
            return values;
        };
        /** Adds a refusal's `detail`, following the names and calls of its file. */
        const addDetail = (expression: ts.Expression, refusal = false, depth = 0): void => {
            for (const branch of branches(expression)) {
                // What another function answered or threw, which is read there;
                // and an audit entry's facts, which are no sentence.
                if (
                    (ts.isPropertyAccessExpression(branch) &&
                        /^(detail|message|error|flags)$/.test(branch.name.text)) ||
                    ts.isObjectLiteralExpression(branch) ||
                    ts.isElementAccessExpression(branch) ||
                    branch.kind === ts.SyntaxKind.NullKeyword ||
                    branch.getText().startsWith("String(") ||
                    sentenceOf(branch) !== null
                ) {
                    add(branch, refusal);
                    continue;
                }
                const name = (/^(?:await )?([\w.]+)/.exec(branch.getText()) ?? [])[1] ?? branch.getText();
                if (SHOWN.has(name) || constants.has(name)) add(branch);
                else {
                    const values = depth < 3 ? valuesOf(name) : [];
                    if (values.length) values.forEach((value) => addDetail(value, refusal, depth + 1));
                    else if (!CARRIED.has(`${file}: ${name}`)) unreadable.push(`${file}: ${name}`);
                }
            }
        };
        const add = (expression: ts.Expression, refusal = false) => {
            for (const branch of branches(expression)) {
                const text = ts.isIdentifier(branch)
                    ? constants.get(branch.text)
                    : sentenceOf(branch);
                if (text?.includes(" ") && !isForDevelopers(text, refusal)) {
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
            if (
                ts.isPropertyAssignment(node) &&
                SHOWN.has(node.name.getText()) &&
                ts.isArrowFunction(node.initializer) &&
                !ts.isBlock(node.initializer.body)
            ) {
                add(node.initializer.body);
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
                addDetail(node.initializer, isRefusal(node));
            }
            // Why a playbook cannot run, and what a rule without an answer says.
            if (
                file.startsWith("modules/playbooks/") &&
                ts.isPropertyAssignment(node) &&
                /^(reason|analysis)$/.test(node.name.getText())
            ) {
                add(node.initializer);
            }
            if (ts.isShorthandPropertyAssignment(node) && node.name.text === "detail") {
                addDetail(node.name);
            }
            if (
                (ts.isCallExpression(node) || ts.isNewExpression(node)) &&
                REFUSALS.has(calleeOf(node))
            ) {
                node.arguments?.forEach((argument) => add(argument));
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

describe("the server's sentences", () => {
    const unreadable: string[] = [];
    const sentences = backendSentences(unreadable);

    it("reads the backend's sentences (a positive control)", () => {
        expect(sentences.size).toBeGreaterThan(300);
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

    it("can read every refusal", () => {
        // Write the sentence in the refusal, a constant or a function of the
        // same file; CARRIED is for a helper whose caller writes it.
        expect(unreadable).toEqual([]);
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

    it("keeps no entry that the backend no longer writes", () => {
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
            text.replace(/\{(\w+)\}/g, (_, name: string) =>
                // What fills a gap may hold spaces; a verb is one word.
                name === "verb" ? "are" : `<${name} x>`);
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
        // of English grammar or a parser's own complaint.
        const REDUNDANT = new Set(["{address}", "{item}", "{label}", "{provider2}", "{retryError}", "{s}", "{verb}"]);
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

    it("reads a long message in time that grows with its length", () => {
        const long =
            `Model ${" is not in your saved ".repeat(6400)}` +
            `${" models — open ".repeat(6400)}x`;
        const started = performance.now();
        expect(serverMessage(long)).toBeNull();
        expect(performance.now() - started).toBeLessThan(1000);
    });

    it("says the two reasons an account cannot be deleted as one", () => {
        const members =
            "You are the only owner of Acme, Beta. Make another member an owner, or delete the organization, before deleting your account.";
        const content =
            "You are the only owner of Gamma, and must appoint another owner or explicitly delete the organization before deleting your account.";
        expect(serverMessage(`${members} ${content}`)).toBe(
            "Eres la única persona propietaria de Acme, Beta, que tiene otros miembros, y de Gamma, donde no hay más miembros. Antes de eliminar tu cuenta, nombra a otra persona propietaria en cada una o elimina la organización.",
        );
        expect(serverMessage(content)).toMatch(/propietaria de Gamma\. Antes/);
    });

    it("keeps a whole list, a repeated phrase and nothing out of too short a message", () => {
        expect(
            serverMessage(
                "Amazon Bedrock models are not available in the desktop app while AWS_REGION, AWS_PROFILE are set in its environment. Select another model.",
            ),
        ).toContain("defina AWS_REGION, AWS_PROFILE.");
        expect(
            serverMessage('Model "a" is not available. b" is not available. Select another model.'),
        ).toBe("El modelo «a\" is not available. b» no está disponible. Elige otro.");
        // The end of the sentence overlaps what comes before the gap.
        expect(serverMessage("A ZIP download can include at most documents.")).toBeNull();
    });

    it("names the provider that is a description in the interface's language", () => {
        expect(
            serverMessage(
                "The OpenAI-compatible endpoint API key is not configured. Add your own key in Settings → API Keys or contact your administrator.",
            ),
        ).toContain("Endpoint compatible con OpenAI");
    });

    it("names no provider in English when a playbook lacks its key", () => {
        expect(serverMessage("Anthropic API key is not configured.")).toBe("Falta la clave de API (Anthropic).");
        expect(serverMessage("The selected provider API key is not configured.")).toBe(
            "Falta la clave de API (proveedor elegido).",
        );
        expect(serverMessage("Unsupported file type: unknown. Allowed: PDF")).toMatch(/: desconocido\./);
    });

    it("does not translate what the person wrote", () => {
        expect(
            serverMessage('Model "Project not found" is not available. Select another model.'),
        ).toBe("El modelo «Project not found» no está disponible. Elige otro.");
    });

    it("translates a fixed sentence", () => {
        expect(serverMessage("This account is being deleted.")).toBe(ES["This account is being deleted."]);
    });

    it("translates a sentence filled in inside another", () => {
        expect(
            serverMessage(
                'OpenRouter refused the request: "No provider" Check your OpenRouter account settings and billing, or select another model.',
            ),
        ).toBe(
            "OpenRouter rechazó la solicitud: «No provider» Revisa los ajustes y los pagos de tu cuenta de OpenRouter, o elige otro modelo.",
        );
    });

    it("ends a quoted reason at its last quotation mark", () => {
        expect(
            serverMessage(
                'OpenAI refused the request: "Model "gpt-5" requires a card" Check your OpenAI account settings and billing, or select another model.',
            ),
        ).toBe(
            "OpenAI rechazó la solicitud: «Model \"gpt-5\" requires a card» Revisa los ajustes y los pagos de tu cuenta de OpenAI, o elige otro modelo.",
        );
    });

    it("keeps what the server filled in, in its place", () => {
        expect(serverMessage("ana@example.com does not belong to a Mike user.")).toBe(
            "ana@example.com no es de una persona que use Mike.",
        );
        expect(
            serverMessage(
                'Model "gpt (beta) $&" is not available. Select another model.',
            ),
        ).toBe("El modelo «gpt (beta) $&» no está disponible. Elige otro.");
    });

    it("matches the whole sentence and nothing but its letters", () => {
        const known =
            "You are the only owner of Acme. Make another member an owner, or delete the organization, before deleting your account.";
        expect(serverMessage(known.replace("Acme", "Acme\nChile"))).toContain("Acme\nChile");
        expect(serverMessage(`${known} Then call us.`)).toBeNull();
        expect(serverMessage(known.replace("account.", "account!"))).toBeNull();
    });

    it("groups the digits of a limit", () => {
        expect(serverMessage("Custom instructions must be 8000 characters or fewer")).toContain("8.000");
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
            const english = await import("@mike/client");
            expect(english.serverMessage("This account is being deleted.")).toBeNull();
        } finally {
            vi.unstubAllEnvs();
            vi.resetModules();
        }
    });
});
