import { describe, expect, it } from "vitest";
import {
    SETTINGS_SEARCH_ENTRIES,
    searchSettings,
    type SettingsSearchResult,
} from "./settingsSearch";

function ids(results: SettingsSearchResult[]) {
    return results.map((result) => result.entry.id);
}

function kinds(results: SettingsSearchResult[]) {
    return Object.fromEntries(
        results.map((result) => [result.entry.id, result.kind]),
    );
}

describe("searchSettings", () => {
    it("gives nothing for an empty or meaningless query", () => {
        expect(searchSettings("")).toEqual([]);
        expect(searchSettings("   ")).toEqual([]);
        expect(searchSettings("los ajustes de mi")).toEqual([]);
    });

    it("matches a section by its exact name, ignoring case and punctuation", () => {
        const results = searchSettings("¡Usa tus propias claves!");
        expect(ids(results)[0]).toBe("byok");
        expect(results[0].kind).toBe("exact");
    });

    it("counts a whole phrase inside a name as exact, not a fragment of a word", () => {
        expect(kinds(searchSettings("oscuro"))["appearance-dark-mode"]).toBe(
            "exact",
        );
        // "scu" is inside "oscuro" but is not a word of it.
        expect(kinds(searchSettings("scu"))["appearance-dark-mode"]).toBeUndefined();
    });

    it("finds API Keys from the words people use for it", () => {
        for (const query of ["clave de api", "api key", "anthropic", "clave openai", "¿dónde pongo mi clave de claude?", "BYOK"]) {
            expect(ids(searchSettings(query)), query).toContain("byok");
        }
        expect(ids(searchSettings("clave de api"))[0]).toBe("byok");
    });

    it("finds Security from 2FA and authenticator jargon", () => {
        for (const query of ["2fa", "doble factor", "app de autenticación", "autenticacion", "totp"]) {
            expect(ids(searchSettings(query))[0], query).toBe("security-mfa");
        }
    });

    it("ranks an exact title hit above a keyword hit on another entry", () => {
        // "Memoria" is a title; it is also a keyword of the memory-model entry.
        const results = searchSettings("memoria");
        expect(results[0].entry.id).toBe("memory");
        expect(results[0].kind).toBe("exact");
        expect(ids(results)).toContain("models-memory");
    });

    it("puts exact matches before related ones whatever their score", () => {
        const results = searchSettings("eliminar");
        const firstRelated = results.findIndex((r) => r.kind === "related");
        const lastExact = results.map((r) => r.kind).lastIndexOf("exact");
        expect(lastExact).toBeGreaterThanOrEqual(0);
        if (firstRelated >= 0) expect(lastExact).toBeLessThan(firstRelated);
        expect(ids(results)).toEqual(
            expect.arrayContaining(["account-delete", "privacy-delete"]),
        );
    });

    it("survives a typo", () => {
        expect(ids(searchSettings("contrsaeña"))).toContain("security-password");
        expect(ids(searchSettings("aparienca"))).toContain("appearance-dark-mode");
        expect(ids(searchSettings("conectoes"))).toContain("connectors-installed");
    });

    it("does not treat a known word as a typo of another", () => {
        expect(ids(searchSettings("modelo"))).not.toContain("appearance-dark-mode");
    });

    it("orders exact keyword hits by how much of the keyword the query fills", () => {
        // "google" is all of a API Keys keyword and part of
        // Security's "google authenticator".
        const results = ids(searchSettings("google"));
        expect(results.indexOf("byok")).toBeLessThan(results.indexOf("security-mfa"));
        expect(results.indexOf("connectors-discover")).toBeLessThan(results.indexOf("security-mfa"));
    });

    it("keeps a query with one unknown word", () => {
        expect(ids(searchSettings("gpt-4"))).toEqual(["byok"]);
        expect(ids(searchSettings("exportando"))).toContain("privacy-export");
    });

    it("folds plurals and accents into one word", () => {
        expect(ids(searchSettings("organizacion"))[0]).toBe("organizations");
        expect(ids(searchSettings("conector"))).toContain("connectors-discover");
        expect(ids(searchSettings("invitación"))[0]).toBe("organizations-invitations");
    });

    it("finds a password by the word Chile uses for it, one or many", () => {
        expect(ids(searchSettings("cambiar mi clave"))).toContain("security-password");
        expect(ids(searchSettings("claves"))).toEqual(ids(searchSettings("clave")));
        expect(ids(searchSettings("olvide mi contrasena"))[0]).toBe("security-password");
    });

    it.each([
        ["cómo borro mi cuenta", "account-delete"],
        ["cómo cierro mi cuenta", "account-delete"],
        ["cómo borro mis chats", "privacy-delete"],
    ])("puts what is asked for first: %s", (query, id) => {
        expect(ids(searchSettings(query))[0]).toBe(id);
    });

    it("skips the small words when it searches the settings of an organization", () => {
        const entries = [
            { ...SETTINGS_SEARCH_ENTRIES[0], id: "members", title: "Miembros", tab: "Personas", description: "Agrega y quita a las personas de aquí.", keywords: ["agregar miembro"] },
        ];
        expect(ids(searchSettings("cómo agrego a los miembros", entries))).toEqual(["members"]);
        expect(searchSettings("la", entries)).toEqual([]);
    });

    it.each(["my api key", "how do i change dark mode", "set up mfa"])(
        "skips the small words of an English query: %s",
        (query) => {
            expect(searchSettings(query)).not.toEqual([]);
        },
    );

    it("matches a word typed only part way", () => {
        expect(ids(searchSettings("contra"))).toContain("security-password");
        expect(ids(searchSettings("expo"))).toContain("privacy-export");
    });

    it("folds an English plural into the word it resembles", () => {
        expect(ids(searchSettings("memories"))).toContain("memory");
    });

    it("matches a longer form of a word it knows", () => {
        expect(ids(searchSettings("exportarlos"))[0]).toBe("privacy-export");
    });

    it("does not return every entry for a vague multi-word query", () => {
        const results = searchSettings("conector de google drive");
        expect(results[0].entry.id).toBe("connectors-discover");
        expect(results.length).toBeLessThan(SETTINGS_SEARCH_ENTRIES.length / 2);
    });

    it("searches only the entries it is given", () => {
        const subset = SETTINGS_SEARCH_ENTRIES.filter(
            (entry) => entry.tabId !== "privacy-data",
        );
        expect(ids(searchSettings("exportar", subset))).not.toContain(
            "privacy-export",
        );
    });

    it("has unique ids and a href under /settings for every entry", () => {
        const seen = new Set<string>();
        for (const entry of SETTINGS_SEARCH_ENTRIES) {
            expect(seen.has(entry.id), entry.id).toBe(false);
            seen.add(entry.id);
            expect(entry.href.startsWith("/settings")).toBe(true);
        }
    });
});
