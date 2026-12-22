import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
});

describe("the web app's interface language", () => {
    it("is Spanish when the deployment does not choose", async () => {
        vi.stubEnv("NEXT_PUBLIC_UI_LANGUAGE", "");
        const { t, uiLanguage } = await import("./i18n");
        expect(uiLanguage).toBe("es");
        expect(t("Open sidebar")).toBe("Abrir barra lateral");
    });

    it("is English when the deployment asks for it", async () => {
        vi.stubEnv("NEXT_PUBLIC_UI_LANGUAGE", "en");
        const { t, uiLanguage } = await import("./i18n");
        expect(uiLanguage).toBe("en");
        expect(t("Open sidebar")).toBe("Open sidebar");
    });
});
