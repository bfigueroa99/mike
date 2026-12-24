import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
    deleteAllChats,
    deleteAllMemories,
    downloadUserExport,
    getUserExportStatus,
    startUserExport,
} from "@/app/lib/mikeApi";
import PrivacyDataPage from "./page";
import { ToastViewportUI, clearToasts } from "@mike/ui";

// The export buttons drive the async job flow: schedule → poll → download.
// These tests pin that wiring (start called with the right type, download
// only after the poll reports done) — the job itself is backend-tested.

vi.mock("@/app/lib/mikeApi", () => ({
    deleteAllChats: vi.fn(),
    deleteAllMemories: vi.fn(),
    deleteAllProjects: vi.fn(),
    deleteAllTabularReviews: vi.fn(),
    startUserExport: vi.fn(),
    getUserExportStatus: vi.fn(),
    downloadUserExport: vi.fn(),
    isMfaRequiredError: () => false,
}));

vi.mock("@/app/contexts/ChatHistoryContext", () => ({
    useChatHistoryContext: () => ({
        loadChats: vi.fn(),
        setCurrentChatId: vi.fn(),
    }),
}));

// The active workspace, which every "Delete all" is limited to. Null is the
// default outside a provider, where the page deletes in Personal.
const workspaceState = vi.hoisted(() => ({
    workspaceId: null as string | null,
    activeOrganization: null as {
        id: string;
        name: string;
        role?: string;
        allow_member_exports?: boolean;
        allow_member_deletes?: boolean;
    } | null,
    organizations: [] as { id: string; name: string }[] | null,
}));

vi.mock("@/app/contexts/WorkspaceContext", async (importOriginal) => ({
    ...(await importOriginal<
        typeof import("@/app/contexts/WorkspaceContext")
    >()),
    useWorkspace: () => workspaceState,
}));

vi.mock("@/app/components/popups/MfaVerificationPopup", () => ({
    MfaVerificationPopup: () => null,
    needsMfaVerification: async () => false,
}));

const mockedStart = vi.mocked(startUserExport);
const mockedStatus = vi.mocked(getUserExportStatus);
const mockedDownload = vi.mocked(downloadUserExport);
const mockedDeleteMemories = vi.mocked(deleteAllMemories);
const mockedDeleteChats = vi.mocked(deleteAllChats);

beforeEach(() => {
    vi.clearAllMocks();
    workspaceState.workspaceId = null;
    workspaceState.activeOrganization = null;
    workspaceState.organizations = [];
    // The page shortens its poll interval to 10ms under NODE_ENV=test, so
    // these tests run on real timers (fake timers fight userEvent).
});

afterEach(() => {
    vi.restoreAllMocks();
});

