import type { PlaybookRule } from "@/app/lib/mikeApi";
import { t } from "@/app/lib/i18n";

export function createPlaybookRule(index: number): PlaybookRule {
  return {
    id: `rule-${crypto.randomUUID()}`,
    name: t("New rule {number}", { number: index }),
    // The content schema requires a concept even before the first edit.
    concept: t("Describe the contract term this rule looks for."),
    scope: "clause",
    required: false,
    guidance: "",
    standard: null,
    fallbacks: [],
    unacceptable: [],
    conditions: [],
    actions: [],
    sourceRefs: [],
  };
}
