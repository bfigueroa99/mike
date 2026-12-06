import { describe, expect, it } from "vitest";
import { isChileanJurisdiction } from "./jurisdictions";

describe("isChileanJurisdiction", () => {
    it.each([
        "Chile",
        "chile",
        "Santiago, Chile",
        "República de Chile",
        "Chilean law",
        "derecho chileno",
    ])("recognises %j", (value) => {
        expect(isChileanJurisdiction(value)).toBe(true);
    });

    it.each(["Peru", "Chiles", "Chilecito", "", "General"])(
        "does not take %j for Chile",
        (value) => {
            expect(isChileanJurisdiction(value)).toBe(false);
        },
    );

    it("rejects missing and oversized values", () => {
        expect(isChileanJurisdiction(null)).toBe(false);
        expect(isChileanJurisdiction(undefined)).toBe(false);
        expect(isChileanJurisdiction(`Chile ${"x".repeat(300)}`)).toBe(false);
    });
});
