import { describe, expect, it } from "vitest";

import { textLayerNotice, textLayerWarning } from "./textLayerWarning";

describe("textLayerWarning", () => {
    it("says nothing for PDFs with text, non-PDFs and unmeasured versions", () => {
        expect(textLayerWarning(12, 0)).toBeNull();
        expect(textLayerWarning(null, null)).toBeNull();
        expect(textLayerWarning(12, undefined)).toBeNull();
    });

    it("flags a fully scanned PDF", () => {
        expect(textLayerWarning(3, 3)).toMatch(/^Sin capa de texto: este PDF parece escaneado/);
    });

    it("names the share of pages for a partly scanned PDF", () => {
        expect(textLayerWarning(12, 5)).toBe(
            "5 de 12 páginas no tienen capa de texto (parecen escaneadas), así que el asistente no puede leerlas.",
        );
    });

    it("uses the singular for one page", () => {
        expect(textLayerWarning(12, 1)).toBe(
            "1 de 12 páginas no tiene capa de texto (parece escaneada), así que el asistente no puede leerla.",
        );
    });

    it("counts the pages alone when the total is unknown", () => {
        expect(textLayerWarning(null, 1)).toMatch(/^1 página no tiene /);
        expect(textLayerWarning(null, 2)).toMatch(/^2 páginas no tienen /);
        expect(textLayerNotice(null, 2)?.message).toMatch(/^2 páginas parecen /);
    });
});

describe("textLayerNotice", () => {
    it("says nothing when every page has text or the count is unknown", () => {
        expect(textLayerNotice(12, 0)).toBeNull();
        expect(textLayerNotice(null, null)).toBeNull();
    });

    it("gives a short title and the reason for a fully scanned PDF", () => {
        expect(textLayerNotice(3, 3)).toEqual({
            title: "Sin capa de texto",
            message:
                "Este PDF parece escaneado, así que el asistente no puede leerlo. Pásale OCR y súbelo de nuevo.",
        });
    });

    it("names the share of pages for a partly scanned PDF", () => {
        expect(textLayerNotice(12, 5)).toEqual({
            title: "Algunas páginas no tienen capa de texto",
            message: "5 de 12 páginas parecen escaneadas, así que el asistente no puede leerlas.",
        });
        expect(textLayerNotice(12, 1)).toEqual({
            title: "Una página no tiene capa de texto",
            message: "1 de 12 páginas parece escaneada, así que el asistente no puede leerla.",
        });
    });
});
