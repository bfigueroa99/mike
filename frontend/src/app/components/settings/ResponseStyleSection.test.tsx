import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  getResponseStyle,
  updateResponseStyle,
  type ResponseStyle,
} from "@/app/lib/mikeApi";
import { ResponseStyleSection } from "./ResponseStyleSection";

vi.mock("@/app/lib/mikeApi", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/app/lib/mikeApi")>()),
  getResponseStyle: vi.fn(),
  updateResponseStyle: vi.fn(),
}));

const stored: ResponseStyle = {
  verbosity: "balanced",
  formatting: "balanced",
  tone: "balanced",
  language: "auto",
};

function trigger(name: string) {
  return screen.getByRole("button", { name });
}

async function choose(setting: string, option: string) {
  // Radix opens on pointerdown, not click.
  fireEvent.pointerDown(
    trigger(setting),
    new MouseEvent("pointerdown", { bubbles: true, cancelable: true }),
  );
  fireEvent.click(await screen.findByRole("menuitemradio", { name: option }));
}

describe("ResponseStyleSection", () => {
  beforeEach(() => {
    vi.mocked(getResponseStyle).mockReset();
    vi.mocked(updateResponseStyle).mockReset();
    vi.mocked(getResponseStyle).mockResolvedValue({
      ...stored,
      tone: "plain",
    });
    vi.mocked(updateResponseStyle).mockImplementation(async (update) => ({
      ...stored,
      ...update,
    }));
  });

  it("shows each saved setting in its selector", async () => {
    render(<ResponseStyleSection />);

    await waitFor(() => expect(trigger("Extensión")).toHaveTextContent("Equilibrado"));
    expect(trigger("Títulos y listas")).toHaveTextContent("Equilibrado");
    expect(trigger("Tono")).toHaveTextContent("Claro y sencillo");
    expect(
      screen.getByText("Frases cortas y palabras cotidianas, con los términos jurídicos explicados."),
    ).toBeInTheDocument();
  });

  it("offers English variants and other languages, and saves the choice", async () => {
    render(<ResponseStyleSection />);
    await waitFor(() => expect(trigger("Idioma")).toBeEnabled());
    expect(trigger("Idioma")).toHaveTextContent("Automático");
    expect(
      screen.getByText("Mike responde en el idioma en que escribes."),
    ).toBeInTheDocument();

    fireEvent.pointerDown(
      trigger("Idioma"),
      new MouseEvent("pointerdown", { bubbles: true, cancelable: true }),
    );
    const options = (await screen.findAllByRole("menuitemradio")).map(
      (option) => option.textContent,
    );
    // Automatic first, then every language by its name in Spanish.
    expect(options[0]).toBe("Automático");
    expect(options.slice(1)).toEqual(
      options.slice(1).toSorted((a, b) => a!.localeCompare(b!, "es")),
    );
    expect(options).toEqual(
      expect.arrayContaining([
        "Español (Chile)",
        "Francés",
        "Chino simplificado",
        "Inglés estadounidense",
      ]),
    );
    fireEvent.click(screen.getByRole("menuitemradio", { name: "Inglés británico" }));

    expect(updateResponseStyle).toHaveBeenCalledWith({ language: "en-GB" });
    await waitFor(() =>
      expect(trigger("Idioma")).toHaveTextContent("Inglés británico"),
    );
    expect(screen.getByText("Mike responde en inglés británico.")).toBeInTheDocument();
  });

  it("saves only the setting that changed", async () => {
    render(<ResponseStyleSection />);
    await waitFor(() => expect(trigger("Títulos y listas")).toBeEnabled());

    await choose("Títulos y listas", "Más");

    expect(updateResponseStyle).toHaveBeenCalledWith({ formatting: "more" });
    await waitFor(() =>
      expect(trigger("Títulos y listas")).toHaveTextContent("Más"),
    );
    expect(trigger("Extensión")).toHaveTextContent("Equilibrado");
  });

  it("reverts and explains a failed save on that setting only", async () => {
    vi.mocked(updateResponseStyle).mockRejectedValue(new Error("boom"));
    render(<ResponseStyleSection />);
    await waitFor(() => expect(trigger("Extensión")).toBeEnabled());

    await choose("Extensión", "Detallado");

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "No se pudo guardar este ajuste. Inténtalo de nuevo.",
    );
    expect(trigger("Extensión")).toHaveTextContent("Equilibrado");
    expect(screen.getAllByRole("alert")).toHaveLength(1);
  });

  it("offers a retry when loading fails", async () => {
    vi.mocked(getResponseStyle).mockRejectedValueOnce(new Error("boom"));
    render(<ResponseStyleSection />);

    fireEvent.click(await screen.findByRole("button", { name: "Reintentar" }));

    await waitFor(() => expect(trigger("Tono")).toHaveTextContent("Claro y sencillo"));
  });
});
