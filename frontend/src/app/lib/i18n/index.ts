// The web app's translator (docs/interface-language.md). The language is
// chosen per deployment and inlined by Next.js at build time, so server and
// client components render the same text.
import { createTranslator, parseUiLanguage } from "@mike/client";
import { ES } from "./es";

export type { Catalog, PluralForms, Translator, UiLanguage } from "@mike/client";

export const uiLanguage = parseUiLanguage(process.env.NEXT_PUBLIC_UI_LANGUAGE);

export const t = createTranslator(uiLanguage, ES);
