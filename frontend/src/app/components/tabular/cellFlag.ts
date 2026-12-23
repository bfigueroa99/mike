import { t } from "@/app/lib/i18n";
import type { TabularCell } from "../shared/types";

type CellFlag = NonNullable<NonNullable<TabularCell["content"]>["flag"]>;

/** The colour a cell is flagged with, in words, for those who cannot see it. */
export function cellFlagLabel(flag: CellFlag): string {
    const labels: Record<CellFlag, string> = {
        green: t("Green"),
        grey: t("Grey"),
        yellow: t("Yellow"),
        red: t("Red"),
    };
    return labels[flag] ?? flag;
}
