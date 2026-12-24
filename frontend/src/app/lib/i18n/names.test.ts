import { afterEach, describe, expect, it, vi } from "vitest";
import { COUNTRY_OPTIONS } from "@/app/onboarding/options";
import { LANGUAGE_OPTIONS } from "@/app/components/workflows/NewWorkflowModal";
import { countryLabel, languageLabel, sortByLabel } from "./names";

afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
});

describe("country and language names", () => {
    it("reads a stored country in Spanish", () => {
        expect(countryLabel("United States")).toBe("Estados Unidos");
        expect(countryLabel("Chile")).toBe("Chile");
        // These are stored with a name the browser does not use.
        expect(countryLabel("Democratic Republic of the Congo")).toBe(
            "República Democrática del Congo",
        );
        expect(countryLabel("Palestine")).toBe("Palestina");
    });

    it("knows every country the pickers offer", () => {
        // Same spelling in both languages, or no Spanish name was found: a
        // new entry here is most likely a stored name with no code.
        const unchanged = COUNTRY_OPTIONS.filter(
            (country) => countryLabel(country) === country,
        );
        const spanish = new Intl.DisplayNames("es", { type: "region" });
        const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
        const names = new Set(
            letters.flatMap((a) =>
                letters.map((b) => spanish.of(a + b) as string),
            ),
        );
        expect(unchanged.filter((country) => !names.has(country))).toEqual([
            "Hong Kong",
        ]);
    });

    it("knows every language the picker offers", () => {
        // Unchanged is right only for those spelled the same in Spanish: any
        // other here has no code, or a name the browser does not use.
        const unchanged = LANGUAGE_OPTIONS.filter(
            (language) => languageLabel(language) === language,
        );
        expect(unchanged).toEqual([
            "Urdu",
            "Hindi",
            "Tamil",
            "Telugu",
            "Filipino",
            "Lao",
            "Other",
        ]);
        expect(languageLabel("Bengali")).toBe("Bengalí");
    });

    it("shows a state or a typed place as it is", () => {
        expect(countryLabel("Texas")).toBe("Texas");
        expect(countryLabel("Mercosur")).toBe("Mercosur");
    });

    it("reads a stored language in Spanish, with its capital", () => {
        expect(languageLabel("English")).toBe("Inglés");
        expect(languageLabel("Swahili")).toBe("Suajili");
        expect(languageLabel("Mapudungun")).toBe("Mapudungun");
        expect(languageLabel("")).toBe("");
    });

    it("leaves the stored names alone in English", async () => {
        vi.stubEnv("NEXT_PUBLIC_UI_LANGUAGE", "en");
        vi.resetModules();
        const english = await import("./names");
        expect(english.countryLabel("United States")).toBe("United States");
        expect(english.countryLabel("Palestine")).toBe("Palestine");
        expect(english.languageLabel("English")).toBe("English");
    });

    it("sorts options by how they read", () => {
        const options = ["Spain", "Germany", "Chile"].map((value) => ({
            value,
            label: countryLabel(value),
        }));
        expect(sortByLabel(options).map((option) => option.label)).toEqual([
            "Alemania",
            "Chile",
            "España",
        ]);
    });
});
