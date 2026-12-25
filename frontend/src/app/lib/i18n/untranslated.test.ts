// A text on screen written outside `t()` stays in English for everyone. This
// reads the source of the web app and of packages/ui, and fails with the file and the text, so a
// new one goes through the catalog. It looks in two ways:
//
//   1. Where a text is always shown (JSX text, a label, a title, a
//      placeholder), it accepts nothing with a letter in it.
//   2. Anywhere else (a constant, a notice, the value a function returns), it
//      accepts nothing that reads like English: a capitalized word, or two
//      words in a row.
//
// What is right to leave in English is listed below with its reason.
import { readdirSync, readFileSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";
import ts from "typescript";
import { expect, it } from "vitest";
import { SETTINGS_MODELS } from "@mike/client";

const SRC = resolve(__dirname, "../../..");
const ROOT = resolve(SRC, "../..");

const SHOWN =
    /^(aria-(label|description|roledescription|valuetext|placeholder)|title|alt|placeholder|label|description|subtitle|breadcrumbs|\w+(Label|Title|Description|Placeholder))$/;

// `SearchBar` and `AbortError` are names in the code, not words.
const reads = (text: string) =>
    (/^[\p{Lu}“][\p{Ll}’']/u.test(text) && !/^(\p{Lu}+\p{Ll}+){2,}$/u.test(text)) ||
    /\p{L}{2,}[ ,]+\p{L}{2,}/u.test(text);

// Written the same in every language: product names, file names, and examples
// of an address or a region. Add one only when a Spanish speaker would write
// it in the same way.
const NAMES = [
    "Airtable",
    "Alibaba",
    "Amazon Bedrock",
    "Anthropic",
    "Anthropic (Claude)",
    "Azure AI Foundry",
    "Azure OpenAI",
    "Brave Search",
    "Claude",
    "DeepSeek Search",
    "DuckDuckGo",
    "Gmail",
    "Google",
    "Google (Gemini)",
    "Google Calendar",
    "Google Drive",
    "Google Vertex AI",
    "IDE",
    "Id.",
    "Lawve",
    "Legal Data Hunter",
    "Linear",
    "LinkedIn",
    "Midpage",
    "Mike",
    "Mistral AI",
    "Moonshot AI",
    "Notion",
    "Open-Legal-Products/mike-workflows",
    "OpenAI",
    "OpenCode Go",
    "OpenRouter",
    "SKILL.md",
    "Slack",
    "Tavily",
    "V",
    "Vercel AI Gateway",
    "us-east-1",
    "Xiaomi",
    "Zhipu AI",
    "x", // "3x4", the size of a table
    "xAI",
    '{"X-API-Key":"secret"}',
];

// English on purpose, and never shown as it is. `texts` left out: the whole
// file is about such texts. Never leave it out for a screen, where a new text
// would pass unseen.
const NOT_SHOWN: { file: string; texts?: string[]; why: string }[] = [
    // Tables from the English a value arrives in to the Spanish shown for it.
    { file: "app/lib/userFacingError.ts", why: "what the server and packages/ answer, as keys" },
    { file: "app/onboarding/options.ts", why: "stored values, shown through lib/i18n/names" },
    { file: "app/lib/untitledChat.ts", why: "stored names, as keys" },
    { file: "app/lib/chileLegalSources.ts", why: "details the server names, as keys" },
    {
        file: "app/components/playbooks/playbookRules.ts",
        texts: ["New rule", "Describe the contract term this rule looks for."],
        why: "stored texts, as keys",
    },
    { file: "app/components/playbooks/playbookJurisdictions.ts", why: "stored values" },
    { file: "app/components/history/auditPresentation.ts", texts: [
        "Item", "Recipient", "Member", "Provider", "Organization", "Document", "Chat", "Workflow", "Review",
        "Playbook run", "Playbook", "Chats", "Account", "Memory",
    ], why: "keys of its table of labels" },
    // Stored or sent as they are; the screens translate them when they show them.
    { file: "app/components/tabular/columnPresets.ts", why: "prompts for the model" },
    { file: "app/components/workflows/languages.ts", why: "stored values, shown through languageLabel" },
    { file: "app/components/workflows/NewWorkflowModal.tsx", texts: ["English", "Other", "United States", "Canada"], why: "stored values" },
    { file: "app/components/workflows/practices.ts", texts: ["General Transactions"], why: "stored value" },
    { file: "app/components/projects/ProjectPracticeField.tsx", texts: ["Other"], why: "stored value" },
    { file: "app/contexts/UserProfileContext.tsx", texts: ["Free"], why: "stored value" },
    { file: "app/hooks/useAssistantChat.ts", texts: ["New Chat"], why: "stored name" },
    { file: "app/components/assistant/ChatInput.tsx", texts: ["Untitled playbook"], why: "stored name" },
    { file: "app/components/assistant/ChatView.tsx", texts: ["Untitled playbook"], why: "stored name" },
    { file: "app/components/playbooks/PlaybookDetailsModal.tsx", texts: ["Untitled playbook"], why: "stored name" },
    { file: "app/components/playbooks/PlaybookPickerModal.tsx", texts: ["Untitled playbook"], why: "stored name" },
    { file: "app/components/playbooks/PlaybookRunsTable.tsx", texts: ["Untitled playbook"], why: "stored name" },
    { file: "app/components/playbooks/PlaybooksWorkspace.tsx", texts: ["Untitled playbook", "Local"], why: "stored name; a model's source" },
    { file: "app/components/playbooks/PlaybookRuns.tsx", texts: ["Untitled document"], why: "stored name" },
    { file: "app/components/shared/SidebarPlaybookRunItem.tsx", texts: ["Untitled document", "Untitled playbook"], why: "stored names" },
    { file: "app/components/assistant/ModelToggle.tsx", texts: ["Local"], why: "a model's source" },
    { file: "app/components/assistant/AskInputPopup.tsx", texts: [
        "Connector action", "Approved", "Rejected", ". Skipped document request.", ". Documents attached:",
        "Decisions on Mike's requested actions", "Responses to Mike's questions",
    ], why: "the answer sent to the model" },
    { file: "app/components/workflows/UseWorkflowModal.tsx", texts: ["implement workflow"], why: "sent to the model" },
    { file: "app/components/workflows/workflowZipExport.ts", why: "a SKILL.md for other assistants" },
    // Caught or replaced before anybody reads them.
    { file: "app/api/[...path]/route.ts", texts: ["The API is temporarily unavailable."], why: "a server answer" },
    { file: "app/lib/authApi.ts", texts: ["Authentication could not be completed."], why: "a server answer" },
    { file: "app/lib/mikeApi.ts", texts: ["Something went wrong. Please try again.", "The request could not be completed. Please try again."], why: "server answers" },
    { file: "app/(pages)/settings/connectors/page.tsx", texts: ["OAuth authorization was cancelled."], why: "caught by its type" },
    { file: "app/components/settings/useGoogleConnector.ts", texts: ["Authorization cancelled."], why: "caught by its type" },
    // For whoever runs or supports the deployment.
    { file: "app/lib/errorReporting.ts", why: "diagnostics" },
    { file: "app/lib/backendOrigin.ts", why: "the server's log" },
    { file: "app/lib/securityHeaders.ts", why: "names of HTTP headers" },
    { file: "app/verify-mfa/page.tsx", texts: ["Authenticator app"], why: "a preview for development" },
    { file: "app/hooks/useCrashBoundary.ts", texts: ["Error reference:"], why: "for the support team" },
    // Compared with, never written.
    { file: "app/components/settings/ByokProviderModal.tsx", texts: ["the organization's"], why: "an option of ApiKeyField" },
    { file: "app/components/settings/WebSearchSection.tsx", texts: ["the organization's"], why: "an option of ApiKeyField" },
    { file: "app/components/shared/views/docxReplay.ts", why: "names of the .docx format" },
    { file: "app/lib/settingsSearch.ts", why: "words the search passes over" },
    {
        file: "packages/ui/src/ModelToggleUI.tsx",
        texts: ["Configured", "Local", "Other providers"],
        why: "ids of groups, shown through GROUP_LABELS",
    },
    // packages/client
    { file: "packages/client/src/serverMessages.ts", why: "what the server answers, as keys" },
    { file: "packages/client/src/i18n/storedNames.ts", why: "stored names, as keys" },
    { file: "packages/client/src/messageExcerpts.ts", why: "sent to the model" },
    {
        file: "packages/client/src/modelCatalog.ts",
        texts: [
            ...SETTINGS_MODELS.map((model) => model.label),
            "Amazon", "Azure", "Bedrock", "Foundry", "Gemini", "Meta", "Ollama", "Vercel", "Vertex",
        ],
        why: "names of models and providers",
    },
    {
        file: "packages/client/src/modelCatalog.ts",
        texts: ["Custom", "Direct", "Local", "Other providers"],
        why: "ids of groups and sources, translated where they are shown",
    },
    { file: "packages/client/src/sentryEvent.ts", why: "diagnostics" },
    { file: "packages/client/src/sentryPrivacy.ts", why: "diagnostics" },
    {
        file: "packages/client/src/userError.ts",
        texts: ["Request ID:", "Error code:", "HTTP status:", "Category:", "Page:", "Client:", "Time:", "Browser:"],
        why: "for the support team",
    },
    // The Word add-in
    { file: "word-addin/src/taskpane/lib/editMessages.ts", why: "what the layer over Word answers, as keys" },
    { file: "word-addin/src/taskpane/hooks/useWordDoc.ts", why: "read by the model; wordAddin/editMessages.test.ts holds each to an entry" },
    { file: "word-addin/src/taskpane/hooks/useWordTrackedEdits.ts", why: "read by the model; wordAddin/editMessages.test.ts holds each to an entry" },
    { file: "word-addin/src/taskpane/lib/editApplyOutcome.ts", why: "read by the model; wordAddin/editMessages.test.ts holds each to an entry" },
    { file: "word-addin/src/taskpane/lib/trackedEditCleanup.ts", why: "read by the model; wordAddin/editMessages.test.ts holds each to an entry" },
    { file: "word-addin/src/taskpane/lib/wordChatEvents.ts", why: "sent to the model" },
    { file: "word-addin/src/taskpane/lib/wordDocumentIdentity.ts", texts: ["Word document"], why: "sent to the model" },
    { file: "word-addin/src/taskpane/components/playbooks/PlaybookModal.tsx", texts: ["Untitled playbook"], why: "stored name" },
    {
        file: "word-addin/src/taskpane/hooks/useWordAssistantChat.ts",
        texts: [
            "The chat session changed; the tool did not run.",
            "No valid edits in tool input.",
            "Word did not return an edit result.",
            "Unknown client tool:",
            "The Word add-in failed to execute the tool.",
        ],
        why: "sent to the model",
    },
    { file: "word-addin/src/taskpane/hooks/useWordAssistantChat.ts", texts: ["Assistant"], why: "for the support team" },
    { file: "word-addin/src/taskpane/lib/localWordChatSaves.ts", texts: ["Assistant"], why: "stored name" },
    { file: "word-addin/src/taskpane/lib/workflowMetadata.ts", why: "stored values, shown through i18n/names" },
    { file: "word-addin/src/taskpane/components/assistant/ModelToggle.tsx", texts: ["Local"], why: "a model's source" },
    { file: "word-addin/src/taskpane/components/assistant/ChatInput.tsx", texts: ["Assistant"], why: "for the support team" },
    { file: "word-addin/src/taskpane/components/assistant/ChatView.tsx", texts: ["Assistant"], why: "for the support team" },
    { file: "word-addin/src/taskpane/components/quick-actions/DocumentActions.tsx", texts: ["Quick actions"], why: "for the support team" },
    { file: "word-addin/src/taskpane/components/workflows/WorkflowPicker.tsx", texts: ["Workflows"], why: "for the support team" },
    { file: "word-addin/src/taskpane/api/client.ts", texts: ["API error:"], why: "replaced before anybody reads it" },
    { file: "word-addin/src/taskpane/api/stream.ts", texts: ["Chat stream ended before the completion marker."], why: "replaced before anybody reads it" },
    { file: "word-addin/src/taskpane/lib/errorReporting.ts", why: "diagnostics" },
    { file: "word-addin/src/taskpane/lib/networkError.ts", texts: ["— caused by"], why: "diagnostics" },
];

// An address reads the same in every language.
const ADDRESS = /^https?:\/\/\S+$/;

// Code that only looks like words. A text that is always shown is never taken
// for code: "Owner/Admin" and "text-based" are English there.
const CODE = [
    /^\[[\w/-]+\] /, // the tag of a log line
    /^[\w.+-]*\/[\w.+-]+(,|$)/, // MIME types, and the name of a repository
    /^\.\w+,/, // file extensions
    /^popup,/, // the features of a window
    // CSS classes
    /(^|\s)(focus-visible:\S+|grid|inline-flex|flex|truncate|(h|w|p[xylrtb]?|m[xylrtb]?|bg|text|font|outline|transition|rounded|shadow|gap|items)-[\w[.-]+)(\s|$)/,
    /^0 solid /, // a border
    /^inset\(/,
    /^\[&/, // more CSS classes
    /^stop-color /, // a transition
    /^<\w+ /, // markup
];

const NEVER_SHOWN_ATTRIBUTE =
    /^(className|\w+ClassName|class|style|id|key|type|role|href|src|variant|viewBox|rel|autoComplete|data-.+)$/;
const NEVER_SHOWN_CALL =
    /^(cn|clsx|cva|console\.\w+|Set|(Type)?Error|DOMException|[\s\S]+\.(includes|startsWith|endsWith|has|get|set|append|closest|matches|querySelector(All)?|addEventListener|removeEventListener|setAttribute|setProperty|test|split|warn|error))$/

/** Whether the syntax around a string already says that nobody reads it. */
function isCode(node: ts.Node, tree: ts.SourceFile): boolean {
    let child = node;
    for (let parent = node.parent; parent; child = parent, parent = parent.parent) {
        if (ts.isBlock(parent) || ts.isJsxElement(parent)) return false;
        if (ts.isImportDeclaration(parent) || ts.isExportDeclaration(parent)) return true;
        if (ts.isTypeNode(parent) || ts.isCaseClause(parent)) return true;
        if (ts.isElementAccessExpression(parent)) return true;
        if (ts.isJsxAttribute(parent)) return NEVER_SHOWN_ATTRIBUTE.test(parent.name.getText(tree));
        if (ts.isPropertyAssignment(parent)) {
            if (parent.name === child) return true;
            if (/^(supportNote|class|\w*ClassName)$/.test(parent.name.getText(tree))) return true;
        }
        if (ts.isBinaryExpression(parent) && /^[!=]==?$/.test(parent.operatorToken.getText(tree)))
            return true;
        if (ts.isCallExpression(parent) || ts.isNewExpression(parent)) {
            const name = parent.expression.getText(tree);
            // The catalog's own test reads what `t()` receives.
            if (/^t(\.plural)?$/.test(name) || NEVER_SHOWN_CALL.test(name)) return true;
        }
        if (ts.isExpressionStatement(parent)) return parent.expression === node; // "use client"
    }
    return false;
}

const isText = (node: ts.Node): node is ts.LiteralLikeNode =>
    ts.isJsxText(node) || ts.isStringLiteral(node) || ts.isTemplateLiteralToken(node);

/** Whether the string is in one of the places where a text is always shown. */
function isShown(node: ts.Node, tree: ts.SourceFile): boolean {
    if (ts.isJsxText(node)) return true;
    let child = node;
    for (let parent = node.parent; parent; child = parent, parent = parent.parent) {
        if (ts.isJsxExpression(parent) && !ts.isJsxAttribute(parent.parent)) return true;
        if (ts.isJsxAttribute(parent) || ts.isPropertyAssignment(parent))
            return parent.name !== child && SHOWN.test(parent.name.getText(tree).replace(/["']/g, ""));
        if (ts.isConditionalExpression(parent) && parent.condition === child) return false;
        const passesOn =
            ts.isConditionalExpression(parent) ||
            ts.isBinaryExpression(parent) ||
            ts.isTemplateExpression(parent) ||
            ts.isTemplateSpan(parent) ||
            ts.isArrayLiteralExpression(parent) ||
            ts.isParenthesizedExpression(parent) ||
            ts.isAsExpression(parent) ||
            ts.isJsxExpression(parent);
        if (!passesOn) return false;
    }
    return false;
}

type Finding = { file: string; line: number; text: string };

function untranslated(file: string, source: string): Finding[] {
    const tree = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true);
    const found: Finding[] = [];
    const visit = (node: ts.Node) => {
        // The stylesheet of a <style> is JSX text too.
        if (ts.isJsxElement(node) && node.openingElement.tagName.getText(tree) === "style") return;
        if (isText(node)) {
            const text = node.text.replace(/&\w+;/g, " ").replace(/\s+/g, " ").trim();
            const wrong =
                /\p{L}/u.test(text) &&
                !ADDRESS.test(text) &&
                !isCode(node, tree) &&
                (isShown(node, tree) || (reads(text) && !CODE.some((pattern) => pattern.test(text))));
            if (wrong) {
                const { line } = tree.getLineAndCharacterOfPosition(node.getStart(tree));
                found.push({ file, line: line + 1, text });
            }
        }
        ts.forEachChild(node, visit);
    };
    visit(tree);
    return found;
}

function sourceFiles(dir: string): string[] {
    return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
        const path = join(dir, entry.name);
        if (entry.isDirectory()) return entry.name === "__tests__" ? [] : sourceFiles(path);
        const isSource = /\.tsx?$/.test(entry.name) && !/\.(test|stories)\./.test(entry.name);
        return isSource && !path.endsWith(join("i18n", "es.ts")) ? [path] : [];
    });
}

const texts = (source: string) => untranslated("x.tsx", source).map(({ text }) => text);

it.each([
    ["<p>Save changes</p>", "Save changes"],
    ["<p>{count} files</p>", "files"],
    ['<p>{ok ? "Saved" : t("Failed")}</p>', "Saved"],
    ['<p>{name || "untitled"}</p>', "untitled"],
    ["<p>{`page ${page}`}</p>", "page"],
    ["<b>I</b>", "I"],
    ["<b>Owner/Admin</b>", "Owner/Admin"],
    ["<p>Your full text-based history</p>", "Your full text-based history"],
    ['<button aria-label="close" />', "close"],
    ['<input placeholder={busy ? t("Wait") : "Search"} />', "Search"],
    ['<img alt={`Photo of ${name}`} />', "Photo of"],
    ['<Modal breadcrumbs={["Projects", name]} />', "Projects"],
    ['const tabs = [{ id: "all", label: "all" }];', "all"],
    ['const EMPTY = "Nothing here yet";', "Nothing here yet"],
    ['const roleLabel = (role) => (role ? "Owner" : t("Member"));', "Owner"],
    ['function title() { return "Page not found"; }', "Page not found"],
    ['setError("Could not save")', "Could not save"],
    ['notifyError(error, { action: "save the file" })', "save the file"],
    ['describe(error, "confirm your request")', "confirm your request"],
    ['function Row({ empty = "No rows" }) {}', "No rows"],
    ['throw new UserVisibleError("The file is too large.")', "The file is too large."],
])("sees the English in %s", (source, text) => {
    expect(texts(source)).toEqual([text]);
});

it.each([
    '"use client";',
    'import { Modal } from "./Modal page";',
    '<p className="font-medium text-gray-900">{t("Save changes")}</p>',
    '<p title={t("Page {page}", { page: "One" })}>{kind === "Big file" && count}</p>',
    "<p>—&nbsp;{count} · 1</p>",
    "<style>{`p { color: red }`}</style>",
    '<input placeholder="https://example.com" />',
    'const ROW = "flex min-w-64 items-center";',
    'const CARD = "rounded-lg border shadow-sm";',
    'throw new Error("Unexpected end of stream")',
    'console.error("Could not load", error)',
    'if (event.key === "Enter") go();',
    'setError("unreadable")',
])("leaves alone %s", (source) => {
    expect(texts(source)).toEqual([]);
});

// The web app's files by their path in src/; the others' from the root.
const named = [
    ...sourceFiles(SRC).map((path) => [relative(SRC, path), path] as const),
    ...["packages/ui/src", "packages/client/src", "word-addin/src"]
        .flatMap((dir) => sourceFiles(join(ROOT, dir)))
        .map((path) => [relative(ROOT, path), path] as const),
].map(([name, path]) => ({ file: name.split(sep).join("/"), path }));
const files = named.map(({ file }) => file);
const found = named.flatMap(({ file, path }) => untranslated(file, readFileSync(path, "utf8")));
const isListed = ({ file, text }: Finding) =>
    NOT_SHOWN.some((item) => item.file === file && (item.texts?.includes(text) ?? true));

it("shows no text of the web app, the packages or the Word add-in outside t()", () => {
    expect(files.length).toBeGreaterThan(400);
    expect(files).toContain("packages/ui/src/ToastUI.tsx");
    expect(files).toContain("packages/client/src/userError.ts");
    expect(files).toContain("word-addin/src/taskpane/App.tsx");
    expect(
        found
            .filter((item) => !NAMES.includes(item.text) && !isListed(item))
            .map(({ file, line, text }) => `${file}:${line} ${text}`),
        "English outside t(). Wrap it in t() and add it to the catalog, or list it in NOT_SHOWN with the reason it stays in English.",
    ).toEqual([]);
});

it("keeps no exception that is no longer needed", () => {
    expect(NAMES.filter((name) => !found.some(({ text }) => text === name))).toEqual([]);
    expect(
        NOT_SHOWN.flatMap(({ file, texts: listed }) => {
            const there = found.filter((item) => item.file === file).map(({ text }) => text);
            if (!listed) return there.length === 0 ? [file] : [];
            return listed.filter((text) => !there.includes(text)).map((text) => `${file} ${text}`);
        }),
        "These exceptions match nothing any more. Remove them from NOT_SHOWN.",
    ).toEqual([]);
});
