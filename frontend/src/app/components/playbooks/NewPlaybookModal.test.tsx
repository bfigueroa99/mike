import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { NewPlaybookModal } from "./NewPlaybookModal";

describe("NewPlaybookModal", () => {
  it("creates an organization's playbook with the access chosen", async () => {
    const onCreate = vi.fn().mockResolvedValue(true);
    render(
      <NewPlaybookModal
        open
        organizationName="Acme"
        onClose={vi.fn()}
        onCreate={onCreate}
      />,
    );
    const dialog = screen.getByRole("dialog", { name: "Nuevo manual" });
    const access = within(dialog).getByRole("group", {
      name: "Acceso de la organización",
    });
    expect(access).toHaveAccessibleDescription(
      "Solo pueden abrirlo las personas con quienes compartes este manual.",
    );
    await userEvent.click(
      within(access).getByRole("button", { name: "Público" }),
    );
    expect(access).toHaveAccessibleDescription(
      "Todas las personas de Acme pueden ver y ejecutar este manual.",
    );
    await userEvent.type(
      within(dialog).getByLabelText("Nombre del manual"),
      "Supply terms",
    );
    await userEvent.click(
      within(dialog).getByRole("button", { name: "Crear" }),
    );

    await waitFor(() =>
      expect(onCreate).toHaveBeenCalledWith(
        expect.objectContaining({ name: "Supply terms" }),
        "organization",
      ),
    );
  });
});
