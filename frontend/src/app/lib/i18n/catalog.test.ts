// The catalog test of docs/interface-language.md: every literal passed to a
// translator has a Spanish entry, every entry is still used, and nothing but
// a literal is passed (a variable could not be checked).
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { ES } from "./es";

const ROOT = resolve(__dirname, "../../../../..");
const SOURCE_DIRS = ["frontend/src", "word-addin/src", "packages/ui/src"];

/** A file takes part when it imports `t` from an i18n module. */
const IMPORTS_T = /import\s*\{[^}]*\bt\b[^}]*\}\s*from\s*["'][^"']*\/i18n["']/;
/** Renaming `t` on import would hide its calls from this test. */
const ALIASES_T = /import\s*\{[^}]*\bt\s+as\s+\w+[^}]*\}\s*from\s*["'][^"']*\/i18n["']/;

/** The text with comments blanked out (newlines kept), strings untouched. */
export function withoutComments(text: string): string {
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

type Found = { plain: string[]; plural: string[]; problems: string[] };

function readLiteral(text: string, start: number): { value: string; end: number } | null {
    const quote = text[start];
    if (quote !== '"' && quote !== "'") return null;
    let i = start + 1;
    while (i < text.length && text[i] !== quote) {
        if (text[i] === "\\") i += 1;
        if (text[i] === "\n") return null;
        i += 1;
    }
    if (i >= text.length) return null;
    const body = text.slice(start + 1, i);
    const json = quote === '"' ? body : body.replace(/\\'/g, "'").replace(/"/g, '\\"');
    return { value: JSON.parse(`"${json}"`) as string, end: i + 1 };
}

function skipSpace(text: string, i: number): number {
    while (i < text.length && /\s/.test(text[i])) i += 1;
    return i;
}

/** The translator calls in one source file. */
export function scanSource(source: string, where = "source"): Found {
    const found: Found = { plain: [], plural: [], problems: [] };
    const text = withoutComments(source);
    if (ALIASES_T.test(text)) found.problems.push(`${where}: import t without renaming it`);
    const call = /(?<![\w.$])t\s*(?:\?\.\s*)?(\.\s*plural)?\s*(?:\?\.\s*)?\(/g;
    for (let match = call.exec(text); match; match = call.exec(text)) {
        const line = text.slice(0, match.index).split("\n").length;
        let i = skipSpace(text, match.index + match[0].length);
        if (match[1]) {
            const head = text.slice(i, i + 600);
            const forms: Record<string, string> = {};
            for (const key of ["one", "other"]) {
                const at = new RegExp(`\\b${key}\\s*:\\s*["']`).exec(head);
                const literal = at ? readLiteral(head, at.index + at[0].length - 1) : null;
                if (literal) forms[key] = literal.value;
            }
            if (forms.one === undefined || forms.other === undefined) {
                found.problems.push(`${where}:${line}: t.plural() needs literal "one" and "other" forms`);
            } else {
                found.plural.push(forms.other);
            }
            continue;
        }
        const literal = readLiteral(text, i);
        if (!literal) {
            found.problems.push(`${where}:${line}: t() takes a string literal`);
            continue;
        }
        i = skipSpace(text, literal.end);
        if (text[i] !== "," && text[i] !== ")") {
            found.problems.push(`${where}:${line}: t() takes a single string literal, not an expression`);
            continue;
        }
        found.plain.push(literal.value);
    }
    return found;
}

function sourceFiles(dir: string): string[] {
    const out: string[] = [];
    for (const name of readdirSync(dir)) {
        if (name === "node_modules" || name.startsWith(".")) continue;
        const path = join(dir, name);
        if (statSync(path).isDirectory()) out.push(...sourceFiles(path));
        else if (/\.tsx?$/.test(name) && !/\.(test|spec)\.tsx?$/.test(name)) out.push(path);
    }
    return out;
}

function scanRepository(): Found {
    const all: Found = { plain: [], plural: [], problems: [] };
    for (const dir of SOURCE_DIRS) {
        for (const file of sourceFiles(join(ROOT, dir))) {
            const text = readFileSync(file, "utf8");
            if (!IMPORTS_T.test(text)) continue;
            const found = scanSource(text, relative(ROOT, file));
            all.plain.push(...found.plain);
            all.plural.push(...found.plural);
            all.problems.push(...found.problems);
        }
    }
    return all;
}

describe("scanSource", () => {
    it("collects literals in either quote style", () => {
        const found = scanSource(`t("Open sidebar"); x = t('It\\'s "here"', { a: 1 });`);
        expect(found.plain).toEqual(["Open sidebar", `It's "here"`]);
        expect(found.problems).toEqual([]);
    });

    it("collects the other form of a plural", () => {
        const found = scanSource(`t.plural(n, {\n  one: "{count} file",\n  other: "{count} files",\n})`);
        expect(found.plural).toEqual(["{count} files"]);
    });

    it("rejects a variable, a template or a concatenation", () => {
        const found = scanSource("t(label); t(`Hi ${name}`); t(\"a\" + b); t.plural(n, forms);");
        expect(found.plain).toEqual([]);
        expect(found.problems).toHaveLength(4);
    });

    it("sees spaced and optional calls, and skips comments", () => {
        const found = scanSource(`t ("One"); t?.("Two"); // t("Ghost")\n/* t("Ghost2") */ x = "// not a comment"; t("Three")`);
        expect(found.plain).toEqual(["One", "Two", "Three"]);
    });

    it("rejects renaming t on import", () => {
        const found = scanSource(`import { t as tr } from "@/app/lib/i18n";\ntr("Hidden");`);
        expect(found.problems).toHaveLength(1);
    });

    it("ignores other functions that end in t", () => {
        expect(scanSource(`split("a"); obj.t("b"); format("c")`).plain).toEqual([]);
    });
});

describe("the Spanish catalog", () => {
    const found = scanRepository();

    it("finds the texts the interface translates (a positive control)", () => {
        expect(found.plain).toContain("Open sidebar");
    });

    it("only receives string literals", () => {
        expect(found.problems).toEqual([]);
    });

    it("has an entry for every text the interface translates", () => {
        const missing = [
            ...found.plain.filter((source) => typeof ES[source] !== "string"),
            ...found.plural.filter((source) => typeof ES[source] !== "object"),
        ];
        expect([...new Set(missing)]).toEqual([]);
    });

    it("keeps the placeholders of the English text, and adds none", () => {
        const names = (text: string) =>
            [...new Set(text.match(/\{\w+\}/g) ?? [])].sort().join(" ");
        const broken: string[] = [];
        for (const [source, target] of Object.entries(ES)) {
            const forms = typeof target === "string" ? { other: target } : target;
            for (const [form, text] of Object.entries(forms)) {
                // The singular may say "un archivo" instead of the number.
                const kept =
                    form === "one" &&
                    source.includes("{count}") &&
                    !text.includes("{count}")
                        ? `{count} ${text}`
                        : text;
                if (names(kept) !== names(source)) broken.push(`${source} -> ${text}`);
            }
        }
        expect(broken).toEqual([]);
    });

    it("has no entry the interface no longer uses", () => {
        const used = new Set([...found.plain, ...found.plural]);
        expect(Object.keys(ES).filter((key) => !used.has(key))).toEqual([]);
    });
});
