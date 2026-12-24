import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
    copyDocumentsToWorkflowAssets,
    createWorkflow,
    listOrgMembers,
    lookupUserByEmail,
    MikeApiError,
    shareWorkflow,
    updateWorkflow,
} from "@/app/lib/mikeApi";
import type { Document, Workflow } from "../shared/types";
import { NewWorkflowModal } from "./NewWorkflowModal";

const { useUserProfile } = vi.hoisted(() => ({
    useUserProfile: vi.fn(),
}));

vi.mock("@/app/lib/mikeApi", async (importOriginal) => ({
    ...(await importOriginal<typeof import("@/app/lib/mikeApi")>()),
    copyDocumentsToWorkflowAssets: vi.fn(),
    createWorkflow: vi.fn(),
    listOrgMembers: vi.fn(),
    lookupUserByEmail: vi.fn(),
    shareWorkflow: vi.fn(),
    updateWorkflow: vi.fn(),
}));

vi.mock("../shared/FileDirectory", () => ({
    FileDirectory: ({
        onChange,
    }: {
        onChange: (documents: Document[]) => void;
    }) => (
        <button
            type="button"
            onClick={() =>
                onChange([
                    {
                        id: "document-1",
                        filename: "Precedent.pdf",
                    } as Document,
                ])
            }
        >
            Select asset
        </button>
    ),
}));

vi.mock("@/app/contexts/AuthContext", () => ({
    useAuth: () => ({ user: { id: "me", email: "me@firm.test" } }),
}));

// `null` is "no workspace provider": the modal behaves as it always has.
const activeWorkspace = vi.hoisted(() => ({
    id: null as string | null,
    name: "Elite Law LLP",
}));
vi.mock("@/app/contexts/WorkspaceContext", async (importOriginal) => ({
    ...(await importOriginal<
        typeof import("@/app/contexts/WorkspaceContext")
    >()),
    useWorkspace: () => ({
        workspaceId: activeWorkspace.id,
        organizations: null,
        activeOrganization:
            activeWorkspace.id && activeWorkspace.id !== "personal"
                ? {
                      id: activeWorkspace.id,
                      name: activeWorkspace.name,
                      role: "member",
                  }
                : null,
        setWorkspace: vi.fn(),
        refreshOrganizations: vi.fn(),
    }),
}));
vi.mock("@/app/contexts/UserProfileContext", () => ({
    useUserProfile,
}));

const workflow = {
    id: "workflow-1",
    is_owner: true,
    metadata: {
        title: "Contract Intake",
        type: "assistant",
        language: "English",
        practice: "Litigation",
        jurisdictions: ["Singapore"],
    },
} as Workflow;

