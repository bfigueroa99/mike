import { PRACTICE_AREA_OPTIONS } from "@/app/onboarding/options";
import { PRACTICE_LABELS } from "@mike/client";

export { practiceLabel } from "@mike/client";

export const PRACTICE_OPTIONS = [
    "General Transactions",
    ...PRACTICE_AREA_OPTIONS,
] as const;

export type Practice = (typeof PRACTICE_OPTIONS)[number];

const folded = (text: string) =>
    text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/**
 * The stored practices whose translated name holds the search text, written
 * with or without accents. The server compares with the stored name itself, so
 * one that is not translated is left to it.
 */
export function practicesNamed(search = ""): string[] {
    const query = folded(search.trim());
    if (!query) return [];
    return Object.entries(PRACTICE_LABELS)
        .filter(([stored, label]) => label !== stored && folded(label).includes(query))
        .map(([stored]) => stored);
}