describe("privacy-data async exports", () => {
    it("schedules the job, polls to done, then downloads the artifact", async () => {
        mockedStart.mockResolvedValue({ export_id: "job-9" });
        mockedStatus
            .mockResolvedValueOnce({ status: "pending" })
            .mockResolvedValueOnce({
                status: "done",
                filename: "mike-account-export-u1.json",
            });
        mockedDownload.mockResolvedValue({
            blob: new Blob(["{}"], { type: "application/json" }),
            filename: "mike-account-export-u1.json",
        });
        // jsdom has no createObjectURL.
        globalThis.URL.createObjectURL = vi.fn(() => "blob:mock");
        globalThis.URL.revokeObjectURL = vi.fn();

        render(<PrivacyDataPage />);
        // All three export buttons are labeled "Export"; render order is
        // chats, tabular reviews, account (see the page's Export data section).
        const exportButtons = screen.getAllByRole("button", {
            name: "Exportar",
        });
        await userEvent.click(exportButtons[2]);

        await waitFor(() =>
            expect(mockedDownload).toHaveBeenCalledWith("job-9"),
        );
        expect(mockedStart).toHaveBeenCalledWith("account", {
            workspace: "personal",
        });
        expect(mockedStatus).toHaveBeenCalledTimes(2);
    });

    it("surfaces a failed build in a toast instead of downloading anything", async () => {
        const alertSpy = vi
            .spyOn(window, "alert")
            .mockImplementation(() => {});
        vi.spyOn(console, "error").mockImplementation(() => {});
        clearToasts();
        mockedStart.mockResolvedValue({ export_id: "job-9" });
        mockedStatus.mockResolvedValue({ status: "failed" });

        render(
            <>
                <PrivacyDataPage />
                <ToastViewportUI />
            </>,
        );
        const exportButtons = screen.getAllByRole("button", {
            name: "Exportar",
        });
        await userEvent.click(exportButtons[0]);

        const toast = await screen.findByRole("alert");
        expect(toast).toHaveTextContent("No fue posible exportar tus chats");
        expect(toast).toHaveTextContent(
            "Mike no pudo preparar la exportación. Inténtalo de nuevo y, si sigue pasando, contacta a soporte.",
        );
        expect(
            screen.getByRole("button", { name: "Reintentar" }),
        ).toBeInTheDocument();
        expect(alertSpy).not.toHaveBeenCalled();
        expect(mockedStart).toHaveBeenCalledWith("chats", {
            workspace: "personal",
        });
        expect(mockedDownload).not.toHaveBeenCalled();
        clearToasts();
    });

    it("exports app and project memory as a ZIP archive", async () => {
        mockedStart.mockResolvedValue({ export_id: "job-memory" });
        mockedStatus.mockResolvedValue({
            status: "done",
            filename: "mike-memory-export.zip",
        });
        mockedDownload.mockResolvedValue({
            blob: new Blob(["zip"], { type: "application/zip" }),
            filename: "mike-memory-export.zip",
        });
        globalThis.URL.createObjectURL = vi.fn(() => "blob:memory");
        globalThis.URL.revokeObjectURL = vi.fn();

        render(<PrivacyDataPage />);
        await userEvent.click(
            screen.getByRole("button", { name: "Exportar memoria" }),
        );

        await waitFor(() =>
            expect(mockedDownload).toHaveBeenCalledWith("job-memory"),
        );
        expect(mockedStart).toHaveBeenCalledWith("memory-zip", {
            workspace: "personal",
        });
    });

    it("confirms and deletes app and private-project memory", async () => {
        mockedDeleteMemories.mockResolvedValue();

        render(<PrivacyDataPage />);
        await userEvent.click(
            screen.getByRole("button", { name: "Eliminar toda la memoria" }),
        );

        // With only Personal there is no other workspace to tell it from.
        expect(screen.getByText("¿Eliminar toda la memoria?")).toBeVisible();
        expect(screen.queryByText(/Personal/)).toBeNull();
        expect(
            screen.getAllByText(/proyectos privados que creaste/),
        ).toHaveLength(2);
        const confirmButtons = screen.getAllByRole("button", {
            name: "Eliminar",
        });
        await userEvent.click(confirmButtons.at(-1)!);

        await waitFor(() =>
            expect(mockedDeleteMemories).toHaveBeenCalledWith("personal"),
        );
    });

    it("names Personal in a deletion's confirmation to someone who also belongs to an organization", async () => {
        workspaceState.organizations = [{ id: "org-1", name: "Acme LLP" }];
        mockedDeleteMemories.mockResolvedValue();

        render(<PrivacyDataPage />);
        // Settings lists the page under Workspace, so the page itself does
        // not say that it covers this workspace only.
        expect(screen.queryByText(/Personal/)).toBeNull();
        await userEvent.click(
            screen.getByRole("button", { name: "Eliminar toda la memoria" }),
        );
        expect(screen.getByText("¿Eliminar toda la memoria de Personal?")).toBeVisible();
        expect(
            screen.getByText(/tu memoria de Personal y las memorias/),
        ).toBeVisible();
    });

    it("deletes in the active organization only, and names it when confirming", async () => {
        workspaceState.workspaceId = "org-1";
        workspaceState.activeOrganization = {
            id: "org-1",
            name: "Acme LLP",
            role: "member",
            allow_member_deletes: true,
        };
        workspaceState.organizations = [workspaceState.activeOrganization];
        mockedDeleteChats.mockResolvedValue();

        render(<PrivacyDataPage />);
        expect(screen.queryByText(/Acme LLP/)).toBeNull();
        // The rows describe what is deleted here, not Personal's private projects.
        expect(
            screen.getByText("Elimina para siempre tu memoria."),
        ).toBeVisible();
        expect(
            screen.queryByText(/proyectos privados que creaste/),
        ).not.toBeInTheDocument();

        await userEvent.click(
            screen.getAllByRole("button", { name: "Eliminar" })[0],
        );
        expect(screen.getByText("¿Eliminar todos los chats de Acme LLP?")).toBeVisible();
        await userEvent.click(
            screen.getAllByRole("button", { name: "Eliminar" }).at(-1)!,
        );

        await waitFor(() =>
            expect(mockedDeleteChats).toHaveBeenCalledWith("org-1"),
        );
    });

    it.each([
        [2, "org-1", "¿Eliminar todos los proyectos de Acme LLP?", /que creaste en Acme LLP.*Tus colegas también los perderán\. Esta acción no se puede deshacer\.$/],
        [1, "org-1", "¿Eliminar todas las revisiones tabulares de Acme LLP?", /todas las revisiones tabulares.*Esta acción no se puede deshacer\.$/],
        [2, "personal", "¿Eliminar todos los proyectos de Personal?", /de los que eres propietario en Personal/],
    ])("says what deletion %i reaches in %s", async (row, workspaceId, title, consequence) => {
        const organization = {
            id: "org-1",
            name: "Acme LLP",
            role: "member",
            allow_member_deletes: true,
        };
        workspaceState.workspaceId = workspaceId;
        workspaceState.activeOrganization =
            workspaceId === "personal" ? null : organization;
        workspaceState.organizations = [organization];

        render(<PrivacyDataPage />);
        await userEvent.click(
            screen.getAllByRole("button", { name: /^Eliminar/ })[row],
        );
        expect(screen.getByText(title)).toBeVisible();
        expect(screen.getByText(consequence)).toBeVisible();
    });

    it("re-asks for confirmation when Retry follows a failed deletion", async () => {
        clearToasts();
        vi.spyOn(console, "error").mockImplementation(() => {});
        mockedDeleteMemories.mockRejectedValue(
            Object.assign(new Error("boom"), { status: 500 }),
        );

        render(
            <>
                <PrivacyDataPage />
                <ToastViewportUI />
            </>,
        );
        await userEvent.click(
            screen.getByRole("button", { name: "Eliminar toda la memoria" }),
        );
        await userEvent.click(
            screen.getAllByRole("button", { name: "Eliminar" }).at(-1)!,
        );
        await waitFor(() => expect(mockedDeleteMemories).toHaveBeenCalledOnce());

        await userEvent.click(
            await screen.findByRole("button", { name: "Reintentar" }),
        );

        // Nothing is erased straight from the toast; the dialog comes back.
        expect(mockedDeleteMemories).toHaveBeenCalledOnce();
        expect(await screen.findByText("¿Eliminar toda la memoria?")).toBeVisible();
        clearToasts();
    });

    it("exports the active organization's data when its owners allow members to", async () => {
        workspaceState.workspaceId = "org-1";
        workspaceState.activeOrganization = {
            id: "org-1",
            name: "Acme LLP",
            role: "admin",
            allow_member_exports: true,
            allow_member_deletes: false,
        };
        workspaceState.organizations = [workspaceState.activeOrganization];
        mockedStart.mockRejectedValue(new Error("stop after scheduling"));
        vi.spyOn(console, "error").mockImplementation(() => {});

        render(<PrivacyDataPage />);
        expect(screen.getByText("Exportar datos")).toBeVisible();
        expect(screen.queryByText(/Acme LLP/)).toBeNull();
        // Bulk deletion is not this member's to do here.
        expect(screen.queryByText("Eliminar datos")).toBeNull();

        await userEvent.click(
            screen.getAllByRole("button", { name: "Exportar" })[0],
        );
        await waitFor(() =>
            expect(mockedStart).toHaveBeenCalledWith("chats", {
                workspace: "org-1",
            }),
        );
    });

    it("explains, rather than offering nothing, when the owners allow neither", async () => {
        workspaceState.workspaceId = "org-1";
        workspaceState.activeOrganization = {
            id: "org-1",
            name: "Acme LLP",
            role: "member",
        };
        workspaceState.organizations = [workspaceState.activeOrganization];

        render(<PrivacyDataPage />);

        expect(screen.getByText("Lo administra tu organización")).toBeVisible();
        expect(screen.queryByRole("button", { name: "Exportar" })).toBeNull();
        expect(screen.queryByRole("button", { name: "Eliminar" })).toBeNull();
    });

    it("offers an organization's owners everything", async () => {
        workspaceState.workspaceId = "org-1";
        workspaceState.activeOrganization = {
            id: "org-1",
            name: "Acme LLP",
            role: "owner",
        };
        workspaceState.organizations = [workspaceState.activeOrganization];

        render(<PrivacyDataPage />);

        expect(screen.getByText("Exportar datos")).toBeVisible();
        expect(screen.getByText("Eliminar datos")).toBeVisible();
    });
});
