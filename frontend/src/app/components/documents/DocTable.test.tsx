import { Profiler, useState, type ComponentProps } from "react";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ToastViewportUI, clearToasts } from "@mike/ui";
import { SelectionActionsMenu } from "@/app/components/shared/SelectionActionsMenu";
import type { Document } from "@/app/components/shared/types";
import { SINGLE_DOCUMENT_DRAG_TYPE } from "@/app/lib/docTableSelection";
import {
    DocTable,
    type DocTableFolder,
    type DocTableSelectionActions,
} from "./DocTable";

vi.mock("@/app/contexts/AuthContext", () => ({
    useAuth: () => ({ user: { id: "user-1" } }),
}));

const ORIGINAL_DATE = "2026-01-01T00:00:00.000Z";
const SERVER_DATE = "2026-02-01T00:00:00.000Z";
const allowAll = () => true;

function document(id: string, filename: string): Document {
    return {
        id,
        user_id: "user-1",
        project_id: "project-1",
        folder_id: "folder-1",
        filename,
        file_type: "pdf",
        storage_path: `${id}.pdf`,
        pdf_storage_path: null,
        size_bytes: 10,
        page_count: 1,
        structure_tree: null,
        status: "ready",
        created_at: ORIGINAL_DATE,
        updated_at: ORIGINAL_DATE,
    };
}

type DocTableOperations = ComponentProps<typeof DocTable>["operations"];

function operations(
    moveDocument: DocTableOperations["moveDocument"],
): DocTableOperations {
    return {
        uploadDocument: vi.fn(),
        refreshCollection: vi.fn().mockResolvedValue(undefined),
        createFolder: vi.fn(),
        resolveFolderPath: vi.fn(),
        renameFolder: vi.fn(),
        deleteFolder: vi.fn(),
        moveFolder: vi.fn(),
        moveDocument,
        renameDocument: vi.fn(),
    };
}

function Harness({
    initialDocuments,
    tableOperations,
    folderViewId = "folder-1",
    search = "",
}: {
    search?: string;
    initialDocuments: Document[];
    tableOperations: DocTableOperations;
    folderViewId?: string | null;
}) {
    const [documents, setDocuments] = useState(initialDocuments);
    const [folders, setFolders] = useState<DocTableFolder[]>([
        {
            id: "folder-1",
            project_id: "project-1",
            user_id: "user-1",
            name: "Folder",
            parent_folder_id: null,
            created_at: ORIGINAL_DATE,
            updated_at: ORIGINAL_DATE,
        },
    ]);
    const [selectionActions, setSelectionActions] =
        useState<DocTableSelectionActions | null>(null);

    return (
        <>
            <ToastViewportUI />
            <output data-testid="documents-state">
                {JSON.stringify(documents)}
            </output>
            {selectionActions && (
                <SelectionActionsMenu renderItems={selectionActions.renderMenuItems} />
            )}
            <DocTable
                scopeKey="project-1"
                documents={documents}
                setDocuments={setDocuments}
                folders={folders}
                setFolders={setFolders}
                loading={false}
                search={search}
                operations={tableOperations}
                emptyStateTitle="Documents"
                canDo={allowAll}
                folderViewId={folderViewId}
                onSelectionActionsChange={setSelectionActions}
            />
        </>
    );
}

