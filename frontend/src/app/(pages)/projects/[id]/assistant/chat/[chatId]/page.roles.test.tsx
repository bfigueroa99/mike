import { describe, expect, it, vi, beforeEach } from "vitest";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { Suspense, type ReactNode } from "react";
import { MikeApiError } from "@/app/lib/mikeApi";
import ProjectAssistantChatPage from "./page";

// What this file pins, for a chat that lives INSIDE a project:
//
//   1. Who is offered what. The server derives the caller's whole standing
//      here from the project role (ensureSharedRowAccess): delete needs
//      container.delete, rename needs access.manage and send needs content.edit. The page used to
//      add "…or I created this chat", which disagreed with the server in both
//      directions — an editor who started the thread was offered a Delete that
//      came back 403, a project owner who did not start it was refused one the
//      server accepts, and a demoted viewer kept a live composer on their own
//      old threads.
//   2. That a refused rename or delete is SAID. ChatHistoryContext rethrows;
//      the page awaited both with no catch, so the refusal became an unhandled
//      rejection and the user saw a header title that had changed, a sidebar
//      that snapped back, and no explanation.

const {
    deleteChat,
    getChat,
    getProject,
    renameChatInHistory,
    push,
} = vi.hoisted(() => ({
    deleteChat: vi.fn(),
    getChat: vi.fn(),
    getProject: vi.fn(),
    renameChatInHistory: vi.fn(),
    push: vi.fn(),
}));

// importOriginal so MikeApiError stays the real class — userFacingApiError
// decides whether to show the server's own message with an `instanceof` test.
vi.mock("@/app/lib/mikeApi", async (importOriginal) => ({
    ...(await importOriginal<typeof import("@/app/lib/mikeApi")>()),
    deleteChat: (...args: unknown[]) => deleteChat(...args),
    getChat: (...args: unknown[]) => getChat(...args),
    getProject: (...args: unknown[]) => getProject(...args),
    deleteDocument: vi.fn(),
    uploadProjectDocuments: vi.fn(),
    createProjectFolder: vi.fn(),
    renameProjectFolder: vi.fn(),
    deleteProjectFolder: vi.fn(),
    moveDocumentToFolder: vi.fn(),
    moveSubfolderToFolder: vi.fn(),
}));

vi.mock("next/navigation", () => ({
    useRouter: () => ({ push, replace: vi.fn() }),
    usePathname: () => window.location.pathname,
}));

vi.mock("@/app/contexts/AuthContext", () => ({
    useAuth: () => ({ user: { id: "creator", email: "creator@example.com" } }),
}));
vi.mock("@/app/contexts/UserProfileContext", () => ({
    useUserProfile: () => ({ profile: null }),
}));
vi.mock("@/app/contexts/SidebarContext", () => ({
    useSidebar: () => ({ setSidebarOpen: vi.fn() }),
}));
vi.mock("@/app/contexts/ChatHistoryContext", () => ({
    useChatHistoryContext: () => ({
        setSideChatId: () => {},
        setCurrentChatId: vi.fn(),
        newChatMessages: null,
        setNewChatMessages: vi.fn(),
        chats: [],
        saveChat: vi.fn(),
        renameChat: renameChatInHistory,
    }),
}));
vi.mock("@/app/hooks/useAssistantChat", () => ({
    useAssistantChat: () => ({
        messages: [],
        isResponseLoading: false,
        handleChat: vi.fn(),
        setMessages: vi.fn(),
        cancel: vi.fn(),
    }),
}));

