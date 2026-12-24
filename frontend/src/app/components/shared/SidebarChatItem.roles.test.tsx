import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { SidebarChatItem } from "./SidebarChatItem";
import type { Chat } from "@/app/components/shared/types";

// Chat management is owner-only; direct recipients may leave.

const renameChat = vi.fn();
const deleteChat = vi.fn();
const leaveChat = vi.fn();
const push = vi.fn();
const replace = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push, replace }) }));

vi.mock("@/app/contexts/ChatHistoryContext", () => ({
    useChatHistoryContext: () => ({ renameChat, deleteChat, leaveChat }),
}));
vi.mock("@/app/components/assistant/ChatAccessModal", () => ({
    ChatAccessModal: ({ open }: { open: boolean }) =>
        open ? <div>Chat access modal</div> : null,
}));

function chat(overrides: Partial<Chat>): Chat {
    return {
        id: "chat-1",
        project_id: null,
        title: "Quarterly filing",
        user_id: "someone-else",
        created_at: new Date().toISOString(),
        ...overrides,
    } as Chat;
}

function openMenu(title = "Quarterly filing") {
    // Radix opens on pointerdown, not click.
    const trigger = screen.getByRole("button", {
        name: `Acciones de ${title}`,
    });
    fireEvent.pointerDown(
        trigger,
        new MouseEvent("pointerdown", { bubbles: true, cancelable: true }),
    );
    fireEvent.click(trigger);
}

beforeEach(() => {
    vi.clearAllMocks();
    deleteChat.mockResolvedValue(undefined);
    leaveChat.mockResolvedValue(undefined);
});

