import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  getWebSearchSettings,
  updateWebSearchSettings,
} from "@/app/lib/mikeApi";
import { notifyError } from "@/app/lib/userFacingError";
import { WebSearchSection } from "./WebSearchSection";

vi.mock("@/app/lib/mikeApi", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/app/lib/mikeApi")>()),
  getWebSearchSettings: vi.fn(),
  updateWebSearchSettings: vi.fn(),
}));

vi.mock("@/app/lib/userFacingError", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/app/lib/userFacingError")>()),
  notifyError: vi.fn(),
}));

const keys = vi.hoisted(() => ({ configured: ["claude"] as string[] }));

vi.mock("@/app/contexts/UserProfileContext", () => ({
  useUserProfile: () => ({
    profile: {
      apiKeys: Object.fromEntries(
        ["claude", "openai", "openrouter", "brave", "tavily", "deepseek"].map((provider) => [
          provider,
          {
            configured: keys.configured.includes(provider),
            enabled: true,
            source: null,
          },
        ]),
      ),
    },
    updateApiKey: vi.fn(),
  }),
}));

const OFF = {
  enabled: false,
  claude: "provider",
  openai: "provider",
  other: "off",
} as const;

const toggle = () => screen.getByRole("switch", { name: "Activar la búsqueda en la web" });

const trigger = (name: string) => screen.getByRole("button", { name });

describe("WebSearchSection", () => {
  beforeEach(() => {
    keys.configured = ["claude"];
    vi.mocked(updateWebSearchSettings).mockReset();
    vi.mocked(notifyError).mockReset();
    vi.mocked(getWebSearchSettings).mockResolvedValue(OFF);
  });

  it("offers a choice for each kind of model the user has set up", async () => {
    vi.mocked(updateWebSearchSettings).mockResolvedValue({ ...OFF, enabled: true });
    render(<WebSearchSection />);
    await waitFor(() => expect(toggle()).toHaveAttribute("aria-checked", "false"));

    fireEvent.click(toggle());

    expect(updateWebSearchSettings).toHaveBeenCalledWith({ enabled: true });
    expect(trigger("Modelos de Claude")).toHaveTextContent("Búsqueda de Anthropic");
    expect(trigger("Otros modelos")).toHaveTextContent("Desactivada");
    expect(screen.queryByRole("button", { name: "Modelos de OpenAI" })).toBeNull();
    expect(screen.queryByLabelText("Clave de API de Brave Search")).toBeNull();
  });

  it("asks for a key for each search service chosen", async () => {
    vi.mocked(getWebSearchSettings).mockResolvedValue({
      ...OFF,
      enabled: true,
      claude: "brave",
      other: "tavily",
    });
    render(<WebSearchSection />);

    expect(await screen.findByLabelText("Clave de API de Brave Search")).toBeInTheDocument();
    expect(screen.getByLabelText("Clave de API de Tavily")).toBeInTheDocument();
    expect(screen.queryByLabelText("Clave de API de DeepSeek")).toBeNull();
    expect(trigger("Otros modelos")).toHaveTextContent("Tavily");
  });

  it("puts the switch back and raises a notice when the save fails", async () => {
    const failure = new Error("boom");
    vi.mocked(updateWebSearchSettings).mockRejectedValue(failure);
    render(<WebSearchSection />);
    await waitFor(() => expect(toggle()).toBeInTheDocument());

    fireEvent.click(toggle());

    await waitFor(() =>
      expect(notifyError).toHaveBeenCalledWith(failure, expect.anything()),
    );
    expect(toggle()).toHaveAttribute("aria-checked", "false");
  });
});