// Heavy children reduced to the one fact each test needs.
vi.mock("@/app/components/assistant/ChatInput", () => ({
    ChatInput: ({ canSend }: { canSend?: boolean | null }) => (
        <div data-testid="can-send">{String(canSend)}</div>
    ),
}));
vi.mock("@/app/components/assistant/UserMessage", () => ({
    UserMessage: () => null,
}));
vi.mock("@/app/components/assistant/AssistantMessage", () => ({
    AssistantMessage: () => null,
}));
vi.mock("@/app/components/projects/ProjectExplorer", () => ({
    ProjectExplorer: ({
        onDeleteFolder,
    }: {
        onDeleteFolder?: (id: string) => void;
    }) => (
        <button type="button" onClick={() => onDeleteFolder?.("f1")}>
            delete f1
        </button>
    ),
}));
vi.mock("@/app/components/shared/views/PdfView", () => ({ PdfView: () => null }));
vi.mock("@/app/components/shared/views/SpreadsheetView", () => ({
    SpreadsheetView: () => null,
}));
vi.mock("@/app/components/shared/views/DocxView", () => ({
    DocxView: () => null,
}));
vi.mock("@mike/ui", async (importOriginal) => ({
    ...(await importOriginal<typeof import("@mike/ui")>()),
    MikeIcon: () => null,
}));

// PageHeader renders its custom actions; HeaderActionsMenu is flattened to
// plain buttons so the test can drive the page's handlers without Radix.
vi.mock("@/app/components/shared/PageHeader", () => ({
    PageHeader: ({
        actions,
    }: {
        actions?: ({ type?: string; render?: ReactNode } | null | false)[];
    }) => (
        <div>
            {(actions ?? []).map((action, index) =>
                action && action.type === "custom" ? (
                    <div key={index}>{action.render}</div>
                ) : null,
            )}
        </div>
    ),
}));
vi.mock("@/app/components/shared/HeaderActionsMenu", () => ({
    HeaderActionsMenu: ({
        items,
    }: {
        items: { label: string; onSelect: () => void; disabled?: boolean }[];
    }) => (
        <div>
            {items.map((item) => (
                <button
                    key={item.label}
                    type="button"
                    disabled={item.disabled}
                    onClick={item.onSelect}
                >
                    {item.label}
                </button>
            ))}
        </div>
    ),
}));

/** The project payload GET /projects/:id serves the caller. */
function project(access_role: "owner" | "editor" | "viewer") {
    return {
        id: "p1",
        name: "Matter",
        access_role,
        is_owner: access_role === "owner",
        documents: [],
        folders: [],
    };
}

/**
 * The chat detail. `user_id` is the CREATOR — deliberately the signed-in
 * user in most cases here, because the creator arm is exactly what these
 * tests prove is no longer consulted.
 */
function chatDetail(userId = "creator") {
    return {
        chat: {
            id: "c1",
            project_id: "p1",
            user_id: userId,
            title: "Quarterly filing",
            model: null,
            reasoning_level: null,
        },
        messages: [{ id: "m1", role: "user", content: "hi" }],
    };
}

// The page reads its route params with React's `use()`, which suspends until
// the promise settles — so it needs a boundary and a first await.
async function renderPage(path = "/projects/p1/assistant/chat/c1") {
    window.history.replaceState(null, "", path);
    await act(async () => {
        render(
            <Suspense fallback={null}>
                <ProjectAssistantChatPage
                    params={Promise.resolve({ id: "p1", chatId: "c1" })}
                />
            </Suspense>,
        );
    });
    await screen.findByText("Memoria");
}

beforeEach(() => {
    vi.clearAllMocks();
    deleteChat.mockResolvedValue(undefined);
    renameChatInHistory.mockResolvedValue(undefined);
    getChat.mockResolvedValue(chatDetail());
});

