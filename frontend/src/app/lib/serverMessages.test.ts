// The server's sentences reach the person in the interface's language
// (UI-ES-I): every sentence the covered backend files write for a 4xx
// `detail` has an entry in SERVER_MESSAGES (or among the fixed sentences),
// and every entry still comes from one of those files.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { ES } from "./i18n/es";
import { SERVER_MESSAGES, SERVER_MESSAGE_SOURCES } from "./serverMessages";
import { describeError, interfaceMessage } from "./userFacingError";

const ROOT = resolve(__dirname, "../../../..");

/** The text with comments blanked out, strings untouched (as catalog.test.ts). */
function withoutComments(text: string): string {
    let out = "";
    let i = 0;
    while (i < text.length) {
        const c = text[i];
        if (c === '"' || c === "'" || c === "`") {
            let j = i + 1;
            while (j < text.length && text[j] !== c) j += text[j] === "\\" ? 2 : 1;
            out += text.slice(i, j + 1);
            i = j + 1;
        } else if (c === "/" && text[i + 1] === "/") {
            while (i < text.length && text[i] !== "\n") i += 1;
        } else if (c === "/" && text[i + 1] === "*") {
            const end = text.indexOf("*/", i + 2);
            const stop = end < 0 ? text.length : end + 2;
            out += text.slice(i, stop).replace(/[^\n]/g, " ");
            i = stop;
        } else {
            out += c;
            i += 1;
        }
    }
    return out;
}

/** 5xx sentences: the web app never shows a 5xx detail (userError.ts). */
const NEVER_SHOWN = new Set(["INTERNAL_ERROR_MESSAGE"]);

/**
 * Values computed at run time whose sentence is written elsewhere in the
 * covered files (a type annotation, a parameter, a table lookup). Any other
 * name fails the test: a sentence kept in a variable would be skipped.
 */
const CARRIED = new Set(["string", "fallback", "wire.detail"]);

