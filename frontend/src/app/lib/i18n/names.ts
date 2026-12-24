import { t } from "@/app/lib/i18n";

// Countries and languages are stored by their English name, which is also what
// the assistant and the backend read. The browser already knows their names in
// the interface language, so they are looked up there instead of living in the
// catalog.

/** Names the app stores that differ from the ones the browser gives. */
const COUNTRY_ALIASES: Readonly<Record<string, string>> = {
    "Antigua and Barbuda": "AG",
    "Bosnia and Herzegovina": "BA",
    "Cabo Verde": "CV",
    "Côte d’Ivoire": "CI",
    "Democratic Republic of the Congo": "CD",
    "Republic of the Congo": "CG",
    Myanmar: "MM",
    "Saint Kitts and Nevis": "KN",
    "Saint Lucia": "LC",
    "Saint Vincent and the Grenadines": "VC",
    "São Tomé and Príncipe": "ST",
    "Trinidad and Tobago": "TT",
    Turkey: "TR",
    Türkiye: "TR",
};

/** The same for languages: the browser now says "Bangla". */
const LANGUAGE_ALIASES: Readonly<Record<string, string>> = { Bengali: "bn" };

const LANGUAGE_CODES =
    "af ar bn cs da de el en es fa fi fil fr he hi id it ja km ko lo ms my nl no pl pt ro ru sv sw ta te th tr uk ur vi zh".split(
        " ",
    );

function regionCodes(): string[] {
    const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
    return letters.flatMap((first) => letters.map((second) => first + second));
}

function namesByEnglish(
    type: "region" | "language",
    codes: readonly string[],
    aliases: Readonly<Record<string, string>> = {},
): Map<string, string> {
    const english = new Intl.DisplayNames("en", { type, fallback: "none" });
    const local = new Intl.DisplayNames(t.locale, { type, fallback: "none" });
    const names = new Map<string, string>();
    const add = (name: string | undefined, code: string) => {
        const translated = local.of(code);
        if (!name || !translated || names.has(name)) return;
        names.set(
            name,
            translated.charAt(0).toLocaleUpperCase(t.locale) +
                translated.slice(1),
        );
    };
    for (const [name, code] of Object.entries(aliases)) add(name, code);
    for (const code of codes) add(english.of(code), code);
    return names;
}

let countries: Map<string, string> | undefined;
let languages: Map<string, string> | undefined;

/**
 * How a stored country reads on screen. A state, a province or a place the
 * person typed is not a country and shows as it is.
 */
export function countryLabel(country: string): string {
    if (t.locale.startsWith("en")) return country;
    // The browser would say "Palestinian Territories".
    if (country === "Palestine") return t("Palestine");
    countries ??= namesByEnglish("region", regionCodes(), COUNTRY_ALIASES);
    return countries.get(country) ?? country;
}

/** How a stored language reads on screen; one the person typed, as typed. */
export function languageLabel(language: string): string {
    if (t.locale.startsWith("en")) return language;
    languages ??= namesByEnglish("language", LANGUAGE_CODES, LANGUAGE_ALIASES);
    return languages.get(language) ?? language;
}

/**
 * What a language tag reads as in the interface language, lower case as it is
 * inside a sentence: "zh-Hans" is "chino simplificado". In English it is the
 * browser's name for the tag, "American English" for "en-US".
 */
export function languageTagLabel(tag: string): string {
    return new Intl.DisplayNames(t.locale, { type: "language" }).of(tag) ?? tag;
}

/** Options in the order they read in the interface language. */
export function sortByLabel<T extends { label: string }>(
    options: readonly T[],
): T[] {
    return [...options].sort((a, b) => a.label.localeCompare(b.label, t.locale));
}
