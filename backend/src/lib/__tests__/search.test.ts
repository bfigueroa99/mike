import { describe, expect, it } from "vitest";
import { normalizeSearchTerm, normalizeSearchValues } from "../search";

describe("normalizeSearchTerm", () => {
    it("trims whitespace and preserves meaningful search text", () => {
        expect(normalizeSearchTerm("  merger agreement  ")).toBe("merger agreement");
    });

    it("returns null for empty or missing values", () => {
        expect(normalizeSearchTerm("   ")).toBeNull();
        expect(normalizeSearchTerm(undefined)).toBeNull();
    });
});

describe("normalizeSearchValues", () => {
    it("reads one value or several, trimmed and without repeats", () => {
        expect(normalizeSearchValues(" Tax ")).toEqual(["Tax"]);
        expect(normalizeSearchValues(["Tax", " Real Estate", "Tax", " "])).toEqual(["Tax", "Real Estate"]);
    });

    it("ignores what is not text and stops at fifty", () => {
        expect(normalizeSearchValues(undefined)).toEqual([]);
        expect(normalizeSearchValues({ a: "Tax" })).toEqual([]);
        expect(normalizeSearchValues(Array.from({ length: 80 }, (_, i) => `area ${i}`))).toHaveLength(50);
    });
});
