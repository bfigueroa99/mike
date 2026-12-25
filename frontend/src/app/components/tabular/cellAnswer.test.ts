import { afterEach, describe, expect, it, vi } from "vitest";
import { answerForDisplay } from "./cellAnswer";
import { getPillClass } from "./pillUtils";

const CITATION = "[[document:d1||page:2||quote:dated 1 March 2024, Yes]]";

describe("answerForDisplay", () => {
    afterEach(() => vi.unstubAllEnvs());

    it.each([
        ["Not Found", undefined, "No se encontró"],
        [`Not Found. ${CITATION}`, "text", `No se encontró. ${CITATION}`],
        ["not addressed", "date", "No se menciona"],
        [`[[Yes]] ${CITATION}`, "yes_no", `[[Sí]] ${CITATION}`],
        ["[[no]]", "yes_no", "[[No]]"],
        ["[[si]]", "yes_no", "[[Sí]]"],
        [`Yes. ${CITATION}`, "yes_no", `Sí. ${CITATION}`],
        ["* Not Found", "bulleted_list", "* No se encontró"],
        ["- Not Found", "bulleted_list", "- No se encontró"],
        ["**Not Found**", "text", "**No se encontró**"],
        ["[[Not Found]]", "tag", "[[No se encontró]]"],
        ["1 January 2024 — Not Found", "date", "1 de enero de 2024 — No se encontró"],
        [`1 March 2024 ${CITATION}`, "date", `1 de marzo de 2024 ${CITATION}`],
        ["15 January 2024 — 31 December 2025", "date", "15 de enero de 2024 — 31 de diciembre de 2025"],
    ] as const)("shows «%s» (%s) in Spanish", (summary, format, shown) => {
        expect(answerForDisplay(summary, format)).toBe(shown);
    });

    it.each([
        // The document's words, a tag that is only like an answer, no date.
        ["Not Found Holdings Ltd.", undefined],
        ["Signed on 1 March 2024", "text"],
        ["[[Yes]]", "tag"],
        ["No renewal is agreed", "yes_no"],
        ["* Not Found Holdings Ltd.", "bulleted_list"],
        ["31 February 2024", "date"],
        ["15 de marzo de 2024", "date"],
    ] as const)("leaves «%s» (%s) as it is", (summary, format) => {
        expect(answerForDisplay(summary, format)).toBe(summary);
    });

    it("leaves the dates of a deployment in English as the review wrote them", async () => {
        vi.stubEnv("NEXT_PUBLIC_UI_LANGUAGE", "en");
        vi.resetModules();
        const english = await import("./cellAnswer");
        expect(english.answerForDisplay("1 March 2024", "date")).toBe("1 March 2024");
    });

    it("colours a yes the same in either language", () => {
        const column = { index: 0, name: "Renewal", prompt: "", format: "yes_no" } as const;
        expect(getPillClass("Sí", column)).toBe(getPillClass("Yes", column));
        expect(getPillClass("Sí", column)).not.toBe(getPillClass("No", column));
    });
});