describe("project chat page — the project ladder, not the creator", () => {
    it("hides Rename, Delete and Leave for an editor, including their own chat", async () => {
        getProject.mockResolvedValue(project("editor"));
        await renderPage();
        await screen.findByTestId("can-send");
        for (const name of ["Cambiar nombre", "Eliminar", "Leave"]) expect(screen.queryByRole("button", { name })).toBeNull();
        expect(deleteChat).not.toHaveBeenCalled();
    });

    it("lets a project owner delete a colleague's chat", async () => {
        // The other direction: the sidebar already offers this delete and the
        // server accepts it, but the page refused it as "owner-only" because
        // the caller did not start the thread.
        getProject.mockResolvedValue(project("owner"));
        getChat.mockResolvedValue(chatDetail("someone-else"));
        await renderPage();

        fireEvent.click(screen.getByRole("button", { name: "Eliminar" }));

        await waitFor(() => expect(deleteChat).toHaveBeenCalledWith("c1"));
        expect(screen.queryByText("Acción solo para propietarios")).not.toBeInTheDocument();
    });

    it("hands a demoted viewer a read-only composer on their own chat", async () => {
        // Creating a thread does not outrank being demoted to viewer.
        getProject.mockResolvedValue(project("viewer"));
        await renderPage();

        await waitFor(() =>
            expect(screen.getByTestId("can-send")).toHaveTextContent("false"),
        );
    });

    it("hides Rename, Delete and Leave for a viewer", async () => {
        getProject.mockResolvedValue(project("viewer"));
        await renderPage();
        await screen.findByTestId("can-send");
        for (const name of ["Cambiar nombre", "Eliminar", "Leave"]) expect(screen.queryByRole("button", { name })).toBeNull();
        expect(renameChatInHistory).not.toHaveBeenCalled();
    });

    it("hides management actions while the project role is unknown", async () => {
        getProject.mockReturnValue(new Promise(() => {}));
        await renderPage();
        expect(screen.queryByRole("button", { name: "Cambiar nombre" })).toBeNull();
        expect(screen.queryByRole("button", { name: "Eliminar" })).toBeNull();
        expect(screen.queryByText("Acción solo para propietarios")).toBeNull();
    });

    it("re-enables them once the role arrives", async () => {
        getProject.mockResolvedValue(project("owner"));
        await renderPage();

        await waitFor(() =>
            expect(
                screen.getByRole("button", { name: "Cambiar nombre" }),
            ).toBeEnabled(),
        );
        expect(screen.getByRole("button", { name: "Eliminar" })).toBeEnabled();
    });

    it("says nothing about sending until the project role is known", async () => {
        // `false` here is an accusation — the composer reads "Viewing only".
        // A project owner opening their own chat cold was told that for the
        // length of the project fetch. main's answer is stronger than a
        // neutral placeholder: the composer is not rendered at all until the
        // project, chat and session have all resolved.
        getProject.mockReturnValue(new Promise(() => {}));
        await renderPage();

        expect(screen.queryByTestId("can-send")).not.toBeInTheDocument();
    });
});