describe("WebSearchSection on the desktop app", () => {
  const DESKTOP_CHOICES = {
    claude: ["provider", "duckduckgo", "brave", "tavily", "deepseek", "off"],
    openai: ["provider", "duckduckgo", "brave", "tavily", "deepseek", "off"],
    openrouter: ["provider", "duckduckgo", "brave", "tavily", "deepseek", "off"],
    other: ["duckduckgo", "brave", "tavily", "deepseek", "off"],
  } as const;
  const DESKTOP = {
    enabled: true,
    claude: "provider",
    openai: "provider",
    openrouter: "provider",
    other: "duckduckgo",
    choices: DESKTOP_CHOICES,
  } as never;

  beforeEach(() => {
    keys.configured = ["claude"];
    vi.mocked(updateWebSearchSettings).mockReset();
    vi.mocked(getWebSearchSettings).mockResolvedValue(DESKTOP);
  });

  it("uses the provider's own search by default, and DuckDuckGo for other models", async () => {
    render(<WebSearchSection />);

    expect(await screen.findByRole("button", { name: "Modelos de Claude" })).toHaveTextContent(
      "Búsqueda de Anthropic",
    );
    expect(toggle()).toHaveAttribute("aria-checked", "true");
    expect(trigger("Otros modelos")).toHaveTextContent("DuckDuckGo");
    expect(screen.queryByLabelText(/Clave de API/)).toBeNull();

    const options = await menuOf("Modelos de Claude");
    expect(options).toHaveLength(6);
    expect(options[0]).toContain("Búsqueda de Anthropic");
    expect(
      screen.getByText("Anthropic hace la búsqueda. Se cobra a tu clave de API de Claude."),
    ).toBeInTheDocument();
    expect(options[1]).toContain("DuckDuckGo");
  });

  it("offers OpenRouter's own search for OpenRouter models once its key is set up", async () => {
    keys.configured = ["claude", "openai", "openrouter"];
    render(<WebSearchSection />);

    expect(await screen.findByRole("button", { name: "Modelos de OpenRouter" })).toHaveTextContent(
      "Búsqueda de OpenRouter",
    );
    expect(trigger("Modelos de OpenAI")).toHaveTextContent("Búsqueda de OpenAI");
    const options = await menuOf("Modelos de OpenRouter");
    expect(options[0]).toContain("Búsqueda de OpenRouter");
    expect(
      screen.getByText("OpenRouter hace la búsqueda. Se cobra a tu clave de API de OpenRouter."),
    ).toBeInTheDocument();
  });

  it("does not list OpenRouter models without an OpenRouter key", async () => {
    render(<WebSearchSection />);

    await screen.findByRole("button", { name: "Modelos de Claude" });
    expect(screen.queryByRole("button", { name: "Modelos de OpenRouter" })).toBeNull();
  });

  it("saves a change to the OpenRouter models' search", async () => {
    keys.configured = ["openrouter"];
    vi.mocked(updateWebSearchSettings).mockResolvedValue({
      ...(DESKTOP as object),
      openrouter: "duckduckgo",
    } as never);
    render(<WebSearchSection />);
    await screen.findByRole("button", { name: "Modelos de OpenRouter" });

    await menuOf("Modelos de OpenRouter");
    fireEvent.click(screen.getByRole("menuitemradio", { name: /DuckDuckGo/ }));

    expect(updateWebSearchSettings).toHaveBeenCalledWith({ openrouter: "duckduckgo" });
    await waitFor(() => expect(trigger("Modelos de OpenRouter")).toHaveTextContent("DuckDuckGo"));
  });

  it("still asks for a key when a keyed service is chosen", async () => {
    vi.mocked(getWebSearchSettings).mockResolvedValue({
      ...(DESKTOP as object),
      other: "brave",
    } as never);
    render(<WebSearchSection />);

    expect(await screen.findByLabelText("Clave de API de Brave Search")).toBeInTheDocument();
    expect(trigger("Modelos de Claude")).toHaveTextContent("Búsqueda de Anthropic");
  });
});

describe("WebSearchSection on a web deployment", () => {
  beforeEach(() => {
    vi.mocked(getWebSearchSettings).mockResolvedValue({ ...OFF, enabled: true });
  });

  it("has no OpenRouter row even with an OpenRouter key, and no DuckDuckGo", async () => {
    keys.configured = ["claude", "openrouter"];
    render(<WebSearchSection />);

    expect(await screen.findByRole("button", { name: "Modelos de Claude" })).toHaveTextContent(
      "Búsqueda de Anthropic",
    );
    expect(screen.queryByRole("button", { name: "Modelos de OpenRouter" })).toBeNull();
    const options = await menuOf("Otros modelos");
    expect(options.join(" ")).not.toContain("DuckDuckGo");
    expect(options.join(" ")).not.toContain("Búsqueda de OpenRouter");
  });
});

async function menuOf(name: string) {
  fireEvent(
    trigger(name),
    new MouseEvent("pointerdown", { bubbles: true, cancelable: true }),
  );
  return (await screen.findAllByRole("menuitemradio")).map(
    (option) => option.textContent,
  );
}
