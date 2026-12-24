import { afterEach, describe, expect, it, vi } from "vitest";

async function build(env: Record<string, string>) {
    vi.resetModules();
    vi.stubEnv("NEXT_PUBLIC_UI_LANGUAGE", "");
    vi.stubEnv("REACT_APP_UI_LANGUAGE", "");
    for (const [name, value] of Object.entries(env)) vi.stubEnv(name, value);
    return import("./index");
}

describe("the shared translator's language", () => {
    afterEach(() => vi.unstubAllEnvs());

    it.each(["REACT_APP_UI_LANGUAGE", "NEXT_PUBLIC_UI_LANGUAGE"])(
        "is English when the build sets %s to en",
        async (name) => {
            const { t, uiLanguage } = await build({ [name]: "en" });
            expect(uiLanguage).toBe("en");
            expect(t("Retry")).toBe("Retry");
        },
    );

    it("is Spanish when the build sets neither", async () => {
        const { t } = await build({});
        expect(t("Retry")).toBe("Reintentar");
    });
});
