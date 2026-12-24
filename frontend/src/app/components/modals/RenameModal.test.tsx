import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { RenameModal } from "./RenameModal";

const props = {
    open: true,
    breadcrumbs: ["Asistente", "Cambiar nombre"],
    initialValue: "Untitled",
    onClose: () => {},
};

it("saves the trimmed name, and nothing for a blank one", async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();
    render(<RenameModal {...props} onSave={onSave} />);
    const name = screen.getByLabelText("Nombre");

    await user.clear(name);
    await user.type(name, "  ");
    expect(screen.getByRole("button", { name: "Guardar" })).toBeDisabled();

    await user.type(name, "Contrato ");
    await user.click(screen.getByRole("button", { name: "Guardar" }));
    expect(onSave).toHaveBeenCalledExactlyOnceWith("Contrato");
});

it("says that it is saving, and holds both buttons", () => {
    render(<RenameModal {...props} saving onSave={() => {}} />);
    expect(screen.getByRole("button", { name: "Guardando..." })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Cancelar" })).toBeDisabled();
});
