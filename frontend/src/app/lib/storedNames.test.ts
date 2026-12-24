import { describe, expect, it } from "vitest";
import { nameForDisplay } from "./storedNames";

describe("nameForDisplay", () => {
    it.each([
        ["Untitled", "Sin título"],
        ["Untitled document", "Documento sin título"],
        ["Untitled document.docx", "Documento sin título.docx"],
        ["Untitled playbook", "Manual sin título"],
        ["Unknown folder", "Carpeta desconocida"],
    ])("shows the stored %s as %s", (stored, shown) => {
        expect(nameForDisplay(stored)).toBe(shown);
    });

    it.each(["", "Untitled document (final).docx", "untitled", "constructor"])(
        "leaves a name a person wrote as it is (%s)",
        (name) => {
            expect(nameForDisplay(name)).toBe(name);
        },
    );
});
