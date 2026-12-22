// The interface translator (docs/interface-language.md). The key of every
// entry is the English text the code already shows, so a missing entry falls
// back to English and code stays readable. Framework-free, so it can move to
// @mike/client when the Word add-in needs it (UI-ES-K). Each application
// chooses its language and builds its own `t` once.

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

function fill(text: string, values: TranslationValues | undefined): string {
    if (!values) return text;
    return text.replace(/\{(\w+)\}/g, (match, name: string) =>
        Object.prototype.hasOwnProperty.call(values, name) ? String(values[name]) : match,
    );
}

export function createTranslator(language: UiLanguage, catalog: Catalog): Translator {
    const entries = language === "en" ? {} : catalog;
    const lookup = (source: string) =>
        Object.prototype.hasOwnProperty.call(entries, source) ? entries[source] : undefined;
    const rules = new Intl.PluralRules(LOCALES[language]);

    const t = ((source: string, values?: TranslationValues) => {
        const entry = lookup(source);
        return fill(typeof entry === "string" ? entry : source, values);
    }) as Translator;

    Object.defineProperties(t, {
        plural: {
            value: (count: number, forms: PluralForms, values?: TranslationValues) => {
                const entry = lookup(forms.other);
                const chosen = entry && typeof entry === "object" ? entry : forms;
                const text = rules.select(count) === "one" ? chosen.one : chosen.other;
                return fill(text, { count, ...values });
            },
        },
        language: { value: language },
        locale: { value: LOCALES[language] },
    });
    return t;
}