describe("SidebarChatItem role gates", () => {
    it("marks its row for browser tests, holding the title and, last, the actions trigger", () => {
        const { container } = render(
            <SidebarChatItem chat={chat({ is_owner: true })} isActive onSelect={vi.fn()} />,
        );
        // e2e/chat-management.spec.ts finds the row by this, hovers it, and
        // opens its menu from its last button.
        const row = container.querySelector('[data-slot="sidebar-chat-row"]')!;
        expect(row).toContainElement(
            screen.getByRole("button", { name: "Quarterly filing" }),
        );
        const buttons = row.querySelectorAll("button");
        expect(buttons[buttons.length - 1]).toHaveAccessibleName(
            "Acciones de Quarterly filing",
        );
    });

    it("opens chat access from an owner's Share action", async () => {
        render(
            <SidebarChatItem
                chat={chat({ is_owner: true })}
                isActive
                onSelect={vi.fn()}
            />,
        );
        openMenu();
        fireEvent.click(await screen.findByText("Compartir"));

        expect(await screen.findByText("Chat access modal")).toBeInTheDocument();
    });

    it.each(["viewer", "editor"] as const)("hides owner actions and lets a shared %s leave", async (role) => {
        render(<SidebarChatItem chat={chat({ is_owner: false, access_role: role, can_leave: true })} isActive onSelect={vi.fn()} />);
        openMenu();
        expect(await screen.findByRole("menuitem", { name: "Salir" })).toBeVisible();
        for (const name of ["Compartir", "Cambiar nombre", "Eliminar"]) {
            expect(screen.queryByRole("menuitem", { name })).toBeNull();
        }
        fireEvent.click(screen.getByRole("menuitem", { name: "Salir" }));
        expect(leaveChat).not.toHaveBeenCalled();
        fireEvent.click(screen.getByRole("button", { name: "Salir" }));
        await waitFor(() => expect(leaveChat).toHaveBeenCalledWith("chat-1"));
        await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
        expect(deleteChat).not.toHaveBeenCalled();
    });

    it.each([
        { project_id: "project-1", can_leave: true },
        { project_id: null, can_leave: false },
    ])("does not offer Leave for project or audited access: %j", (access) => {
        render(<SidebarChatItem chat={chat({ ...access, access_role: "viewer" })} isActive onSelect={vi.fn()} />);
        expect(screen.queryByRole("button", { name: "Acciones de Quarterly filing" })).toBeNull();
    });

    it("shows a failed leave without deleting or navigating", async () => {
        leaveChat.mockRejectedValue(new Error("internal database details"));
        render(<SidebarChatItem chat={chat({ can_leave: true, access_role: "viewer" })} isActive onSelect={vi.fn()} />);
        openMenu();
        fireEvent.click(await screen.findByRole("menuitem", { name: "Salir" }));
        fireEvent.click(screen.getByRole("button", { name: "Salir" }));
        expect(await screen.findByText("No se pudo salir del chat. Inténtalo de nuevo.")).toBeVisible();
        expect(screen.queryByText("internal database details")).toBeNull();
        expect(deleteChat).not.toHaveBeenCalled();
        expect(push).not.toHaveBeenCalled();
    });

    it("lets the creator delete — is_owner alone derives admin", async () => {
        render(
            <SidebarChatItem
                chat={chat({ is_owner: true })}
                isActive
                onSelect={vi.fn()}
            />,
        );
        openMenu();
        fireEvent.click(await screen.findByText("Eliminar"));

        expect(deleteChat).toHaveBeenCalledWith("chat-1");
    });

    it("lets a project admin delete a colleague's chat", async () => {
        // The exact shape the overview RPC serves an org/project admin for a
        // thread they did not start: is_owner false, access_role "owner".
        // Before the RPC served access_role, this row fell back to "editor"
        // and the admin was refused a delete the server accepts — the
        // headline widening, unreachable from the sidebar.
        render(
            <SidebarChatItem
                chat={chat({ is_owner: false, access_role: "owner" })}
                isActive
                onSelect={vi.fn()}
            />,
        );
        openMenu();
        fireEvent.click(await screen.findByText("Eliminar"));

        expect(deleteChat).toHaveBeenCalledWith("chat-1");
    });

    it("hides management and Leave when role metadata is missing", () => {
        render(<SidebarChatItem chat={chat({})} isActive onSelect={vi.fn()} />);
        expect(screen.queryByRole("button", { name: "Acciones de Quarterly filing" })).toBeNull();
    });

    it("surfaces a failed rename instead of a silent revert", async () => {
        // The context reloads the list on failure, snapping the title back.
        // Without a popup the user just watches their edit undo itself —
        // the rename twin of the surfaced delete failure below.
        renameChat.mockRejectedValue(new Error("boom"));
        render(
            <SidebarChatItem
                chat={chat({ is_owner: true })}
                isActive
                onSelect={vi.fn()}
            />,
        );
        openMenu();
        fireEvent.click(await screen.findByText("Cambiar nombre"));
        const input = await screen.findByLabelText("Título del chat");
        fireEvent.change(input, { target: { value: "New title" } });
        fireEvent.click(screen.getByRole("button", { name: "Guardar" }));

        expect(
            await screen.findByText(/No se pudo cambiar el nombre del chat/i),
        ).toBeInTheDocument();
        // The modal stays open with the typed title so it can be retried.
        expect(screen.getByLabelText("Título del chat")).toHaveValue("New title");
        await waitFor(() =>
            expect(screen.getByRole("button", { name: "Guardar" })).toBeEnabled(),
        );
    });

    it("renames through the rename modal", async () => {
        renameChat.mockResolvedValue(undefined);
        render(
            <SidebarChatItem
                chat={chat({ is_owner: true })}
                isActive
                onSelect={vi.fn()}
            />,
        );
        openMenu();
        fireEvent.click(await screen.findByText("Cambiar nombre"));
        const input = await screen.findByLabelText("Título del chat");
        expect(input).toHaveValue("Quarterly filing");
        fireEvent.change(input, { target: { value: "  New title  " } });
        fireEvent.click(screen.getByRole("button", { name: "Guardar" }));

        expect(renameChat).toHaveBeenCalledWith("chat-1", "New title");
        await waitFor(() =>
            expect(screen.queryByLabelText("Título del chat")).not.toBeInTheDocument(),
        );
    });

    it("stores the untitled placeholder in English when it is saved unchanged", async () => {
        renameChat.mockResolvedValue(undefined);
        render(
            <SidebarChatItem
                chat={chat({ is_owner: true, title: null })}
                isActive
                onSelect={vi.fn()}
            />,
        );
        expect(screen.getByText("Chat sin título")).toBeInTheDocument();
        openMenu("Chat sin título");
        fireEvent.click(await screen.findByText("Cambiar nombre"));
        expect(await screen.findByLabelText("Título del chat")).toHaveValue("Chat sin título");
        fireEvent.click(screen.getByRole("button", { name: "Guardar" }));

        expect(renameChat).toHaveBeenCalledWith("chat-1", "Untitled chat");
    });

    it("shows a stored English placeholder title in Spanish", () => {
        render(
            <SidebarChatItem
                chat={chat({ is_owner: true, title: "Untitled chat" })}
                isActive
                onSelect={vi.fn()}
            />,
        );
        expect(screen.getByText("Chat sin título")).toBeInTheDocument();
        expect(screen.queryByText("Untitled chat")).not.toBeInTheDocument();
    });

    it("keeps the actions trigger revealed while its menu is open", async () => {
        // The trigger is zero-width until the row is hovered; collapsing it
        // under an open menu moves the menu's anchor.
        render(
            <SidebarChatItem
                chat={chat({ is_owner: true })}
                isActive={false}
                onSelect={vi.fn()}
            />,
        );
        const trigger = screen.getByRole("button", {
            name: "Acciones de Quarterly filing",
        });
        expect(trigger).toHaveClass("pointer-events-none");
        openMenu();
        await screen.findByText("Cambiar nombre");

        expect(trigger).toHaveClass("w-6", "opacity-100");
        expect(trigger).not.toHaveClass("pointer-events-none");
    });

    it("marks a colleague's chat as shared", async () => {
        // get_chats_overview now lists colleagues' organization-project chats
        // in the same sidebar list as the caller's own, with nothing in the
        // row telling them apart — so a rename or a delete could land on
        // somebody else's thread by mistake.
        render(
            <SidebarChatItem
                chat={chat({ is_owner: false, access_role: "editor" })}
                isActive
                onSelect={vi.fn()}
            />,
        );

        // Plain text, using the same muted treatment as project prefixes.
        const marker = screen.getByText("Compartido");
        expect(marker).toHaveClass("text-xs", "text-gray-400", "font-normal");
        // The marker renders in a sibling element, so it reached neither the
        // row's tooltip nor its accessible name: a screen-reader user heard
        // exactly what the thread's owner hears.
        expect(
            screen.getByRole("button", { name: "Quarterly filing (compartido)" }),
        ).toHaveAttribute("title", "Quarterly filing (compartido)");
    });

    it("does not mark the caller's own chat", () => {
        render(
            <SidebarChatItem
                chat={chat({ is_owner: true })}
                isActive
                onSelect={vi.fn()}
            />,
        );

        expect(screen.queryByText("Compartido")).not.toBeInTheDocument();
    });

    it("claims nothing about a row that carries no is_owner at all", () => {
        // A row with no ownership field has told us nothing; "Compartido" would
        // be a claim we cannot make, the same reason roleFrom fails closed.
        render(
            <SidebarChatItem chat={chat({})} isActive onSelect={vi.fn()} />,
        );

        expect(screen.queryByText("Compartido")).not.toBeInTheDocument();
    });

    it("surfaces a failed delete instead of swallowing it", async () => {
        deleteChat.mockRejectedValue(new Error("boom"));
        render(
            <SidebarChatItem
                chat={chat({ is_owner: true })}
                isActive
                onSelect={vi.fn()}
            />,
        );
        openMenu();
        fireEvent.click(await screen.findByText("Eliminar"));

        expect(
            await screen.findByText(/No se pudo eliminar el chat/i),
        ).toBeInTheDocument();
    });

    it("offers opening the chat beside the current one only where asked to", async () => {
        const onOpenInSideChat = vi.fn();
        const { unmount } = render(
            <SidebarChatItem
                chat={chat({ is_owner: true })}
                isActive={false}
                onSelect={vi.fn()}
            />,
        );
        openMenu();
        expect(screen.queryByText("Abrir en el chat lateral")).not.toBeInTheDocument();
        unmount();

        render(
            <SidebarChatItem
                chat={chat({ is_owner: true })}
                isActive={false}
                onSelect={vi.fn()}
                onOpenInSideChat={onOpenInSideChat}
            />,
        );
        openMenu();
        fireEvent.click(await screen.findByText("Abrir en el chat lateral"));

        expect(onOpenInSideChat).toHaveBeenCalled();
    });
});
