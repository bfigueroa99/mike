import { describe, expect, it } from "vitest";
import {
    CHILE_PROMPT_PRESETS,
    PROMPT_PRESETS,
    columnPresetsFor,
    getPresetConfig,
} from "./columnPresets";

const presetFor = (title: string) =>
    [...PROMPT_PRESETS, ...CHILE_PROMPT_PRESETS].find(
        (preset) => preset.prompt === getPresetConfig(title)?.prompt,
    )?.name;

describe("columnPresetsFor", () => {
    it("lists the Chilean presets first for a user practising in Chile", () => {
        const presets = columnPresetsFor("Chile");
        expect(presets.slice(0, CHILE_PROMPT_PRESETS.length)).toEqual(
            CHILE_PROMPT_PRESETS,
        );
        expect(presets).toHaveLength(
            CHILE_PROMPT_PRESETS.length + PROMPT_PRESETS.length,
        );
    });

    it("recognises Chile however the user wrote it", () => {
        for (const jurisdiction of ["chile", "Santiago, Chile", "Chilean law"]) {
            expect(columnPresetsFor(jurisdiction)[0]).toBe(
                CHILE_PROMPT_PRESETS[0],
            );
        }
    });

    it("keeps the general list for everyone else", () => {
        expect(columnPresetsFor("United States")).toBe(PROMPT_PRESETS);
        expect(columnPresetsFor(null)).toBe(PROMPT_PRESETS);
        expect(columnPresetsFor(undefined)).toBe(PROMPT_PRESETS);
    });

    it("gives every preset a unique name", () => {
        const names = columnPresetsFor("Chile").map((preset) => preset.name);
        expect(new Set(names).size).toBe(names.length);
    });
});

describe("getPresetConfig", () => {
    it("matches Spanish column titles to the Chilean presets", () => {
        expect(presetFor("RUT de las partes")).toBe("Partes y RUT");
        expect(presetFor("Personería")).toBe("Personería");
        expect(presetFor("Ley aplicable")).toBe(
            "Ley aplicable y solución de controversias",
        );
        expect(presetFor("Jurisdicción")).toBe(
            "Ley aplicable y solución de controversias",
        );
        expect(presetFor("Cláusula arbitral")).toBe("Cláusula arbitral");
        expect(presetFor("Árbitro")).toBe("Cláusula arbitral");
        expect(presetFor("Tribunal competente")).toBe(
            "Domicilio y tribunal competente",
        );
        expect(presetFor("Domicilio")).toBe("Domicilio y tribunal competente");
        expect(presetFor("Renta mensual en UF")).toBe(
            "Precio y reajustes (CLP/UF)",
        );
        expect(presetFor("Vigencia")).toBe("Plazo y renovación");
        expect(presetFor("Término anticipado")).toBe("Término anticipado");
        expect(presetFor("Cláusula penal")).toBe("Multas y cláusula penal");
    });

    it("keeps English titles on the general presets", () => {
        expect(presetFor("Parties")).toBe("Partes del contrato");
        expect(presetFor("Governing law")).toBe("Ley que rige el contrato");
        expect(presetFor("Jurisdiction")).toBe("Ley que rige el contrato");
        expect(presetFor("Term")).toBe("Duración");
        expect(presetFor("Termination")).toBe("Causales de término");
        expect(presetFor("Payment terms")).toBe("Pagos y honorarios");
    });

    it.each([...PROMPT_PRESETS, ...CHILE_PROMPT_PRESETS])(
        "recognises the preset $name by its own name, also once edited",
        ({ name, prompt, format, tags }) => {
            for (const title of [name, `${name} (2)`])
                expect(getPresetConfig(title)).toEqual({ prompt, format, tags });
        },
    );

    it("keeps Spanish titles about price and early termination on the Chilean presets", () => {
        expect(presetFor("Precio y forma de pago")).toBe("Precio y reajustes (CLP/UF)");
        expect(presetFor("Causales de término anticipado")).toBe("Término anticipado");
    });

    it("returns null for an unknown or blank title", () => {
        expect(getPresetConfig("Something else")).toBeNull();
        expect(getPresetConfig("   ")).toBeNull();
    });
});
