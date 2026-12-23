import { describe, expect, it } from "vitest";
import { PRACTICE_AREA_OPTIONS } from "@/app/onboarding/options";
import { PRACTICE_OPTIONS, practiceLabel } from "./practices";

describe("workflow practice options", () => {
    it("adds General Transactions to the personalization practice-area list", () => {
        expect(PRACTICE_OPTIONS).toEqual([
            "General Transactions",
            ...PRACTICE_AREA_OPTIONS,
        ]);
        expect(PRACTICE_AREA_OPTIONS).not.toContain("General Transactions");
    });
});

describe("practiceLabel", () => {
    it("shows a stored practice in the interface's language", () => {
        expect(practiceLabel("Tax")).toBe("Tributario");
        expect(practiceLabel("General Transactions")).toBe(
            "Transacciones en general",
        );
    });

    it("leaves a practice the person typed as they wrote it", () => {
        expect(practiceLabel("Derecho minero")).toBe("Derecho minero");
        expect(practiceLabel("constructor")).toBe("constructor");
        expect(practiceLabel("")).toBe("");
    });

    it("has nothing to show when there is no practice", () => {
        expect(practiceLabel(null)).toBeNull();
        expect(practiceLabel(undefined)).toBeNull();
    });
});