describe("DocTable remove-from-folder failures", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        clearToasts();
    });

    it.each([1, 2])("matches toolbar and right-click actions for %i selected documents", async (count) => {
        const user = userEvent.setup();
        render(<Harness
            initialDocuments={[document("doc-1", "One.pdf"), document("doc-2", "Two.pdf")]}
            tableOperations={operations(vi.fn())}
        />);
        await user.click(screen.getByLabelText("Seleccionar One.pdf"));
        if (count === 2) await user.click(screen.getByLabelText("Seleccionar Two.pdf"));
        await user.click(screen.getByRole("button", { name: "Acciones" }));
        const toolbarItems = screen.getAllByRole("menuitem").map((item) => item.textContent);
        expect(toolbarItems).toContain("Quitar la selección");
        if (count === 1) expect(toolbarItems).toContain("Cambiar el nombre del documento");
        else expect(toolbarItems).toContain("Eliminar 2 elementos");
        await user.keyboard("{Escape}");
        fireEvent.contextMenu(screen.getByText("One.pdf"), { clientX: 40, clientY: 40 });
        expect(screen.getAllByRole("menuitem").map((item) => item.textContent)).toEqual(toolbarItems);
        await user.click(screen.getByRole("menuitem", { name: "Quitar la selección" }));
        expect(screen.queryByRole("button", { name: "Acciones" })).not.toBeInTheDocument();
    });

    it.each([false, true])("matches folder right-click actions for a mixed selection: %s", async (mixed) => {
        const user = userEvent.setup();
        render(<Harness
            initialDocuments={[{ ...document("doc-1", "One.pdf"), folder_id: null }]}
            tableOperations={operations(vi.fn())}
            folderViewId={null}
        />);
        await user.click(screen.getByLabelText("Seleccionar los archivos de Folder"));
        if (mixed) await user.click(screen.getByLabelText("Seleccionar One.pdf"));
        await user.click(screen.getByRole("button", { name: "Acciones" }));
        const toolbarItems = screen.getAllByRole("menuitem").map((item) => item.textContent);
        if (!mixed) {
            expect(toolbarItems).toContain("Abrir");
            expect(toolbarItems).toContain("Cambiar el nombre de la carpeta");
            expect(toolbarItems).toContain("Nueva subcarpeta dentro");
        } else expect(toolbarItems).toContain("Eliminar 2 elementos");
        await user.keyboard("{Escape}");
        fireEvent.contextMenu(screen.getByText("Folder"), { clientX: 40, clientY: 40 });
        expect(screen.getAllByRole("menuitem").map((item) => item.textContent)).toEqual(toolbarItems);
    });

    it("keeps focus in the rename field after a toolbar action", async () => {
        const user = userEvent.setup();
        const tableOperations = operations(vi.fn());
        render(<Harness initialDocuments={[document("doc-1", "One.pdf")]} tableOperations={tableOperations} />);
        await user.click(screen.getByLabelText("Seleccionar One.pdf"));
        await user.click(screen.getByRole("button", { name: "Acciones" }));
        await user.click(screen.getByRole("menuitem", { name: "Cambiar el nombre del documento" }));
        const input = screen.getByDisplayValue("One.pdf");
        await waitFor(() => expect(input).toHaveFocus());
        expect(tableOperations.renameDocument).not.toHaveBeenCalled();
    });

    it("finds a nameless document by the name it shows", () => {
        render(
            <Harness
                search="sin título"
                initialDocuments={[document("doc-1", "Untitled document"), document("doc-2", "Lease.docx")]}
                tableOperations={operations(vi.fn())}
            />,
        );
        expect(screen.getByText("Documento sin título")).toBeVisible();
        expect(screen.queryByText("Lease.docx")).not.toBeInTheDocument();
    });

    it("shows a nameless document in Spanish and never saves that name for it", async () => {
        const user = userEvent.setup();
        const tableOperations = operations(vi.fn());
        render(<Harness initialDocuments={[document("doc-1", "Untitled document")]} tableOperations={tableOperations} />);
        expect(screen.getByText("Documento sin título")).toBeVisible();
        await user.click(screen.getByLabelText("Seleccionar Documento sin título"));
        await user.click(screen.getByRole("button", { name: "Acciones" }));
        await user.click(screen.getByRole("menuitem", { name: "Cambiar el nombre del documento" }));
        const input = screen.getByDisplayValue("Documento sin título");
        await waitFor(() => expect(input).toHaveFocus());
        await user.keyboard("{Enter}");
        await waitFor(() => expect(input).not.toBeInTheDocument());
        expect(tableOperations.renameDocument).not.toHaveBeenCalled();
    });

    it("warns when removing one document fails", async () => {
        const user = userEvent.setup();
        const moveDocument = vi.fn().mockRejectedValue(new Error("failed"));
        const tableOperations = operations(moveDocument);
        render(
            <Harness
                initialDocuments={[document("doc-1", "One.pdf")]}
                tableOperations={tableOperations}
            />,
        );

        await user.click(screen.getByRole("button", { name: "Abrir las acciones de la fila" }));
        await user.click(
            screen.getByRole("menuitem", { name: "Sacar de la subcarpeta" }),
        );

        expect(
            await screen.findByText(
                "No fue posible sacar el documento de su carpeta",
            ),
        ).toBeInTheDocument();
        expect(tableOperations.refreshCollection).toHaveBeenCalledOnce();
    });

    it("limits a large move to five active requests and eventually completes every row", async () => {
        let active = 0, peak = 0;
        const release: (() => void)[] = [];
        const move = vi.fn((id: string) => new Promise<Document>(resolve => {
            active++; peak = Math.max(peak, active);
            release.push(() => { active--; resolve({ ...document(id, `${id}.pdf`), folder_id: null }); });
        }));
        const docs = Array.from({length: 12}, (_, i) => document(String(i), `${i}.pdf`));
        render(<Harness initialDocuments={docs} tableOperations={operations(move)} />);
        const user = userEvent.setup();
        for (const doc of docs) await user.click(screen.getByLabelText(`Seleccionar ${doc.filename}`));
        await user.click(screen.getByRole("button", {name:"Acciones"}));
        await user.click(screen.getByRole("menuitem", {name:"Sacar de la subcarpeta"}));
        expect(move).toHaveBeenCalledTimes(5);
        while (release.length) await act(async () => { release.shift()!(); await Promise.resolve(); });
        expect(move).toHaveBeenCalledTimes(12);
        expect(peak).toBe(5);
        expect(JSON.parse(screen.getByTestId("documents-state").textContent!).every((d: Document) => d.folder_id === null)).toBe(true);
    });

    it("applies a burst of per-file upload progress as one table update", async () => {
        // Frames are stepped by hand; the transfers still finish on real timers.
        vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame"] });
        try {
            const files = Array.from({ length: 20 }, (_, i) =>
                new File(["%PDF"], `Upload ${i}.pdf`, { type: "application/pdf" }),
            );
            let reported = 0;
            let finishBatch!: () => void;
            const batchHeld = new Promise<void>((resolve) => { finishBatch = resolve; });
            const uploadDocuments = vi.fn(async (
                inputs: Array<{ file: File; clientId: string }>,
                options?: { onProgress?: (progress: never) => void },
            ) => {
                // Each file finishes in its own task, as separate transfers do.
                const outcomes = await Promise.all(inputs.map(async ({ file, clientId }, i) => {
                    await new Promise((resolve) => setTimeout(resolve, 0));
                    const outcome = {
                        clientId, filename: file.name, status: "completed" as const,
                        result: document(`up-${i}`, file.name), errorCode: null,
                    };
                    options?.onProgress?.(outcome as never);
                    reported++;
                    return outcome;
                }));
                await batchHeld;
                return outcomes;
            });
            let commits = 0;
            const { container } = render(
                <Profiler id="table" onRender={() => { commits++; }}>
                    <Harness
                        initialDocuments={[]}
                        tableOperations={{ ...operations(vi.fn()), uploadDocuments }}
                    />
                </Profiler>,
            );
            const input = container.querySelectorAll<HTMLInputElement>('input[type="file"]')[1];
            commits = 0;
            fireEvent.change(input, { target: { files } });
            await waitFor(() => expect(reported).toBe(20));
            act(() => { vi.advanceTimersToNextFrame(); });

            // All twenty completions land in that one frame: the upload's
            // start plus one frame's update, not two renders of the whole
            // table per file (41 for these 20 files).
            expect(JSON.parse(screen.getByTestId("documents-state").textContent!)).toHaveLength(20);
            expect(commits).toBeLessThanOrEqual(3);
            await act(async () => { finishBatch(); });
        } finally {
            vi.useRealTimers();
        }
    });

    it("warns on partial bulk failure and merges successful server rows", async () => {
        const user = userEvent.setup();
        const moveDocument = vi.fn(async (id: string) => {
            if (id === "doc-2") throw new Error("failed");
            return {
                ...document(id, "One.pdf"),
                folder_id: null,
                updated_at: SERVER_DATE,
            };
        });
        const tableOperations = operations(moveDocument);
        render(
            <Harness
                initialDocuments={[
                    document("doc-1", "One.pdf"),
                    document("doc-2", "Two.pdf"),
                ]}
                tableOperations={tableOperations}
            />,
        );

        await user.click(screen.getByLabelText("Seleccionar One.pdf"));
        await user.click(screen.getByLabelText("Seleccionar Two.pdf"));
        await user.click(screen.getByRole("button", { name: "Acciones" }));
        await user.click(screen.getByRole("menuitem", { name: "Sacar de la subcarpeta" }));

        expect(
            await screen.findByText(
                "No fue posible sacar el documento de su carpeta",
            ),
        ).toBeInTheDocument();
        await waitFor(() =>
            expect(screen.getByTestId("documents-state")).toHaveTextContent(
                SERVER_DATE,
            ),
        );
        expect(tableOperations.refreshCollection).toHaveBeenCalledOnce();
    });
});