describe("NewWorkflowModal editing", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        activeWorkspace.id = null;
        vi.mocked(listOrgMembers).mockResolvedValue([]);
        vi.mocked(createWorkflow).mockResolvedValue(workflow);
        vi.mocked(copyDocumentsToWorkflowAssets).mockResolvedValue([]);
        vi.mocked(shareWorkflow).mockResolvedValue(undefined);
        vi.mocked(lookupUserByEmail).mockResolvedValue({
            exists: true,
            email: "counsel@firm.test",
            display_name: "Counsel",
        });
        vi.mocked(updateWorkflow).mockResolvedValue(workflow);
        useUserProfile.mockReturnValue({ profile: { practiceAreas: [] } });
    });

    it("pairs Type with Jurisdiction and presets Practice area from the profile", async () => {
        useUserProfile.mockReturnValue({
            profile: { practiceAreas: ["Litigation"] },
        });
        render(<NewWorkflowModal open onClose={vi.fn()} onCreated={vi.fn()} />);

        const typeField = screen.getByText("Tipo").parentElement;
        const jurisdictionField =
            screen.getByText("Jurisdicción").parentElement;
        expect(typeField?.parentElement).toBe(jurisdictionField?.parentElement);
        expect(typeField?.parentElement).toHaveClass("grid", "md:grid-cols-2");
        expect(await screen.findByLabelText("Área de práctica")).toHaveTextContent(
            "Litigios",
        );
    });

    it("stores the English name of the country and language chosen in Spanish", async () => {
        const user = userEvent.setup({ delay: null });
        render(
            <NewWorkflowModal
                open
                editWorkflow={workflow}
                onClose={vi.fn()}
                onCreated={vi.fn()}
                onUpdated={vi.fn()}
            />,
        );
        const choose = async (field: string, option: string) => {
            await user.click(screen.getByLabelText(field));
            await user.click(
                await screen.findByRole("menuitem", { name: option }),
            );
        };

        await choose("Jurisdicción", "Alemania");
        await choose("Idioma", "Francés");
        await user.click(screen.getByRole("button", { name: "Guardar" }));

        await waitFor(() =>
            expect(updateWorkflow).toHaveBeenCalledWith(
                "workflow-1",
                expect.objectContaining({
                    metadata: expect.objectContaining({
                        language: "French",
                        jurisdictions: ["Germany"],
                    }),
                }),
            ),
        );
    });

    it("stores what was typed under Other, not the option's name", async () => {
        const user = userEvent.setup({ delay: null });
        render(
            <NewWorkflowModal
                open
                editWorkflow={workflow}
                onClose={vi.fn()}
                onCreated={vi.fn()}
                onUpdated={vi.fn()}
            />,
        );
        await user.click(screen.getByLabelText("Idioma"));
        await user.click(await screen.findByRole("menuitem", { name: "Otro" }));
        await user.type(
            screen.getByPlaceholderText("Escribe el idioma…"),
            "Mapudungun",
        );
        await user.click(screen.getByRole("button", { name: "Guardar" }));

        await waitFor(() =>
            expect(updateWorkflow).toHaveBeenCalledWith(
                "workflow-1",
                expect.objectContaining({
                    metadata: expect.objectContaining({ language: "Mapudungun" }),
                }),
            ),
        );
    });

    it("disables Save until details change", () => {
        render(
            <NewWorkflowModal
                open
                editWorkflow={workflow}
                onClose={vi.fn()}
                onCreated={vi.fn()}
                onUpdated={vi.fn()}
            />,
        );

        const save = screen.getByRole("button", { name: "Guardar" });
        expect(save).toBeDisabled();

        const title = screen.getByLabelText("Título");
        fireEvent.change(title, { target: { value: "Contract Review" } });
        expect(save).toBeEnabled();

        fireEvent.change(title, { target: { value: "Contract Intake" } });
        expect(save).toBeDisabled();
    });

    it("shows an existing workflow's organisation and its Public setting", async () => {
        const user = userEvent.setup({ delay: null });
        const onUpdated = vi.fn();
        render(
            <NewWorkflowModal
                open
                editWorkflow={{
                    ...workflow,
                    org_id: "org-1",
                    organization_name: "Elite Law LLP",
                    visibility: "private",
                }}
                onClose={vi.fn()}
                onCreated={vi.fn()}
                onUpdated={onUpdated}
            />,
        );

        // Where it lives is fixed: work is not moved between organisations.
        expect(
            document.querySelector('[data-slot="workflow-workspace"]'),
        ).toHaveTextContent("Elite Law LLP");
        const publicToggle = screen.getByRole("button", { name: "Público" });
        expect(publicToggle).toHaveAttribute("aria-pressed", "false");

        await user.click(publicToggle);
        expect(
            screen.getByText(
                "Todas las personas de Elite Law LLP pueden abrir y editar este flujo de trabajo.",
            ),
        ).toBeInTheDocument();
        await user.click(screen.getByRole("button", { name: "Guardar" }));

        await waitFor(() =>
            expect(updateWorkflow).toHaveBeenCalledWith(
                "workflow-1",
                expect.objectContaining({ visibility: "organization" }),
            ),
        );
    });

    it("does not send the Public setting when it was not changed", async () => {
        // Who can open a workflow is its owner's decision. An editor saving
        // a new title must not be refused for a setting they did not touch.
        const user = userEvent.setup({ delay: null });
        render(
            <NewWorkflowModal
                open
                editWorkflow={{
                    ...workflow,
                    org_id: "org-1",
                    organization_name: "Elite Law LLP",
                    visibility: "organization",
                    is_owner: false,
                }}
                onClose={vi.fn()}
                onCreated={vi.fn()}
                onUpdated={vi.fn()}
            />,
        );

        expect(screen.getByRole("button", { name: "Público" })).toBeDisabled();
        const title = screen.getByLabelText("Título");
        await user.clear(title);
        await user.type(title, "Renamed");
        await user.click(screen.getByRole("button", { name: "Guardar" }));

        await waitFor(() => expect(updateWorkflow).toHaveBeenCalled());
        expect(
            vi.mocked(updateWorkflow).mock.calls[0][1],
        ).not.toHaveProperty("visibility");
    });

    it("offers no Public toggle for a personal workflow", () => {
        render(<NewWorkflowModal open onClose={vi.fn()} onCreated={vi.fn()} />);
        expect(
            screen.queryByRole("group", { name: "Acceso de la organización" }),
        ).not.toBeInTheDocument();
    });

    it("creates an assistant workflow only after the Assets screen", async () => {
        const user = userEvent.setup({ delay: null });
        const onCreated = vi.fn();
        render(
            <NewWorkflowModal open onClose={vi.fn()} onCreated={onCreated} />,
        );

        await user.type(screen.getByLabelText("Título"), "New workflow");
        await user.click(screen.getByRole("button", { name: "Siguiente" }));

        expect(screen.getByRole("dialog", { name: "Acceso" })).toBeVisible();
        expect(screen.getByText("Compartir el acceso")).toBeInTheDocument();
        expect(createWorkflow).not.toHaveBeenCalled();
        expect(onCreated).not.toHaveBeenCalled();

        const skip = screen.getByRole("button", { name: "Omitir" });
        const next = screen.getByRole("button", { name: "Siguiente" });
        expect(skip.parentElement).toBe(next.parentElement);
        expect(skip).toHaveClass("text-gray-500");
        expect(screen.getByRole("button", { name: "Atrás" })).toHaveClass(
            "bg-blue-600/90",
        );

        await user.click(next);
        expect(
            screen.getByRole("dialog", { name: "Agregar archivos" }),
        ).toBeVisible();
        expect(createWorkflow).not.toHaveBeenCalled();
        expect(onCreated).not.toHaveBeenCalled();

        await user.click(
            screen.getByRole("button", { name: "Crear flujo de trabajo" }),
        );
        await waitFor(() => expect(createWorkflow).toHaveBeenCalledTimes(1));
        expect(onCreated).toHaveBeenCalledWith({
            ...workflow,
            access_scope: "private",
            organization_name: null,
        });
    });

    it("moves a skipped assistant Access screen to Assets before creating", async () => {
        const user = userEvent.setup({ delay: null });
        const onCreated = vi.fn();
        render(
            <NewWorkflowModal open onClose={vi.fn()} onCreated={onCreated} />,
        );

        await user.type(screen.getByLabelText("Título"), "New workflow");
        await user.click(screen.getByRole("button", { name: "Siguiente" }));
        expect(createWorkflow).not.toHaveBeenCalled();

        await user.click(screen.getByRole("button", { name: "Omitir" }));
        expect(
            screen.getByRole("dialog", { name: "Agregar archivos" }),
        ).toBeVisible();
        expect(createWorkflow).not.toHaveBeenCalled();

        await user.click(
            screen.getByRole("button", { name: "Crear flujo de trabajo" }),
        );
        await waitFor(() => expect(createWorkflow).toHaveBeenCalledTimes(1));
        expect(shareWorkflow).not.toHaveBeenCalled();
        expect(onCreated).toHaveBeenCalledWith({
            ...workflow,
            access_scope: "private",
            organization_name: null,
        });
    });

    it("copies selected directory files before completing assistant creation", async () => {
        const user = userEvent.setup({ delay: null });
        const onCreated = vi.fn();
        render(
            <NewWorkflowModal open onClose={vi.fn()} onCreated={onCreated} />,
        );

        await user.type(screen.getByLabelText("Título"), "New workflow");
        await user.click(screen.getByRole("button", { name: "Siguiente" }));
        await user.click(screen.getByRole("button", { name: "Siguiente" }));
        await user.click(screen.getByRole("button", { name: "Select asset" }));
        expect(createWorkflow).not.toHaveBeenCalled();

        await user.click(
            screen.getByRole("button", { name: "Crear flujo de trabajo" }),
        );

        await waitFor(() =>
            expect(copyDocumentsToWorkflowAssets).toHaveBeenCalledWith(
                "workflow-1",
                ["document-1"],
            ),
        );
        expect(onCreated).toHaveBeenCalled();
        expect(
            vi.mocked(copyDocumentsToWorkflowAssets).mock
                .invocationCallOrder[0],
        ).toBeLessThan(onCreated.mock.invocationCallOrder[0]);
    });

    it("reports a failed asset copy against the workflow that exists", async () => {
        // The copy ran before the grants and outside any try of its own, so a
        // failure came back as "Failed to create workflow" — about a workflow
        // the server had already made — and the retry re-copied everything
        // that had worked.
        const user = userEvent.setup({ delay: null });
        const onCreated = vi.fn();
        vi.mocked(copyDocumentsToWorkflowAssets).mockRejectedValueOnce(
            new Error("copy failed"),
        );
        render(
            <NewWorkflowModal open onClose={vi.fn()} onCreated={onCreated} />,
        );

        await user.type(screen.getByLabelText("Título"), "New workflow");
        await user.click(screen.getByRole("button", { name: "Siguiente" }));
        await user.click(screen.getByRole("button", { name: "Siguiente" }));
        await user.click(screen.getByRole("button", { name: "Select asset" }));
        await user.click(
            screen.getByRole("button", { name: "Crear flujo de trabajo" }),
        );

        expect(
            await screen.findByText(
                "El flujo de trabajo se creó, pero no se pudo copiar 1 archivo. Presiona Crear flujo de trabajo de nuevo para reintentarlo.",
            ),
        ).toBeInTheDocument();
        expect(
            screen.queryByText("No se pudo crear el flujo de trabajo"),
        ).not.toBeInTheDocument();
        // Held open on the only screen that knows: the row never reached the
        // caller's list.
        expect(onCreated).not.toHaveBeenCalled();

        // The retry reuses the workflow and re-sends only the missing asset.
        await user.click(
            screen.getByRole("button", { name: "Crear flujo de trabajo" }),
        );
        await waitFor(() => expect(onCreated).toHaveBeenCalled());
        expect(createWorkflow).toHaveBeenCalledTimes(1);
        expect(copyDocumentsToWorkflowAssets).toHaveBeenCalledTimes(2);
    });

    it("copies assets only after the grants have been written", async () => {
        // Grants first: a refused grant stops the submit, and an asset copied
        // before it would have to be redone on the retry.
        const user = userEvent.setup({ delay: null });
        vi.mocked(shareWorkflow).mockRejectedValue(new Error("nope"));
        render(<NewWorkflowModal open onClose={vi.fn()} onCreated={vi.fn()} />);

        await user.type(screen.getByLabelText("Título"), "New workflow");
        await user.click(screen.getByRole("button", { name: "Siguiente" }));
        await user.click(screen.getByPlaceholderText("Agregar por correo..."));
        // paste, not per-key typing: one input event cannot be cut off
        // mid-word by a slow re-render on a loaded machine.
        await user.paste("counsel@firm.test");
        await user.click(screen.getByRole("button", { name: "Agregar" }));
        await user.click(screen.getByRole("button", { name: "Siguiente" }));
        await user.click(screen.getByRole("button", { name: "Select asset" }));
        await user.click(
            screen.getByRole("button", { name: "Crear flujo de trabajo" }),
        );

        expect(
            await screen.findByText(
                /El flujo de trabajo se creó, pero no se dio acceso a counsel@firm\.test/,
            ),
        ).toBeInTheDocument();
        expect(copyDocumentsToWorkflowAssets).not.toHaveBeenCalled();
        expect(
            screen.getByText(
                /El archivo seleccionado sigue pendiente y se copiará cuando lo intentes de nuevo\./,
            ),
        ).toBeInTheDocument();
    });

    it("finishes a tabular workflow on Access without showing Assets", async () => {
        const user = userEvent.setup({ delay: null });
        const onCreated = vi.fn();
        render(
            <NewWorkflowModal open onClose={vi.fn()} onCreated={onCreated} />,
        );

        await user.click(screen.getByRole("button", { name: "Tabular" }));
        await user.type(screen.getByLabelText("Título"), "Tabular workflow");
        await user.click(screen.getByRole("button", { name: "Siguiente" }));

        expect(screen.getByRole("dialog", { name: "Acceso" })).toBeVisible();
        expect(
            screen.getByRole("button", { name: "Crear flujo de trabajo" }),
        ).toBeVisible();
        expect(screen.queryByText("Select asset")).not.toBeInTheDocument();
        expect(createWorkflow).not.toHaveBeenCalled();

        await user.click(
            screen.getByRole("button", { name: "Crear flujo de trabajo" }),
        );
        await waitFor(() => expect(createWorkflow).toHaveBeenCalledTimes(1));
        expect(copyDocumentsToWorkflowAssets).not.toHaveBeenCalled();
        expect(onCreated).toHaveBeenCalled();
    });

    it("never creates a new workflow from a generic form submission", () => {
        const onCreated = vi.fn();
        render(
            <NewWorkflowModal open onClose={vi.fn()} onCreated={onCreated} />,
        );

        fireEvent.change(screen.getByLabelText("Título"), {
            target: { value: "New workflow" },
        });
        const form = document.getElementById("workflow-modal-form");
        expect(form).not.toBeNull();

        fireEvent.submit(form!);
        expect(screen.getByRole("dialog", { name: "Acceso" })).toBeVisible();
        fireEvent.submit(form!);

        expect(createWorkflow).not.toHaveBeenCalled();
        expect(onCreated).not.toHaveBeenCalled();
    });

    it("puts the Public setting last on the details and names the access screen", async () => {
        const user = userEvent.setup({ delay: null });
        activeWorkspace.id = "org-1";
        render(<NewWorkflowModal open onClose={vi.fn()} onCreated={vi.fn()} />);

        // No choosing an organisation: it is the workspace being worked in.
        expect(
            screen.queryByLabelText("Share across Organisation"),
        ).not.toBeInTheDocument();
        const jurisdiction = screen.getByLabelText("Jurisdicción");
        const publicToggle = screen.getByRole("button", { name: "Público" });
        expect(publicToggle).toHaveAttribute("aria-pressed", "false");
        expect(
            jurisdiction.compareDocumentPosition(publicToggle) &
                Node.DOCUMENT_POSITION_FOLLOWING,
        ).toBeTruthy();

        // Private: the access screen is for naming individuals.
        await user.type(screen.getByLabelText("Título"), "Firm workflow");
        await user.click(screen.getByRole("button", { name: "Siguiente" }));
        expect(
            screen.getByRole("dialog", { name: "Personas" }),
        ).toBeVisible();
        expect(
            await screen.findByRole("searchbox", { name: "Personas" }),
        ).toBeInTheDocument();
        expect(
            screen.queryByRole("button", { name: "Personas bloqueadas" }),
        ).not.toBeInTheDocument();

        // Public: everybody is in; what is left is more owners and the
        // deny list.
        await user.click(screen.getByRole("button", { name: "Atrás" }));
        await user.click(screen.getByRole("button", { name: "Público" }));
        await user.click(screen.getByRole("button", { name: "Siguiente" }));
        expect(
            screen.queryByRole("searchbox", { name: "Personas" }),
        ).not.toBeInTheDocument();
        expect(
            await screen.findByRole("searchbox", { name: "Propietarios del flujo de trabajo" }),
        ).toBeInTheDocument();
        const denyToggle = await screen.findByRole("button", {
            name: "Personas bloqueadas",
        });
        expect(denyToggle).toHaveAttribute("aria-expanded", "false");
        await user.click(denyToggle);
        expect(
            screen.getByText(
                "Impide que ciertos miembros de Elite Law LLP entren a este flujo de trabajo, aunque el resto sí puede.",
            ),
        ).toBeInTheDocument();
    });

    it("creates an organisation's workflow with the chosen Public setting", async () => {
        const user = userEvent.setup({ delay: null });
        activeWorkspace.id = "org-1";
        render(<NewWorkflowModal open onClose={vi.fn()} onCreated={vi.fn()} />);

        await user.click(screen.getByRole("button", { name: "Tabular" }));
        await user.type(screen.getByLabelText("Título"), "Firm workflow");
        await user.click(screen.getByRole("button", { name: "Público" }));
        while (!screen.queryByRole("button", { name: /^Crear/ })) {
            await user.click(screen.getByRole("button", { name: "Siguiente" }));
        }
        await user.click(screen.getByRole("button", { name: /^Crear/ }));

        await waitFor(() =>
            expect(createWorkflow).toHaveBeenCalledWith(
                expect.objectContaining({
                    org_id: "org-1",
                    visibility: "organization",
                }),
            ),
        );
    });

    async function reachCreateWithOneRecipient(
        user: ReturnType<typeof userEvent.setup>,
    ) {
        await user.click(screen.getByRole("button", { name: "Tabular" }));
        await user.type(screen.getByLabelText("Título"), "Tabular workflow");
        await user.click(screen.getByRole("button", { name: "Siguiente" }));

        await user.click(screen.getByPlaceholderText("Agregar por correo..."));
        // paste, not per-key typing: one input event cannot be cut off
        // mid-word by a slow re-render on a loaded machine.
        await user.paste("counsel@firm.test");
        await user.click(screen.getByRole("button", { name: "Agregar" }));
    }

    it("reports a refused grant against the workflow that was created", async () => {
        const user = userEvent.setup({ delay: null });
        const onCreated = vi.fn();
        const onClose = vi.fn();
        vi.mocked(shareWorkflow).mockRejectedValueOnce(
            new MikeApiError({
                message: "Only owners can share this workflow.",
                status: 403,
            }),
        );
        render(
            <NewWorkflowModal
                open
                onClose={onClose}
                onCreated={onCreated}
            />,
        );

        await reachCreateWithOneRecipient(user);
        await user.click(
            screen.getByRole("button", { name: "Crear flujo de trabajo" }),
        );

        expect(
            await screen.findByText(
                "El flujo de trabajo se creó, pero no se dio acceso a counsel@firm.test: Only owners can share this workflow.",
            ),
        ).toBeVisible();
        expect(createWorkflow).toHaveBeenCalledTimes(1);
        expect(onCreated).not.toHaveBeenCalled();
        expect(onClose).not.toHaveBeenCalled();

        // Pressing Create again must retry only the grant, against the
        // workflow that already exists.
        await user.click(
            screen.getByRole("button", { name: "Crear flujo de trabajo" }),
        );
        await waitFor(() => expect(onCreated).toHaveBeenCalledTimes(1));
        expect(createWorkflow).toHaveBeenCalledTimes(1);
        expect(shareWorkflow).toHaveBeenCalledTimes(2);
    });

    it("tells the caller to refetch when a created workflow is dismissed unshared", async () => {
        const user = userEvent.setup({ delay: null });
        const onClose = vi.fn();
        vi.mocked(shareWorkflow).mockRejectedValue(
            new MikeApiError({
                message: "Only owners can share this workflow.",
                status: 403,
            }),
        );
        render(
            <NewWorkflowModal open onClose={onClose} onCreated={vi.fn()} />,
        );

        await reachCreateWithOneRecipient(user);
        await user.click(
            screen.getByRole("button", { name: "Crear flujo de trabajo" }),
        );
        await screen.findByText(/El flujo de trabajo se creó, pero no se dio acceso/);

        await user.click(screen.getByRole("button", { name: "Cerrar" }));
        expect(onClose).toHaveBeenCalledWith(true);
    });

    it("does not ask for a refetch when nothing was created", async () => {
        const user = userEvent.setup({ delay: null });
        const onClose = vi.fn();
        render(
            <NewWorkflowModal open onClose={onClose} onCreated={vi.fn()} />,
        );

        await user.click(screen.getByRole("button", { name: "Cerrar" }));
        expect(onClose).toHaveBeenCalledWith(false);
    });

    it("refuses to dismiss while a create is in flight", async () => {
        const user = userEvent.setup({ delay: null });
        const onClose = vi.fn();
        vi.mocked(createWorkflow).mockReturnValue(new Promise(() => {}));
        render(
            <NewWorkflowModal open onClose={onClose} onCreated={vi.fn()} />,
        );

        await reachCreateWithOneRecipient(user);
        await user.click(
            screen.getByRole("button", { name: "Crear flujo de trabajo" }),
        );
        await screen.findByRole("button", { name: "Creando…" });

        await user.keyboard("{Escape}");
        await user.click(screen.getByRole("button", { name: "Cerrar" }));
        expect(onClose).not.toHaveBeenCalled();
    });
});
