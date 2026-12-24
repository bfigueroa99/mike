import { afterEach, expect, it, vi } from "vitest";
import { inUiLanguage, uiLanguage } from "../uiLanguage";

afterEach(() => vi.unstubAllEnvs());

it.each([
    [undefined, "es"],
    ["", "es"],
    ["es", "es"],
    [" EN ", "en"],
    ["fr", "es"],
])("reads UI_LANGUAGE=%s as %s", (value, language) => {
    expect(uiLanguage({ UI_LANGUAGE: value } as NodeJS.ProcessEnv)).toBe(language);
});

it("picks the text when it is written, not when the server starts", () => {
    const texts = { en: "Status", es: "Estado" };
    expect(inUiLanguage(texts)).toBe("Estado");
    vi.stubEnv("UI_LANGUAGE", "en");
    expect(inUiLanguage(texts)).toBe("Status");
});
