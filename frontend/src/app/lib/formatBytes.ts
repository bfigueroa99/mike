import { t } from "@/app/lib/i18n";

const KIB = 1024;
const MIB = KIB * 1024;

/** A file's size as a person reads it, with the language's decimal mark. */
export function formatBytes(bytes: number): string {
    if (bytes < KIB) return `${bytes.toLocaleString(t.locale)} B`;
    // The last KB before a megabyte would round to "1.024,0 KB".
    const [amount, unit] = bytes < MIB - KIB / 20 ? [bytes / KIB, "KB"] : [bytes / MIB, "MB"];
    return `${amount.toLocaleString(t.locale, {
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
    })} ${unit}`;
}
