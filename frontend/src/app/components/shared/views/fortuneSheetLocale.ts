import { locale, type Context } from "@fortune-sheet/core";
import { t } from "@/app/lib/i18n";

type Texts = Record<string, unknown> & { info: Record<string, string> };
const textsOf = (lang: string) =>
    locale({ lang } as Context) as unknown as Texts;

/**
 * Repair the Spanish that Fortune-sheet 1.0.4 packages. It lacks the sections
 * for links, whose card throws without them, so they fall back to English; and
 * its zoom buttons announce a mistranslation. Fortune-sheet offers no option
 * for its texts, but hands out the object it reads them from.
 */
export function repairFortuneSheetSpanish() {
    const spanish = textsOf("es");
    for (const [section, texts] of Object.entries(textsOf("en"))) {
        if (!(section in spanish)) spanish[section] = texts;
    }
    spanish.info.zoomIn = t("Zoom in");
    spanish.info.zoomOut = t("Zoom out");
}
