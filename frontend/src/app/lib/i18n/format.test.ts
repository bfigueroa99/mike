// A date or a number written without naming the language follows the browser,
// or, with `toFixed`, always has a decimal point: the interface would mix
// "3 de marzo" with "Mar 4", and "1,5 MB" with "1.5 MB".
import { readdirSync, readFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { expect, it } from "vitest";

const ROOT = resolve(__dirname, "../../../../..");
// The Word add-in joins when it is translated (UI-ES-K in the backlog).
const FOLDERS = ["frontend/src", "packages/ui/src", "packages/client/src"];

// Written on purpose in another language, or not shown to anybody.
const ALLOWED = [
    /Intl\.DateTimeFormat\(\)\.resolvedOptions\(\)\.timeZone/g, // the browser's time zone
    /new Intl\.DisplayNames\("en",/g, // lib/i18n/names.ts: the stored English names
];

const NOT_IN_THE_INTERFACE_LANGUAGE = [
    /\.toLocale(?:Date|Time)?String(?:\?\.)?\((?!\s*t\.locale\b)/,
    /\bIntl\.[A-Z]\w+\((?!\s*t\.locale\b)/,
    /\.(?:toFixed|toPrecision|toDateString|toTimeString)\(/,
];

function sourceFiles(dir: string): string[] {
    return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
        const path = join(dir, entry.name);
        if (entry.isDirectory()) return sourceFiles(path);
        return /\.tsx?$/.test(entry.name) && !/\.(test|stories)\./.test(entry.name)
            ? [path]
            : [];
    });
}

const offends = (source: string) =>
    NOT_IN_THE_INTERFACE_LANGUAGE.some((pattern) =>
        pattern.test(ALLOWED.reduce((text, allowed) => text.replace(allowed, ""), source)),
    );

it("knows a date or a number that is not in the interface's language", () => {
    expect(offends("date.toLocaleDateString()")).toBe(true);
    expect(offends("date.toLocaleTimeString(undefined, { hour: 'numeric' })")).toBe(true);
    expect(offends("date.toLocaleDateString(\n    undefined,\n)")).toBe(true);
    expect(offends("new Intl.DateTimeFormat().format(date)")).toBe(true);
    expect(offends('date.toLocaleDateString("en-US")')).toBe(true);
    expect(offends("count.toLocaleString(navigator.language)")).toBe(true);
    expect(offends("new Intl.NumberFormat([]).format(count)")).toBe(true);
    expect(offends("date.toLocaleDateString?.(undefined, {})")).toBe(true);
    expect(offends("count.toLocaleString(locale)")).toBe(true);
    expect(offends("date.toDateString()")).toBe(true);
    expect(offends("size.toFixed(1)")).toBe(true);
    expect(offends("date.toLocaleDateString(t.locale)")).toBe(false);
    expect(offends("Intl.DateTimeFormat().resolvedOptions().timeZone")).toBe(false);
});

it("writes every date and number in the interface's language", () => {
    expect(
        FOLDERS.flatMap((folder) => sourceFiles(join(ROOT, folder)))
            .filter((path) => offends(readFileSync(path, "utf8")))
            .map((path) => relative(ROOT, path)),
        // Where `t.locale` is made, from the language of the deployment.
    ).toEqual(["frontend/src/app/lib/i18n/translator.ts"]);
});
