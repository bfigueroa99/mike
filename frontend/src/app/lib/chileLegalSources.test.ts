// The web's words for the Chilean sources: every tool and every detail the
// server sends has its entry, so none reaches the screen in English.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { CHILE_LEGAL_TOOLS, sourceMetadataLabel } from "./chileLegalSources";
import { ES } from "./i18n/es";

const BACKEND = resolve(__dirname, "../../../../backend/src");
const read = (file: string) => readFileSync(resolve(BACKEND, file), "utf8");

describe("the Chilean law tools", () => {
    const source = read("modules/chat/engine/tools/chileLegalTools.ts");
    const names = new Map(
        [...source.matchAll(/^\s+(\w+): "(chile_\w+)",$/gm)].map((match) => [match[1], match[2]]),
    );
    const titles = [...source.matchAll(/^\s+\[CHILE_LEGAL_TOOL_NAMES\.(\w+)\]: "([^"]+)",$/gm)];

    it("translate the title the server sends for each one", () => {
        expect(titles).toHaveLength(6);
        expect([...CHILE_LEGAL_TOOLS.keys()].sort()).toEqual([...names.values()].sort());
        for (const [, key, title] of titles) {
            expect(CHILE_LEGAL_TOOLS.get(names.get(key)!), title).toBe(ES[title]);
        }
    });
});

describe("sourceMetadataLabel", () => {
    it("knows every detail the server names", () => {
        const labels = new Set(
            ["lib/chileLegal/documents.ts", "lib/sourceDocuments.ts"].flatMap((file) =>
                [...read(file).matchAll(/\blabel: "([^"]+)"/g)].map((match) => match[1]),
            ),
        );
        expect(labels.size).toBeGreaterThan(8);
        for (const label of labels) {
            expect(sourceMetadataLabel(label), label).toBe(ES[label]);
        }
    });

    it("keeps a detail it does not know as the server wrote it", () => {
        expect(sourceMetadataLabel("Docket")).toBe("Docket");
    });
});
