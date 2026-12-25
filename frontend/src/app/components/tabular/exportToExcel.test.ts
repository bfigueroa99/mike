import ExcelJS from "exceljs";
import { afterEach, describe, expect, it, vi } from "vitest";
import type {
    ColumnConfig,
    TabularCell,
    TabularReviewRow,
} from "../shared/types";
import { exportTabularReviewToExcel } from "./exportToExcel";

const row = { id: "r1", label: "Lease.pdf" } as TabularReviewRow;
const columns = [
    { index: 0, name: "Governing law", prompt: "" },
    { index: 1, name: "Term", prompt: "" },
    { index: 2, name: "Renewal", prompt: "", format: "yes_no" },
] as ColumnConfig[];
const cells = [
    { row_id: "r1", column_index: 0, status: "done", content: { summary: "Chile" } },
    { row_id: "r1", column_index: 1, status: "error" },
    { row_id: "r1", column_index: 2, status: "done", content: { summary: "[[Yes]]" } },
] as TabularCell[];

async function exported(reviewTitle: string) {
    let contents!: ArrayBuffer;
    vi.stubGlobal(
        "Blob",
        class {
            constructor([buffer]: ArrayBuffer[]) {
                contents = buffer;
            }
        },
    );
    vi.stubGlobal("URL", {
        createObjectURL: () => "blob:review",
        revokeObjectURL: vi.fn(),
    });
    let filename = "";
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(
        function (this: HTMLAnchorElement) {
            filename = this.download;
        },
    );
    await exportTabularReviewToExcel({ reviewTitle, columns, rows: [row], cells });
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(contents);
    return { filename, sheet: workbook.worksheets[0] };
}

describe("exportTabularReviewToExcel", () => {
    afterEach(() => {
        vi.unstubAllGlobals();
        vi.restoreAllMocks();
    });

    it("translates its own words and leaves the person's as they typed them", async () => {
        const { filename, sheet } = await exported("Leases: 2026");
        const values = (index: number) =>
            (sheet.getRow(index).values as string[]).slice(1);
        expect(sheet.name).toBe("Revisión");
        expect(values(1)).toEqual(["Carpeta o documento", "Governing law", "Term", "Renewal"]);
        expect(values(2)).toEqual(["Lease.pdf", "Chile", "Error", "Sí"]);
        expect(filename).toBe("Leases 2026.xlsx");
    });

    it("names the file of an untitled review", async () => {
        expect((await exported(" ")).filename).toBe("Revisión tabular.xlsx");
    });
});
