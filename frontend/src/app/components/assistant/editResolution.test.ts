import { beforeEach, describe, expect, it, vi } from "vitest";
import { resolveDocumentEdit } from "@/app/lib/mikeApi";
import { resolveEdit } from "./editResolution";

vi.mock("@/app/lib/mikeApi", () => ({ resolveDocumentEdit: vi.fn() }));

const annotation = {
    edit_id: "edit-1",
    document_id: "document-1",
    version_id: "version-1",
    change_id: "change-1",
    deleted_text: "old text",
    inserted_text: "new text",
    status: "pending" as const,
};

describe("resolveEdit", () => {
    beforeEach(() => {
        vi.spyOn(console, "error").mockImplementation(() => {});
    });

    it.each([
        ["accept", "No se pudo guardar la aceptación, así que se deshizo."],
        ["reject", "No se pudo guardar el rechazo, así que se deshizo."],
    ] as const)("says which decision was not saved: %s", async (verb, message) => {
        vi.mocked(resolveDocumentEdit).mockRejectedValue(new Error("offline"));
        const onError = vi.fn();
        const onResolved = vi.fn();

        await expect(
            resolveEdit(annotation, verb, { onError, onResolved }),
        ).resolves.toBeNull();

        expect(onResolved).not.toHaveBeenCalled();
        expect(onError).toHaveBeenCalledExactlyOnceWith({
            editId: "edit-1",
            documentId: "document-1",
            versionId: "version-1",
            message,
        });
    });
});
