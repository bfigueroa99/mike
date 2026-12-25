import { describe, expect, it } from "vitest";
import { formatPromptSuffix } from "../tabular.prompt";

describe("formatPromptSuffix", () => {
    it.each(["number", "percentage", "monetary_amount"])(
        "asks for a %s as the document writes it",
        (format) => {
            const suffix = formatPromptSuffix(format);
            expect(suffix).toContain("the thousands and decimal separators the document uses");
            expect(suffix).toContain("never convert or reformat it");
        },
    );

    it("takes amounts in pesos and in Chilean units of account", () => {
        expect(formatPromptSuffix("monetary_amount")).toContain("$1.500.000 or UF 2.500,50");
        expect(formatPromptSuffix("currency")).toContain("[[UF]] or [[UTM]]");
    });
});
