import type { PlaybookRule } from "@/app/lib/mikeApi";
import { t } from "@/app/lib/i18n";

// What the backend writes in the first rule of a playbook begun from scratch.
const STORED_DEFAULTS = new Map([
  ["New rule", t("New rule")],
  [
    "Describe the contract term this rule looks for.",
    t("Describe the contract term this rule looks for."),
  ],
]);

/** A rule's name or concept as shown; a stored default is translated here. */
export function ruleText(value: string): string {
  return STORED_DEFAULTS.get(value) ?? value;
}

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
