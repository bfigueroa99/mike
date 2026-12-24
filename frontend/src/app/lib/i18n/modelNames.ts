import type { ReasoningLevel } from "@mike/ui";
import { t } from "@/app/lib/i18n";

/** How each reasoning level reads on screen; what is saved is the level. */
export const REASONING_LEVEL_NAMES: Record<ReasoningLevel, string> = {
    none: t("No reasoning"),
    low: t("Low"),
    medium: t("Medium"),
    high: t("High"),
    xhigh: t("XHigh"),
    max: t("Max"),
};

/** The groups and sources of the model lists that are not a brand. */
const MODEL_LIST_LABELS: Record<string, string> = {
    Configured: t("Configured"),
    Direct: t("Direct"),
    Local: t("Local"),
    "Other providers": t("Other providers"),
};

/** How a model list's group or source reads; a provider's name, as it is. */
export function modelListLabel(name: string): string {
    return Object.hasOwn(MODEL_LIST_LABELS, name)
        ? MODEL_LIST_LABELS[name]!
        : name;
}
