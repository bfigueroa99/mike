// The interface translator (docs/interface-language.md). The key of every
// entry is the English text the code already shows, so a missing entry falls
// back to English and code stays readable. Framework-free. The web app
// builds its own `t` with its own catalog (frontend/src/app/lib/i18n); the
// packages and the Word add-in share the one in index.ts.

export type UiLanguage = "en" | "es";

export type PluralForms = { one: string; other: string };

/** English source text → Spanish text, or Spanish plural forms keyed by the English `other` form. */
export type Catalog = Readonly<Record<string, string | PluralForms>>;

export type TranslationValues = Readonly<Record<string, string | number>>;

export interface Translator {
    (source: string, values?: TranslationValues): string;
    plural(count: number, forms: PluralForms, values?: TranslationValues): string;
    readonly language: UiLanguage;
    /** The BCP 47 locale for `Intl` formatting in this language. */
    readonly locale: string;
}

const LOCALES: Record<UiLanguage, string> = { en: "en-US", es: "es-CL" };

/** This fork's interface is Spanish unless a deployment asks for English. */
export function parseUiLanguage(value: string | null | undefined): UiLanguage {
    return value?.trim().toLowerCase() === "en" ? "en" : "es";
}

// Placeholders that hold a quantity. Any other number is a position, a version
// or an identifier ("Case 4812345") and is written digit by digit.
const QUANTITIES = new Set(["count", "total", "failed", "started", "resumed", "documents", "max"]);

function fill(text: string, values: TranslationValues | undefined, locale: string): string {
    if (!values) return text;
    return text.replace(/\{(\w+)\}/g, (match, name: string) => {
        if (!Object.prototype.hasOwnProperty.call(values, name)) return match;
        const value = values[name];
        return typeof value === "number" && QUANTITIES.has(name)
            ? value.toLocaleString(locale)
            : String(value);
    });
}

export function createTranslator(language: UiLanguage, catalog: Catalog): Translator {
    const entries = language === "en" ? {} : catalog;
    const lookup = (source: string) =>
        Object.prototype.hasOwnProperty.call(entries, source) ? entries[source] : undefined;
    const locale = LOCALES[language];
    const rules = new Intl.PluralRules(locale);

    const t = ((source: string, values?: TranslationValues) => {
        const entry = lookup(source);
        return fill(typeof entry === "string" ? entry : source, values, locale);
    }) as Translator;

    Object.defineProperties(t, {
        plural: {
            value: (count: number, forms: PluralForms, values?: TranslationValues) => {
                const entry = lookup(forms.other);
                const chosen = entry && typeof entry === "object" ? entry : forms;
                const text = rules.select(count) === "one" ? chosen.one : chosen.other;
                return fill(text, { count, ...values }, locale);
            },
        },
        language: { value: language },
        locale: { value: locale },
    });
    return t;
}
