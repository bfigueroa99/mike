import { describe, expect, it } from "vitest";
import { createTranslator, parseUiLanguage } from "./translator";

const catalog = {
    "Open sidebar": "Abrir barra lateral",
    "Shared with {name}": "Compartido con {name}",
    "{count} files": { one: "{count} archivo", other: "{count} archivos" },
};

describe("parseUiLanguage", () => {
    it("defaults to Spanish, the fork's language", () => {
        expect(parseUiLanguage(undefined)).toBe("es");
        expect(parseUiLanguage("")).toBe("es");
        expect(parseUiLanguage("fr")).toBe("es");
    });

    it("reads English in any case", () => {
        expect(parseUiLanguage(" EN ")).toBe("en");
    });
});

describe("createTranslator", () => {
    it("returns the Spanish entry", () => {
        const t = createTranslator("es", catalog);
        expect(t("Open sidebar")).toBe("Abrir barra lateral");
        expect(t.language).toBe("es");
        expect(t.locale).toBe("es-CL");
    });

    it("falls back to the English source when an entry is missing", () => {
        expect(createTranslator("es", catalog)("Close sidebar")).toBe("Close sidebar");
    });

    it("returns the source unchanged in English", () => {
        const t = createTranslator("en", catalog);
        expect(t("Open sidebar")).toBe("Open sidebar");
        expect(t.locale).toBe("en-US");
    });

    it("fills placeholders in both languages and leaves unknown ones", () => {
        expect(createTranslator("es", catalog)("Shared with {name}", { name: "Ana" })).toBe(
            "Compartido con Ana",
        );
        expect(createTranslator("en", catalog)("Shared with {name}", { name: "Ana" })).toBe(
            "Shared with Ana",
        );
        expect(createTranslator("es", catalog)("Shared with {name}")).toBe("Compartido con {name}");
        expect(createTranslator("es", catalog)("Shared with {name}", { id: 1 })).toBe(
            "Compartido con {name}",
        );
    });

    it("does not read placeholders inside a value", () => {
        expect(createTranslator("es", catalog)("Shared with {name}", { name: "{name}" })).toBe(
            "Compartido con {name}",
        );
    });

    it("chooses the plural form by count", () => {
        const forms = { one: "{count} file", other: "{count} files" };
        const es = createTranslator("es", catalog);
        expect(es.plural(1, forms)).toBe("1 archivo");
        expect(es.plural(3, forms)).toBe("3 archivos");
        expect(es.plural(0, forms)).toBe("0 archivos");
        const en = createTranslator("en", catalog);
        expect(en.plural(1, forms)).toBe("1 file");
        expect(en.plural(2, forms)).toBe("2 files");
    });

    it("groups the digits of a quantity, and leaves an identifier as it is", () => {
        const es = createTranslator("es", catalog);
        expect(es.plural(12345, { one: "{count} file", other: "{count} files" })).toBe("12.345 archivos");
        expect(es("Case {id}", { id: 4812345 })).toBe("Case 4812345");
        expect(es("{failed} of {total}", { failed: 1200, total: 3400 })).toBe("1.200 of 3.400");
        expect(createTranslator("en", catalog)("{count} of {total}", { count: 1200, total: 3400 })).toBe(
            "1,200 of 3,400",
        );
    });

    it("falls back to the English plural forms when an entry is missing", () => {
        expect(createTranslator("es", catalog).plural(2, { one: "{count} chat", other: "{count} chats" })).toBe(
            "2 chats",
        );
    });
});
