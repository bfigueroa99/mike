import type { ColumnConfig } from "../shared/types";
import { t } from "@/app/lib/i18n";

// What a review writes in a cell by rule and not from the document: its
// instructions (backend, tabular.prompt.ts and tabular.extract.ts) ask for
// these words and this date format in English, whatever the documents'
// language. The cell keeps them; only what is shown changes.

const MARKER = /(\[\[(?:[^[\]]|\[[^\]]*\])+\]\])/;
/** Alone or as the only item of a list, with the marks a model may put around it. */
const NOTHING_FOUND = /^(\s*(?:[*-]\s+)?(?:\*\*|\[\[|["“])?)(not found|not addressed)\b(?=(?:\*\*|\]\]|["”.])*\s*(?:\[\[|$))/i;
/** One end of a period: "1 January 2024 — Not Found". */
const NO_DATE = /(^\s*|[—–-]\s*)(not found|not addressed)(?=[.\s]*(?:[—–-]|\[\[|$))/gi;
const MONTHS = [
    "january", "february", "march", "april", "may", "june",
    "july", "august", "september", "october", "november", "december",
];
const DATE = new RegExp(`\\b(\\d{1,2}) (${MONTHS.join("|")}) (\\d{4})\\b`, "gi");

/** One for each language: making a formatter costs far more than using it, and a review has thousands of cells. */
const dateFormats = new Map<string, Intl.DateTimeFormat>();

function dateFormat(locale: string): Intl.DateTimeFormat {
    let format = dateFormats.get(locale);
    if (!format) {
        format = new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
        dateFormats.set(locale, format);
    }
    return format;
}

function isYes(answer: string): boolean {
    return /^(?:yes|s[ií])$/i.test(answer.trim());
}

function dateForDisplay(written: string, day: string, month: string, year: string): string {
    const date = new Date(Date.UTC(Number(year), MONTHS.indexOf(month.toLowerCase()), Number(day)));
    // "31 February" is not a date: it stays as written.
    if (date.getUTCDate() !== Number(day)) return written;
    return dateFormat(t.locale).format(date);
}

/** A cell's answer as the person reads it. Citations and the document's own words stay as they are. */
export function answerForDisplay(summary: string, format: ColumnConfig["format"]): string {
    const nothing = (_match: string, before: string, words: string) =>
        before + (words.toLowerCase() === "not found" ? t("Not found") : t("Not addressed"));
    const answer = summary.replace(NOTHING_FOUND, nothing);
    if (format === "yes_no") {
        const word = (written: string) => (isYes(written) ? t("Yes") : t("No"));
        return answer
            .replace(/\[\[\s*(yes|no|s[ií])\s*\]\]/gi, (_match, written: string) => `[[${word(written)}]]`)
            .replace(/^\s*(yes|no|s[ií])(?=\.?\s*(?:\[\[|$))/i, (_match, written: string) => word(written));
    }
    if (format !== "date" || t.language === "en") return answer;
    return answer
        .split(MARKER)
        .map((part) => (part.startsWith("[[") ? part : part.replace(NO_DATE, nothing).replace(DATE, dateForDisplay)))
        .join("");
}

/** The colour of a yes or no answer, in either language. */
export function yesNoClass(answer: string): string {
    if (isYes(answer)) return "bg-green-100 text-green-700";
    if (answer.trim().toLowerCase() === "no") return "bg-red-100 text-red-700";
    return "bg-gray-100 text-gray-700";
}