describe("DocTable empty state", () => {
    it("offers the secondary action beside Upload without opening the upload picker", async () => {
        const onClick = vi.fn();
        const openUpload = vi.fn();
        render(
            <DocTable
                scopeKey="templates"
                documents={[]}
                setDocuments={vi.fn()}
                folders={[]}
                setFolders={vi.fn()}
                loading={false}
                search=""
                operations={operations(vi.fn())}
                emptyStateTitle="Templates"
                emptyStateSecondaryAction={{ label: "Predefinidas", onClick }}
                renderAddDocumentsModal={(open) => {
                    if (open) openUpload();
                    return null;
                }}
                canDo={allowAll}
            />,
        );

        expect(screen.getByRole("button", { name: "Subir" })).toBeVisible();
        await userEvent.click(screen.getByRole("button", { name: "Predefinidas" }));

        expect(onClick).toHaveBeenCalledTimes(1);
        expect(openUpload).not.toHaveBeenCalled();
    });
});

describe("DocTable creator column", () => {
    it("shows each document's and folder's creator with their avatar", () => {
        const colleagueDoc = {
            ...document("doc-2", "Two.pdf"),
            folder_id: null,
            user_id: "user-2",
            owner_display_name: "Ada Lovelace",
            owner_profile_photo: "data:image/png;base64,AAAA",
        };
        render(
            <DocTable
                showCreator
                scopeKey="project-1"
                documents={[{ ...document("doc-1", "One.pdf"), folder_id: null }, colleagueDoc]}
                setDocuments={vi.fn()}
                folders={[{
                    id: "folder-1",
                    project_id: "project-1",
                    user_id: "user-2",
                    name: "Folder",
                    parent_folder_id: null,
                    owner_display_name: "Ada Lovelace",
                    created_at: ORIGINAL_DATE,
                    updated_at: ORIGINAL_DATE,
                }]}
                setFolders={vi.fn()}
                loading={false}
                search=""
                operations={operations(vi.fn())}
                emptyStateTitle="Documents"
                canDo={allowAll}
            />,
        );
        expect(screen.getByText("Creador")).toBeInTheDocument();
        expect(screen.getByText("Yo")).toBeInTheDocument();
        const avatars = screen.getAllByRole("img", { name: "Ada Lovelace" });
        expect(avatars).toHaveLength(2);
        expect(avatars.some((avatar) => avatar.querySelector("img")?.getAttribute("src") === "data:image/png;base64,AAAA")).toBe(true);
    });
});

