import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import type { DocumentVersion } from "@/app/lib/mikeApi";
import { DocVersionHistory } from "./ProjectPageParts";

it("shows a nameless version in Spanish and keeps its stored name when nothing changes", async () => {
    const user = userEvent.setup();
    const onRenameVersion = vi.fn();
    render(
        <DocVersionHistory
            docId="doc-1"
            filename="Untitled document"
            activeVersionNumber={2}
            currentVersionId="v-2"
            loading={false}
            versions={[
                {
                    id: "v-1",
                    version_number: 1,
                    filename: "Untitled document",
                    created_at: "2026-09-01T00:00:00.000Z",
                } as DocumentVersion,
            ]}
            onDownloadVersion={vi.fn()}
            onRenameVersion={onRenameVersion}
        />,
    );
    expect(screen.getByText("Documento sin título")).toBeVisible();

    await user.click(screen.getByRole("button", { name: /acciones/i }));
    await user.click(
        screen.getByRole("menuitem", { name: "Cambiar nombre de la versión" }),
    );
    screen.getByDisplayValue("Documento sin título").focus();
    await user.keyboard("{Enter}");
    expect(onRenameVersion).toHaveBeenCalledWith("v-1", "Untitled document");
});