/** Where a sentence for the person starts in backend source. */
const SENTENCE_SITES = [
    /\bdetail:\s*/g,
    /\b[A-Z][A-Z0-9_]*_DETAIL\s*=\s*/g,
    /\bfallback\s*=\s*/g,
    /\bauthError\(\s*res,\s*error,\s*/g,
];

/** Blocks whose every property value is a sentence for the person. */
const SENTENCE_TABLES = [/\b[A-Z][A-Z0-9_]*_DETAILS\b[^=]*=\s*\{/g];

type Constants = Map<string, string>;

/** Reads a string literal starting at `at`; null when there is none. */
function literalAt(text: string, at: number, constants: Constants): { value: string; end: number } | null {
    const quote = text[at];
    if (quote !== '"' && quote !== "'" && quote !== "`") return null;
    let value = "";
    let i = at + 1;
    while (i < text.length && text[i] !== quote) {
        if (text[i] === "\\") {
            value += text[i + 1];
            i += 2;
        } else if (quote === "`" && text.startsWith("${", i)) {
            const close = text.indexOf("}", i);
            const name = text.slice(i + 2, close).trim();
            const known = constants.get(name);
            if (known === undefined) throw new Error(`unknown \${${name}} in a server sentence`);
            value += known;
            i = close + 1;
        } else {
            value += text[i];
            i += 1;
        }
    }
    return { value, end: i + 1 };
}

/**
 * The value of a sentence expression at `at`: literals and UPPER_CASE
 * constants joined by `+`. Null for the names in CARRIED, which carry a
 * sentence written elsewhere in the covered files; any other value throws.
 */
function expressionAt(text: string, at: number, constants: Constants): string | null {
    let value = "";
    let i = at;
    for (;;) {
        while (/\s/.test(text[i])) i += 1;
        const literal = literalAt(text, i, constants);
        if (literal) {
            value += literal.value;
            i = literal.end;
        } else {
            const name = /^[A-Za-z_$][\w$.]*/.exec(text.slice(i))?.[0];
            if (name && CARRIED.has(name) && value === "") return null;
            if (!name || !/^[A-Z][A-Z0-9_]*$/.test(name)) {
                throw new Error(`a server sentence this test cannot read: ${text.slice(i, i + 60)}`);
            }
            if (NEVER_SHOWN.has(name)) return null;
            const known = constants.get(name);
            if (known === undefined) throw new Error(`unknown constant ${name} in a server sentence`);
            value += known;
            i += name.length;
        }
        while (/\s/.test(text[i])) i += 1;
        if (text[i] !== "+") return value;
        i += 1;
    }
}

function sources(): Array<{ file: string; text: string }> {
    return SERVER_MESSAGE_SOURCES.map((file) => ({
        file,
        text: withoutComments(readFileSync(resolve(ROOT, file), "utf8")),
    }));
}

/** UPPER_CASE constants of the covered files, resolved in order. */
function constantsOf(files: Array<{ text: string }>): Constants {
    const constants: Constants = new Map();
    const pending: Array<{ name: string; text: string; at: number }> = [];
    for (const { text } of files) {
        for (const match of text.matchAll(/\bconst\s+([A-Z][A-Z0-9_]*)\s*(?::[^=]+)?=\s*/g)) {
            pending.push({ name: match[1], text, at: match.index + match[0].length });
        }
    }
    // A constant may use one defined later or in another file: resolve until stable.
    for (let round = 0; round < 4; round++) {
        for (const { name, text, at } of pending) {
            if (constants.has(name)) continue;
            const number = /^\d+(?:_\d+)*\b/.exec(text.slice(at))?.[0];
            if (number) {
                constants.set(name, number.replace(/_/g, ""));
                continue;
            }
            try {
                const value = expressionAt(text, at, constants);
                if (value !== null) constants.set(name, value);
            } catch {
                // Depends on one not resolved yet.
            }
        }
    }
    return constants;
}

function serverSentences(): Map<string, string> {
    const files = sources();
    const constants = constantsOf(files);
    const found = new Map<string, string>();
    for (const { file, text } of files) {
        for (const site of SENTENCE_SITES) {
            for (const match of text.matchAll(site)) {
                const value = expressionAt(text, match.index + match[0].length, constants);
                if (value) found.set(value, file);
            }
        }
        for (const table of SENTENCE_TABLES) {
            for (const match of text.matchAll(table)) {
                const start = match.index + match[0].length;
                const block = text.slice(start, text.indexOf("};", start));
                for (const entry of block.matchAll(/(?:^|[,{\n])\s*["']?[\w-]+["']?\s*:\s*/g)) {
                    const value = expressionAt(block, entry.index + entry[0].length, constants);
                    if (value) found.set(value, file);
                }
            }
        }
    }
    return found;
}

describe("the server's sentences", () => {
    const sentences = serverSentences();

    it("finds the sentences of the covered files (positive control)", () => {
        expect(sentences.get("Single sign-on is not enabled.")).toBe(
            "backend/src/modules/auth/auth.routes.ts",
        );
        // A table entry, a template with a constant and a concatenation.
        expect(sentences.has("Authenticator apps are not enabled.")).toBe(true);
        expect(sentences.has("Password must be at least 10 characters.")).toBe(true);
        expect([...sentences.keys()].some((s) => s.startsWith("Sign-up isn't open on this Mike deployment yet, because it can't send confirmation emails."))).toBe(true);
        expect(sentences.size).toBeGreaterThan(40);
    });

    it("shows every one of them in the interface's language", () => {
        const untranslated = [...sentences].filter(
            ([sentence]) => interfaceMessage(sentence) !== ES[sentence] || typeof ES[sentence] !== "string",
        );
        expect(untranslated.map(([sentence, file]) => `${file}: ${sentence}`)).toEqual([]);
    });

    it("keeps no entry that no covered file writes", () => {
        const stale = [...SERVER_MESSAGES.keys()].filter((sentence) => !sentences.has(sentence));
        expect(stale).toEqual([]);
    });

    it("translates a refusal the server sends", () => {
        const described = describeError({
            status: 403,
            message: "Single sign-on is not available for this domain.",
        });
        expect(described.message).toBe(ES["Single sign-on is not available for this domain."]);
    });

    it("leaves a sentence it does not know as the server wrote it", () => {
        expect(interfaceMessage("A sentence no server writes.")).toBe("A sentence no server writes.");
    });
});