describe("DocTable creator filter", () => {
    it("narrows documents to the chosen creator", async () => {
        const user = userEvent.setup();
        render(
            <DocTable
                showCreator
                enableHeaderFilters
                scopeKey="project-1"
                documents={[
                    { ...document("doc-1", "One.pdf"), folder_id: null },
                    { ...document("doc-2", "Two.pdf"), folder_id: null, user_id: "user-2", owner_display_name: "Ada Lovelace" },
                ]}
                setDocuments={vi.fn()}
                folders={[]}
                setFolders={vi.fn()}
                loading={false}
                search=""
                operations={operations(vi.fn())}
                emptyStateTitle="Documents"
                canDo={allowAll}
            />,
        );
        await user.click(screen.getByRole("button", { name: "Filtrar por creador" }));
        await user.click(await screen.findByRole("button", { name: /Ada Lovelace/ }));
        expect(screen.getByText("Two.pdf")).toBeInTheDocument();
        expect(screen.queryByText("One.pdf")).toBeNull();
    });

    it("keeps the creator filter on refresh and clears it when switching scope", async () => {
        const user = userEvent.setup();
        const props: ComponentProps<typeof DocTable> = {
            showCreator: true,
            enableHeaderFilters: true,
            scopeKey: "project-1",
            documents: [
                { ...document("doc-1", "One.pdf"), folder_id: null },
                { ...document("doc-2", "Two.pdf"), folder_id: null, user_id: "user-2", owner_display_name: "Ada Lovelace" },
            ],
            setDocuments: vi.fn(),
            folders: [],
            setFolders: vi.fn(),
            loading: false,
            search: "",
            operations: operations(vi.fn()),
            emptyStateTitle: "Documents",
            canDo: allowAll,
        };
        const { rerender } = render(<DocTable {...props} />);
        await user.click(screen.getByRole("button", { name: "Filtrar por creador" }));
        await user.click(await screen.findByRole("button", { name: /Ada Lovelace/ }));

        rerender(<DocTable {...props} documents={[...props.documents]} />);
        expect(screen.getByText("Two.pdf")).toBeInTheDocument();
        expect(screen.queryByText("One.pdf")).not.toBeInTheDocument();

        rerender(<DocTable {...props} scopeKey="project-2" documents={[
            { ...document("doc-3", "Three.pdf"), project_id: "project-2", folder_id: null },
        ]} />);
        expect(screen.getByText("Three.pdf")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Filtrar por creador" })).toBeInTheDocument();
    });
});

describe("DocTable wording", () => {
    it("confirms in Spanish what deleting a document or a folder takes with it", async () => {
        const user = userEvent.setup();
        render(
            <Harness
                initialDocuments={[
                    { ...document("doc-1", "One.pdf"), folder_id: null, active_version_number: 3 },
                ]}
                tableOperations={operations(vi.fn())}
                folderViewId={null}
            />,
        );

        fireEvent.contextMenu(screen.getByText("One.pdf"));
        await user.click(screen.getByRole("menuitem", { name: "Eliminar" }));
        expect(
            await screen.findByText(
                "«One.pdf» tiene 3 versiones. Al eliminar este documento se eliminan todas sus versiones.",
            ),
        ).toBeInTheDocument();
        await user.click(screen.getByRole("button", { name: "Cancelar" }));

        fireEvent.contextMenu(screen.getByText("Folder"));
        await user.click(
            screen.getByRole("menuitem", { name: "Eliminar carpeta" }),
        );
        expect(
            await screen.findByText(
                "Se eliminará para siempre la carpeta «Folder».",
            ),
        ).toBeInTheDocument();
    });

    it("names the default order of a sort menu by its column", async () => {
        const user = userEvent.setup();
        render(
            <DocTable
                enableHeaderFilters
                defaultSort={{ key: "updated", direction: "desc" }}
                scopeKey="project-1"
                documents={[document("doc-1", "One.pdf")]}
                setDocuments={vi.fn()}
                folders={[]}
                setFolders={vi.fn()}
                loading={false}
                search=""
                operations={operations(vi.fn())}
                emptyStateTitle="Documents"
                canDo={allowAll}
            />,
        );

        await user.click(screen.getByRole("button", { name: "Ordenar por tamaño" }));

        expect(
            await screen.findByText("Predeterminado (Actualizado)"),
        ).toBeInTheDocument();
    });

    it("counts the documents that go with a deleted folder", async () => {
        const user = userEvent.setup();
        render(
            <Harness
                initialDocuments={[document("doc-1", "One.pdf")]}
                tableOperations={operations(vi.fn())}
                folderViewId={null}
            />,
        );

        fireEvent.contextMenu(screen.getByText("Folder"));
        await user.click(
            screen.getByRole("menuitem", { name: "Eliminar carpeta" }),
        );

        expect(
            await screen.findByText(
                "También se eliminará para siempre 1 documento que está adentro.",
            ),
        ).toBeInTheDocument();
    });

    it.each([
        [1, "«Draft.pdf» dejará de existir como documento aparte."],
        [
            2,
            "«Draft.pdf» dejará de existir como documento aparte y se eliminarán sus versiones anteriores.",
        ],
    ])(
        "says which document stops existing when saved as a version (%i versions)",
        async (active_version_number, consequence) => {
            render(
                <Harness
                    initialDocuments={[
                        { ...document("doc-1", "Lease.pdf"), folder_id: null },
                        { ...document("doc-2", "Draft.pdf"), folder_id: null, active_version_number },
                    ]}
                    tableOperations={operations(vi.fn())}
                    folderViewId={null}
                />,
            );
            const payload: Record<string, string> = {
                [SINGLE_DOCUMENT_DRAG_TYPE]: "doc-2",
            };

            fireEvent.drop(
                window.document.querySelector('[data-document-id="doc-1"]')!,
                {
                    dataTransfer: {
                        types: Object.keys(payload),
                        files: [],
                        items: [],
                        getData: (type: string) => payload[type] ?? "",
                    },
                },
            );

            expect(
                await screen.findByText(
                    "Vas a guardar «Draft.pdf» como una versión nueva de «Lease.pdf».",
                ),
            ).toBeInTheDocument();
            expect(screen.getByText(consequence)).toBeInTheDocument();
        },
    );
});
