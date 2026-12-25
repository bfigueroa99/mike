// Every sentence the add-in's document layer writes about an edit reaches the
// card in the interface's language (UI-ES-K).
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import ts from "typescript";
import { describe, expect, it } from "vitest";
import { UserVisibleError } from "@mike/client";
import { editFault, editMessage } from "../../../word-addin/src/taskpane/lib/editMessages";
import {
    ANCHOR_CLEANUP_FAILURE,
    BOOKMARK_CLEANUP_FAILURE,
    cleanupSentence,
} from "../../../word-addin/src/taskpane/lib/trackedEditCleanup";
import {
    ALREADY_APPLIED_MESSAGE,
    UNVERIFIED_APPLY_MESSAGE,
} from "../../../word-addin/src/taskpane/lib/editApplyOutcome";

const HOOKS = resolve(__dirname, "../../../word-addin/src/taskpane/hooks");
// Never shown: it only names a thrown value in the console.
const LOG_ONLY = "Word operation failed.";

/** The sentences a file writes itself: outside t(), a throw and the console. */
function sentences(file: string): string[] {
    const tree = ts.createSourceFile(
        file, readFileSync(resolve(HOOKS, file), "utf8"), ts.ScriptTarget.Latest, true,
    );
    const found: string[] = [];
    const visit = (node: ts.Node) => {
        if (ts.isThrowStatement(node)) return;
        if (ts.isCallExpression(node) && /^(t|console\.\w+)$/.test(node.expression.getText(tree))) return;
        if (ts.isStringLiteralLike(node) && /^[A-Z].* .*\.$/.test(node.text)) found.push(node.text);
        if (ts.isTemplateExpression(node)) {
            const text = node.head.text + node.templateSpans.map((span) => `3${span.literal.text}`).join("");
            if (/^[A-Z].* .*\.$/.test(text)) found.push(text);
        }
        ts.forEachChild(node, visit);
    };
    visit(tree);
    return found.filter((text) => text !== LOG_ONLY);
}

describe("editFault", () => {
    it("tells the person what failed and keeps the English for the model and the record", () => {
        const refused = new UserVisibleError("Message not found", { kind: "not_found" });
        expect(editFault(refused, "Word couldn't apply this change.", "word.edit_apply")).toEqual({
            error: "Word couldn't apply this change.",
            viewError: "No se encontró el mensaje",
        });
    });

    it("is how the edits report every failure", () => {
        const source = readFileSync(resolve(HOOKS, "useWordTrackedEdits.ts"), "utf8");
        expect(source).not.toContain("reportFault");
        expect(source.match(/editFault\(/g)).toHaveLength(5);
    });
});

describe("editMessage", () => {
    const written = ["useWordDoc.ts", "useWordTrackedEdits.ts", "../lib/editApplyOutcome.ts"].flatMap(sentences);

    it("reads the document layer's sentences (a positive control)", () => {
        expect(written.length).toBeGreaterThan(25);
        expect(written).toContain("Found 3 exact matches; no edit was applied.");
    });

    it("shows every one of them in the interface's language", () => {
        expect(written.filter((text) => editMessage(text) === text)).toEqual([]);
    });

    it("never writes one in another language, because the model reads them too", () => {
        const read = (file: string) => readFileSync(resolve(HOOKS, file), "utf8");
        const chat = read("useWordAssistantChat.ts");
        const start = chat.indexOf("const runClientToolCall = async (");
        const end = chat.indexOf("\n        };\n", start);
        expect(start > 0 && end - start > 2_000).toBe(true);
        for (const source of [
            read("useWordDoc.ts"),
            read("useWordTrackedEdits.ts"),
            read("../lib/wordChatEvents.ts"),
            chat.slice(start, end),
        ]) {
            expect(source.match(/(?<![\w.])t(\.plural)?\(/g)).toBeNull();
        }
    });

    it("shows the outcomes and the cleanup notices too", () => {
        const others = [
            ALREADY_APPLIED_MESSAGE,
            UNVERIFIED_APPLY_MESSAGE,
            cleanupSentence([BOOKMARK_CLEANUP_FAILURE])!,
            cleanupSentence([ANCHOR_CLEANUP_FAILURE])!,
            cleanupSentence([BOOKMARK_CLEANUP_FAILURE, ANCHOR_CLEANUP_FAILURE])!,
            cleanupSentence([ANCHOR_CLEANUP_FAILURE, BOOKMARK_CLEANUP_FAILURE])!,
        ];
        expect(others.filter((text) => editMessage(text) === text)).toEqual([]);
    });

    it("keeps the counts in their place and an unknown text as it came", () => {
        expect(editMessage("Applied 2 of 5 occurrences; the rest couldn’t be applied.")).toBe(
            "Se aplicó en 2 de 5 apariciones; en el resto no se pudo.",
        );
        expect(editMessage("Found 4 exact matches; nothing was accepted.")).toBe(
            "El texto aparece 4 veces; no se aceptó nada.",
        );
        expect(editMessage("Algo que nadie escribió.")).toBe("Algo que nadie escribió.");
    });
});
