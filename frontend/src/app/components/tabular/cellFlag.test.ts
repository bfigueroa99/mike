import { describe, expect, it } from "vitest";
import { cellFlagLabel } from "./cellFlag";
import { FORMAT_OPTIONS, formatLabel } from "./columnFormat";

describe("cellFlagLabel", () => {
    // The only alternative to the colour itself, so a wrong word misleads.
    it.each([
        ["green", "Verde"],
        ["grey", "Gris"],
        ["yellow", "Amarilla"],
        ["red", "Roja"],
    ] as const)("names the %s flag", (flag, label) => {
        expect(cellFlagLabel(flag)).toBe(label);
    });
});

describe("formatLabel", () => {
    it("names each format as the column menu does", () => {
        expect(
            Object.fromEntries(
                FORMAT_OPTIONS.map(({ value }) => [value, formatLabel(value)]),
            ),
        ).toEqual({
            text: "Texto libre",
            bulleted_list: "Lista con viñetas",
            number: "Número",
            percentage: "Porcentaje",
            monetary_amount: "Monto",
            currency: "Moneda",
            yes_no: "Sí / No",
            date: "Fecha",
            tag: "Etiquetas",
        });
    });
});
