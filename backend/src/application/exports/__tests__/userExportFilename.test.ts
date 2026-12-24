import { afterEach, expect, it, vi } from "vitest";
import { userExportFilename } from "../buildJsonExport";

afterEach(() => vi.unstubAllEnvs());

it.each([
    ["account", /^mike-cuenta-user-123-\d[\w-]*\.json$/],
    ["chats", /^mike-chats-user-123-\d[\w-]*\.json$/],
    ["tabular-reviews", /^mike-revisiones-tabulares-user-123-\d[\w-]*\.json$/],
] as const)("names the %s export in Spanish, with plain letters", (kind, name) => {
    expect(userExportFilename(kind, "user-12345678")).toMatch(name);
});

it("keeps the organization in the name, and the English one for a deployment in English", () => {
    vi.stubEnv("UI_LANGUAGE", "en");
    expect(userExportFilename("account", "user-12345678", "org-9876543")).toMatch(
        /^mike-account-export-user-123-org-org-9876-/,
    );
});