describe("project chat page — refused mutations are surfaced", () => {
    it("tells the user when a delete is refused", async () => {
        getProject.mockResolvedValue(project("owner"));
        deleteChat.mockRejectedValue(
            new MikeApiError({
                message: "You do not have permission to delete this chat",
                status: 403,
            }),
        );
        await renderPage();

        fireEvent.click(screen.getByRole("button", { name: "Eliminar" }));

        expect(await screen.findByText("No se eliminó el chat")).toBeInTheDocument();
        // The server's own 4xx wording, not a generic fallback.
        expect(
            screen.getByText("You do not have permission to delete this chat"),
        ).toBeInTheDocument();
        expect(push).not.toHaveBeenCalled();
    });

    it("puts the header title back when a rename is refused, and says so", async () => {
        getProject.mockResolvedValue(project("owner"));
        renameChatInHistory.mockRejectedValue(
            new MikeApiError({
                message: "You do not have permission to rename this chat",
                status: 403,
            }),
        );
        await renderPage();

        // Rename is a two-step inline edit on this header: the menu item opens
        // the title field, and committing it is what calls the server.
        fireEvent.click(screen.getByRole("button", { name: "Cambiar nombre" }));
        const field = await screen.findByLabelText("Título del chat");
        fireEvent.change(field, { target: { value: "Renamed thread" } });
        fireEvent.keyDown(field, { key: "Enter" });

        expect(await screen.findByText("No se cambió el nombre del chat")).toBeInTheDocument();
        expect(
            screen.getByText("You do not have permission to rename this chat"),
        ).toBeInTheDocument();
    });

    it("shows a stored placeholder title in Spanish and leaves it as stored", async () => {
        getProject.mockResolvedValue(project("owner"));
        const detail = chatDetail();
        getChat.mockResolvedValue({
            ...detail,
            chat: { ...detail.chat, title: "New Chat" },
        });
        await renderPage();

        fireEvent.click(screen.getByRole("button", { name: "Cambiar nombre" }));
        const field = await screen.findByLabelText("Título del chat");
        expect(field).toHaveValue("Chat nuevo");
        fireEvent.keyDown(field, { key: "Enter" });

        await waitFor(() =>
            expect(screen.queryByLabelText("Título del chat")).toBeNull(),
        );
        expect(renameChatInHistory).not.toHaveBeenCalled();
    });

    it("saves the English placeholder when an untitled chat keeps the suggested name", async () => {
        getProject.mockResolvedValue(project("owner"));
        const detail = chatDetail();
        getChat.mockResolvedValue({
            ...detail,
            chat: { ...detail.chat, title: null },
        });
        await renderPage();

        fireEvent.click(screen.getByRole("button", { name: "Cambiar nombre" }));
        fireEvent.keyDown(await screen.findByLabelText("Título del chat"), {
            key: "Enter",
        });

        await waitFor(() =>
            expect(renameChatInHistory).toHaveBeenCalledWith("c1", "New Chat"),
        );
    });

    it("disables Delete while the chat is being deleted", async () => {
        getProject.mockResolvedValue(project("owner"));
        deleteChat.mockReturnValue(new Promise(() => {}));
        await renderPage();

        fireEvent.click(screen.getByRole("button", { name: "Eliminar" }));

        expect(
            await screen.findByRole("button", { name: "Eliminando..." }),
        ).toBeDisabled();
    });

    it("offers only Memory, and nothing to rename or delete, before a chat exists", async () => {
        getProject.mockResolvedValue(project("owner"));
        await renderPage("/projects/p1/assistant/chat");

        expect(screen.getByRole("button", { name: "Memoria" })).toBeEnabled();
        for (const name of ["Cambiar nombre", "Eliminar"])
            expect(screen.queryByRole("button", { name })).toBeNull();
    });

    it("names the only folder being deleted", async () => {
        getProject.mockResolvedValue({
            ...project("owner"),
            folders: [{ id: "f1", name: "Drafts", parent_folder_id: null }],
        });
        await renderPage();

        fireEvent.click(screen.getByRole("button", { name: "delete f1" }));

        expect(
            await screen.findByText(
                "Se eliminará para siempre la carpeta «Drafts».",
            ),
        ).toBeInTheDocument();
    });

    it("says what deleting a folder takes with it", async () => {
        const drafts = { id: "f1", name: "Drafts", parent_folder_id: null };
        getProject.mockResolvedValue({
            ...project("owner"),
            folders: [drafts, { id: "f2", name: "Old", parent_folder_id: "f1" }],
            documents: [
                { id: "d1", filename: "a.docx", folder_id: "f1" },
                { id: "d2", filename: "b.docx", folder_id: "f2" },
            ],
        });
        await renderPage();

        fireEvent.click(screen.getByRole("button", { name: "delete f1" }));

        const dialog = await screen.findByRole("dialog", {
            name: "¿Eliminar la carpeta?",
        });
        expect(dialog).toHaveTextContent(
            "Se eliminarán para siempre «Drafts» y las carpetas que contiene. Carpetas en total: 2.",
        );
        expect(dialog).toHaveTextContent(
            "También se eliminarán para siempre 2 documentos que están adentro.",
        );
    });

    it("falls back to generic wording for a non-4xx delete failure", async () => {
        getProject.mockResolvedValue(project("owner"));
        deleteChat.mockRejectedValue(new Error("network"));
        await renderPage();

        fireEvent.click(screen.getByRole("button", { name: "Eliminar" }));

        expect(
            await screen.findByText(
                "No se pudo eliminar el chat. Inténtalo de nuevo.",
            ),
        ).toBeInTheDocument();
    });
});
