import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import type { Document } from "@/app/components/shared/types";
import { DocTable } from "./DocTable";

vi.mock("@/app/contexts/AuthContext", () => ({
    useAuth: () => ({ user: { id: "user-1", email: "me@example.com" } }),
}));

vi.mock("@/app/components/shared/DocumentSidePanel", () => ({
    DocumentSidePanel: ({
        onReplaceVersion,
        onDeleteVersion,
    }: {
        onReplaceVersion: (
            docId: string,
            versionId: string,
            file: File,
            filename: string,
        ) => void;
        onDeleteVersion: (docId: string, versionId: string) => void;
    }) => (
        <>
            <button
                onClick={() =>
                    onReplaceVersion("doc-1", "v1", new File(["x"], "x.pdf"), "x.pdf")
                }
            >
                replace
            </button>
            <button onClick={() => onDeleteVersion("doc-1", "v1")}>delete</button>
        </>
    ),
}));

describe("DocTable version refusals", () => {
    it.each([
        [
            "replace",
            "Solo la persona que subió este documento puede reemplazar el archivo de esta versión.",
        ],
        [
            "delete",
            "Solo la persona que subió este documento puede eliminar sus versiones.",
        ],
    ])("says who can %s a version of a colleague's document", async (button, message) => {
        const user = userEvent.setup();
        const onOwnerOnlyAction = vi.fn();
        render(
            <DocTable
                scopeKey="project-1"
                documents={[
                    {
                        id: "doc-1",
                        filename: "Lease.pdf",
                        file_type: "pdf",
                        user_id: "user-2",
                        folder_id: null,
                        status: "ready",
                    } as unknown as Document,
                ]}
                setDocuments={vi.fn()}
                folders={[]}
                setFolders={vi.fn()}
                loading={false}
                search=""
                operations={{ refreshCollection: vi.fn() } as never}
                emptyStateTitle="Documents"
                canDo={() => true}
                onOwnerOnlyAction={onOwnerOnlyAction}
            />,
        );

        await user.click(screen.getByText("Lease.pdf"));
        await user.click(await screen.findByRole("button", { name: button }));

        await waitFor(() =>
            expect(onOwnerOnlyAction).toHaveBeenCalledWith({
                title: "Solo quien lo subió",
                message,
            }),
        );
    });
});
