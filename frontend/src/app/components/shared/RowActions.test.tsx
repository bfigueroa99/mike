import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Dropdown, DropdownContent, DropdownTrigger, ToastViewportUI, clearToasts } from "@mike/ui";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { RowActionMenuItems, RowActions } from "./RowActions";

describe("RowActions", () => {
    beforeEach(() => clearToasts());
    afterEach(() => clearToasts());

    it("still closes ordinary add actions without progress feedback", async () => {
        const user = userEvent.setup();
        const onAdd = vi.fn();
        render(<RowActions onAdd={onAdd} addLabel="Importar" />);
        await user.click(screen.getByRole("button", { name: "Abrir las acciones de la fila" }));
        await user.click(screen.getByRole("menuitem", { name: "Importar" }));
        expect(onAdd).toHaveBeenCalledOnce();
        expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    });

    it("offers and runs the view action from the row button menu", async () => {
        const user = userEvent.setup();
        const onView = vi.fn();
        render(<RowActions onView={onView} onDelete={vi.fn()} />);

        await user.click(
            screen.getByRole("button", { name: "Abrir las acciones de la fila" }),
        );
        await user.click(screen.getByRole("menuitem", { name: "Ver" }));

        expect(onView).toHaveBeenCalledOnce();
        expect(
            screen.queryByRole("menuitem", { name: "Ver" }),
        ).not.toBeInTheDocument();
    });

    it("supports a concise edit label", async () => {
        const user = userEvent.setup();
        render(<RowActions onEditDetails={vi.fn()} editDetailsLabel="Editar" />);

        await user.click(
            screen.getByRole("button", { name: "Abrir las acciones de la fila" }),
        );

        expect(screen.getByRole("menuitem", { name: "Editar" })).toBeVisible();
        expect(
            screen.queryByRole("menuitem", { name: "Editar detalles" }),
        ).not.toBeInTheDocument();
    });

    it("offers and runs a deselect-rows action", async () => {
        const user = userEvent.setup();
        const onDeselect = vi.fn();
        render(<RowActions onDeselect={onDeselect} />);

        await user.click(
            screen.getByRole("button", { name: "Abrir las acciones de la fila" }),
        );
        await user.click(screen.getByRole("menuitem", { name: "Quitar la selección" }));

        expect(onDeselect).toHaveBeenCalledOnce();
        expect(
            screen.queryByRole("menuitem", { name: "Quitar la selección" }),
        ).not.toBeInTheDocument();
    });
});

// The folder context menu offered "New subfolder" to every reader, and the
// handler behind it opened the name field with no gate of its own — so a
// viewer typed a folder name before the server's refusal arrived. It is shown
// disabled instead, the way Delete already was.
describe("RowActionMenuItems New subfolder", () => {
    // The items are dropdown items, so they render inside an open menu.
    function renderItems(props: Parameters<typeof RowActionMenuItems>[0]) {
        render(
            <Dropdown open>
                <DropdownTrigger>Menu</DropdownTrigger>
                <DropdownContent>
                    <RowActionMenuItems {...props} />
                </DropdownContent>
            </Dropdown>,
        );
    }

    it("is disabled and inert when the caller cannot organize folders", () => {
        const onNewSubfolder = vi.fn();
        renderItems({
            onClose: vi.fn(),
            onNewSubfolder,
            newSubfolderDisabled: true,
        });

        const item = screen.getByRole("menuitem", { name: "Nueva subcarpeta" });
        expect(item).toHaveAttribute("aria-disabled", "true");

        fireEvent.click(item);
        expect(onNewSubfolder).not.toHaveBeenCalled();
    });

    it("stays live for an editor", () => {
        const onNewSubfolder = vi.fn();
        const onClose = vi.fn();
        renderItems({ onClose, onNewSubfolder });

        const item = screen.getByRole("menuitem", { name: "Nueva subcarpeta" });
        expect(item).not.toHaveAttribute("aria-disabled");

        fireEvent.click(item);
        expect(onNewSubfolder).toHaveBeenCalledTimes(1);
        expect(onClose).toHaveBeenCalledTimes(1);
    });
});

describe("RowActions delete failures", () => {
    beforeEach(() => clearToasts());
    afterEach(() => clearToasts());

    it("reports a rejected delete even though the menu has closed", async () => {
        const user = userEvent.setup();
        const onDelete = vi.fn().mockRejectedValue(new Error("boom"));
        render(
            <>
                <RowActions onDelete={onDelete} />
                <ToastViewportUI />
            </>,
        );

        await user.click(
            screen.getByRole("button", { name: "Abrir las acciones de la fila" }),
        );
        await user.click(screen.getByRole("menuitem", { name: /^Eliminar/ }));

        const alert = await screen.findByRole("alert");
        expect(alert).toHaveTextContent("No fue posible eliminar este elemento");
        expect(alert).not.toHaveTextContent("boom");
    });

    it("retries only the delete that failed", async () => {
        const user = userEvent.setup();
        const onDelete = vi
            .fn()
            .mockRejectedValueOnce(new Error("boom"))
            .mockResolvedValueOnce(undefined);
        render(
            <>
                <RowActions onDelete={onDelete} />
                <ToastViewportUI />
            </>,
        );

        await user.click(
            screen.getByRole("button", { name: "Abrir las acciones de la fila" }),
        );
        await user.click(screen.getByRole("menuitem", { name: /^Eliminar/ }));
        await user.click(await screen.findByRole("button", { name: "Reintentar" }));

        expect(onDelete).toHaveBeenCalledTimes(2);
        expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });

    it("names the failure the same when the caller renamed the delete label", async () => {
        const user = userEvent.setup();
        render(
            <>
                <RowActions
                    onDelete={vi.fn().mockRejectedValue(new Error("boom"))}
                    deleteLabel="Eliminar revisión"
                />
                <ToastViewportUI />
            </>,
        );

        await user.click(
            screen.getByRole("button", { name: "Abrir las acciones de la fila" }),
        );
        await user.click(screen.getByRole("menuitem", { name: "Eliminar revisión" }));

        expect(await screen.findByRole("alert")).toHaveTextContent(
            "No fue posible eliminar este elemento",
        );
    });
});
