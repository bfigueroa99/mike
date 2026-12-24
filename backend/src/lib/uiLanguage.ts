/** The language of the few texts a person reads straight from this server: the
 *  files it exports, their names, and the page that closes a connector's
 *  authorization. Everything the interface
 *  shows is translated there (docs/interface-language.md). */
export type UiLanguage = "en" | "es";

/** This fork speaks Spanish unless a deployment asks for English. */
export function uiLanguage(env: NodeJS.ProcessEnv = process.env): UiLanguage {
    return env.UI_LANGUAGE?.trim().toLowerCase() === "en" ? "en" : "es";
}

/** The text of `texts` in the deployment's language. */
export function inUiLanguage<T>(texts: Readonly<Record<UiLanguage, T>>): T {
    return texts[uiLanguage()];
}
