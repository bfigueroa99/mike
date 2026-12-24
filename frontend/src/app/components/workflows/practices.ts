import { PRACTICE_AREA_OPTIONS } from "@/app/onboarding/options";
import { t } from "@/app/lib/i18n";

export const PRACTICE_OPTIONS = [
    "General Transactions",
    ...PRACTICE_AREA_OPTIONS,
] as const;

export type Practice = (typeof PRACTICE_OPTIONS)[number];

/** How each practice reads on screen. The stored value stays in English. */
const PRACTICE_LABELS: Record<Practice, string> = {
    "General Transactions": t("General Transactions"),
    Arbitration: t("Arbitration"),
    "Banking and Finance": t("Banking and Finance"),
    "Capital Markets": t("Capital Markets"),
    "Competition and Antitrust": t("Competition and Antitrust"),
    "Corporate and M&A": t("Corporate and M&A"),
    "Data Protection and Privacy": t("Data Protection and Privacy"),
    "Dispute Resolution": t("Dispute Resolution"),
    Employment: t("Employment"),
    "Energy and Natural Resources": t("Energy and Natural Resources"),
    "Family Law": t("Family Law"),
    "Financial Regulation": t("Financial Regulation"),
    "Funds and Asset Management": t("Funds and Asset Management"),
    Immigration: t("Immigration"),
    "Insolvency and Restructuring": t("Insolvency and Restructuring"),
    Insurance: t("Insurance"),
    "Intellectual Property": t("Intellectual Property"),
    "International Trade": t("International Trade"),
    Litigation: t("Litigation"),
    "Private Client": t("Private Client"),
    "Private Equity and Venture Capital": t("Private Equity and Venture Capital"),
    "Projects and Infrastructure": t("Projects and Infrastructure"),
    "Public Law and Regulatory": t("Public Law and Regulatory"),
    "Real Estate": t("Real Estate"),
    Tax: t("Tax"),
    "Technology and Telecommunications": t("Technology and Telecommunications"),
    Other: t("Other practice"),
};

/**
 * The name to show for a stored practice. One the person typed is not in the
 * list and shows as they wrote it.
 */
export function practiceLabel(practice: string): string;
export function practiceLabel(
    practice: string | null | undefined,
): string | null;
export function practiceLabel(practice: string | null | undefined) {
    if (practice == null) return null;
    return Object.hasOwn(PRACTICE_LABELS, practice)
        ? PRACTICE_LABELS[practice as Practice]
        : practice;
}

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
