import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import PersonalisationPage from "./page";

const { updatePersonalisation } = vi.hoisted(() => ({
  updatePersonalisation: vi.fn(),
}));

vi.mock("@/app/lib/mikeApi", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/app/lib/mikeApi")>()),
  getCustomInstructions: vi.fn(async () => ({ content: "" })),
  updateCustomInstructions: vi.fn(async (content: string) => ({ content })),
  getResponseStyle: vi.fn(async () => ({
    verbosity: "balanced",
    formatting: "balanced",
    tone: "balanced",
    language: "auto",
  })),
  updateResponseStyle: vi.fn(async (style: unknown) => style),
}));

vi.mock("@/app/contexts/UserProfileContext", () => ({
  useUserProfile: () => ({
    profile: {
      jurisdiction: "Singapore",
      practiceSetting: "private_practice",
      professionalTitle: "Associate",
      practiceAreas: ["Litigation"],
    },
    updatePersonalisation,
  }),
}));

describe("PersonalisationPage", () => {
  beforeEach(() => {
    updatePersonalisation.mockReset();
    updatePersonalisation.mockResolvedValue(true);
  });

  it("shows the background, response style, and custom instruction sections", async () => {
    render(<PersonalisationPage />);

    expect(
      screen.getByRole("heading", { name: "Tu perfil profesional" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Estilo de respuesta" }),
    ).toBeInTheDocument();
    for (const setting of ["Extensión", "Títulos y listas", "Tono", "Idioma"]) {
      expect(
        await screen.findByRole("button", { name: setting }),
      ).toBeInTheDocument();
    }
  });

  it("updates the user's professional profile", async () => {
    const user = userEvent.setup();
    const { container } = render(<PersonalisationPage />);

    // Four background rows plus the four response style rows.
    expect(
      container.querySelectorAll('[data-slot="settings-row"]'),
    ).toHaveLength(8);

    await user.click(screen.getByRole("button", { name: "Cargo" }));
    await user.click(
      screen.getByRole("menuitemradio", { name: "Gerente legal" }),
    );
    await user.click(
      screen.getByRole("button", { name: "Ámbito profesional" }),
    );
    await user.click(screen.getByRole("menuitemradio", { name: "En una empresa u organización" }));
    await user.click(
      screen.getByRole("button", { name: "Jurisdicción en la que ejerces" }),
    );
    await user.click(screen.getByRole("menuitemradio", { name: "Australia" }));
    await user.click(screen.getByRole("button", { name: "Áreas de práctica" }));
    const practiceAreaOption = screen.getByRole("menuitemcheckbox", {
      name: "Protección de datos y privacidad",
    });
    expect(practiceAreaOption).toHaveClass(
      "text-xs",
      "pl-3",
      "theme-dropdown-item",
    );
    expect(practiceAreaOption).not.toHaveClass("pl-8");
    await user.click(practiceAreaOption);
    await user.keyboard("{Escape}");
    await waitFor(() =>
      expect(updatePersonalisation).toHaveBeenCalledWith({
        jurisdiction: "Australia",
        practiceSetting: "in_house",
        professionalTitle: "General Counsel",
        practiceAreas: ["Litigation", "Data Protection and Privacy"],
      }),
    );
    expect(screen.getByText("Áreas de práctica").parentElement).toHaveTextContent(
      "Guardado",
    );
    expect(screen.queryByText("(optional)")).not.toBeInTheDocument();
  });

  it("adds an Other practice area typed in the dropdown, and counts the areas in the field", async () => {
    const user = userEvent.setup();
    render(<PersonalisationPage />);

    const field = screen.getByRole("button", { name: "Áreas de práctica" });
    expect(field).toHaveTextContent("1 área de práctica");
    await user.click(field);
    await user.click(screen.getByRole("menuitem", { name: "Otra" }));
    await user.type(
      screen.getByRole("textbox", { name: "Otra área de práctica" }),
      "Maritime{Enter}",
    );
    expect(
      screen.getByRole("menuitemcheckbox", { name: "Maritime" }),
    ).toHaveAttribute("aria-checked", "true");
    await user.keyboard("{Escape}");

    expect(field).toHaveTextContent("2 áreas de práctica");
    // The areas are counted in the field, not listed under it.
    expect(screen.queryByRole("button", { name: /^Quitar/ })).toBeNull();
    await waitFor(() =>
      expect(updatePersonalisation).toHaveBeenCalledWith({
        jurisdiction: "Singapore",
        practiceSetting: "private_practice",
        professionalTitle: "Associate",
        practiceAreas: ["Litigation", "Maritime"],
      }),
    );
  });

  it("adds nothing for an Other box left empty, and still saves other fields", async () => {
    const user = userEvent.setup();
    render(<PersonalisationPage />);

    await user.click(screen.getByRole("button", { name: "Áreas de práctica" }));
    await user.click(screen.getByRole("menuitem", { name: "Otra" }));
    expect(
      screen.getByRole("button", { name: "Agregar área de práctica" }),
    ).toBeDisabled();
    await user.keyboard("{Escape}");
    expect(
      screen.queryByRole("button", { name: "Agregar área de práctica" }),
    ).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Cargo" }));
    await user.click(screen.getByRole("menuitemradio", { name: "Socio" }));
    await waitFor(() =>
      expect(updatePersonalisation).toHaveBeenCalledWith({
        jurisdiction: "Singapore",
        practiceSetting: "private_practice",
        professionalTitle: "Partner",
        practiceAreas: ["Litigation"],
      }),
    );
  });

  it("reports a failed save only through the notice", async () => {
    // updatePersonalisation raises the notice (with Retry) itself; the form
    // must not add a second, inline report of the same failure.
    updatePersonalisation.mockResolvedValue(false);
    const user = userEvent.setup();
    render(<PersonalisationPage />);

    await user.click(screen.getByRole("button", { name: "Cargo" }));
    await user.click(screen.getByRole("menuitemradio", { name: "Socio" }));
    await waitFor(() => expect(updatePersonalisation).toHaveBeenCalled());
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Reintentar" })).not.toBeInTheDocument();
  });

  it("does not drop an earlier pending edit when an Other box is opened and left empty", async () => {
    const user = userEvent.setup();
    const { unmount } = render(<PersonalisationPage />);

    // Title edit is pending (still inside the debounce window)...
    await user.click(screen.getByRole("button", { name: "Cargo" }));
    await user.click(screen.getByRole("menuitemradio", { name: "Socio" }));
    // ...when the user opens "Other" and leaves it empty.
    await user.click(screen.getByRole("button", { name: "Áreas de práctica" }));
    await user.click(screen.getByRole("menuitem", { name: "Otra" }));
    await user.keyboard("{Escape}");

    unmount(); // flush: the Title change must survive
    await waitFor(() =>
      expect(updatePersonalisation).toHaveBeenCalledWith({
        jurisdiction: "Singapore",
        practiceSetting: "private_practice",
        professionalTitle: "Partner",
        practiceAreas: ["Litigation"],
      }),
    );
  });

  it("flushes a save that is still inside its debounce window on unmount", async () => {
    const user = userEvent.setup();
    const { unmount } = render(<PersonalisationPage />);

    await user.click(screen.getByRole("button", { name: "Cargo" }));
    await user.click(screen.getByRole("menuitemradio", { name: "Socio" }));
    expect(updatePersonalisation).not.toHaveBeenCalled();

    unmount();
    await waitFor(() =>
      expect(updatePersonalisation).toHaveBeenCalledWith(
        expect.objectContaining({ professionalTitle: "Partner" }),
      ),
    );
  });
});
