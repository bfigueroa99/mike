import { expect, it } from "vitest";
import { locale, type Context } from "@fortune-sheet/core";
import { repairFortuneSheetSpanish } from "./fortuneSheetLocale";

it("completes the Spanish of the spreadsheet viewer without touching what it has", () => {
    const texts = (lang: string) => locale({ lang } as Context);
    const copy = texts("es").info.copy;

    repairFortuneSheetSpanish();

    // The link card reads these two sections and throws without them.
    expect(Object.keys(texts("es"))).toEqual(
        expect.arrayContaining(Object.keys(texts("en"))),
    );
    expect(texts("es").info).toMatchObject({
        copy,
        zoomIn: "Acercar",
        zoomOut: "Alejar",
    });
});
