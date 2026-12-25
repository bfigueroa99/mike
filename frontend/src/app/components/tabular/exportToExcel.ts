"use client";

import { nameForDisplay } from "@/app/lib/storedNames";
import ExcelJS from "exceljs";
import type {
    ColumnConfig,
    TabularCell,
    TabularReviewRow,
} from "../shared/types";
import { preprocessCitations } from "./citation-utils";
import { answerForDisplay } from "./cellAnswer";
import { t } from "@/app/lib/i18n";

function formatCellForExport(
    cell: TabularCell | undefined,
    format: ColumnConfig["format"],
): string {
    if (!cell) return "";
    if (cell.status === "pending" || cell.status === "generating") return "";
    if (cell.status === "error") return t("Error");
    const summary = cell.content?.summary;
    if (!summary) return "";
    const { processed } = preprocessCitations(answerForDisplay(summary, format));
    return processed
        .replace(/§\d+§/g, "")
        .replace(/\[\[([^\]]+)\]\]/g, "$1")
        .replace(/[ \t]+/g, " ")
        .trim();
}

function sanitizeFilename(name: string): string {
    return (
        name
            .replace(/[\\/:*?"<>|]/g, "")
            .replace(/\s+/g, " ")
            .trim()
            .slice(0, 80) || t("Tabular Review")
    );
}

export async function exportTabularReviewToExcel(params: {
    reviewTitle: string;
    columns: ColumnConfig[];
    rows: TabularReviewRow[];
    cells: TabularCell[];
}) {
    const { reviewTitle, columns, rows, cells } = params;

    const sortedCols = [...columns].sort((a, b) => a.index - b.index);
    const cellMap = new Map<string, TabularCell>();
    for (const cell of cells) {
        cellMap.set(`${cell.row_id}:${cell.column_index}`, cell);
    }

    const wb = new ExcelJS.Workbook();
    const ws = wb.addWorksheet(t("Review"));

    ws.columns = [
        { header: t("Folder / document"), width: 40 },
        ...sortedCols.map((c) => ({ header: c.name, width: 40 })),
    ];

    const headerRow = ws.getRow(1);
    headerRow.font = { bold: true };
    headerRow.alignment = { vertical: "middle" };
    headerRow.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "FFF3F4F6" },
    };

    for (const reviewRow of rows) {
        const row: string[] = [nameForDisplay(reviewRow.label)];
        for (const col of sortedCols) {
            row.push(
                formatCellForExport(
                    cellMap.get(`${reviewRow.id}:${col.index}`),
                    col.format,
                ),
            );
        }
        const excelRow = ws.addRow(row);
        excelRow.alignment = { vertical: "top", wrapText: true };
    }

    const buf = await wb.xlsx.writeBuffer();
    const blob = new Blob([buf], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${sanitizeFilename(reviewTitle)}.xlsx`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
}
