// The translator of the packages and the Word add-in (docs/interface-language.md).
// One build shows one language, inlined by its bundler: Next.js replaces the
// NEXT_PUBLIC_ name and webpack's EnvironmentPlugin replaces both, so a name
// the build did not set must be read as empty and never as a missing `process`.
import { SHARED_ES } from "./es";
import { createTranslator, parseUiLanguage } from "./translator";

export * from "./translator";
export { SHARED_ES } from "./es";

export const uiLanguage = parseUiLanguage(
    process.env.NEXT_PUBLIC_UI_LANGUAGE || process.env.REACT_APP_UI_LANGUAGE,
);

export const t = createTranslator(uiLanguage, SHARED_ES);
