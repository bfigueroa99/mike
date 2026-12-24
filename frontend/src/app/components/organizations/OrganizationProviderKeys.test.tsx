import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { API_KEY_PROVIDERS } from "@/app/lib/apiKeyState";
import { MikeApiError, type OrgApiKeySettings } from "@/app/lib/mikeApi";

const mocks = vi.hoisted(() => ({
  getOrgApiKeys: vi.fn(),
  saveOrgApiKey: vi.fn(),
  setOrgApiKeyEnabled: vi.fn(),
  saveOrgRouterModels: vi.fn(),
  refreshOrgApiKeys: vi.fn(async () => {}),
  updateApiKey: vi.fn(async () => true),
  modelsSaved: vi.fn(),
  offeredProviders: { value: null as string[] | null },
}));

vi.mock("@/app/components/popups/MfaVerificationPopup", () => ({
  MfaVerificationPopup: ({
    open,
    onVerified,
  }: {
    open: boolean;
    onVerified: () => void;
  }) =>
    open ? (
      <button type="button" onClick={onVerified}>
        Verify MFA
      </button>
    ) : null,
  needsMfaVerification: vi.fn().mockResolvedValue(false),
}));
// The Model Selections field has its own tests. This stand-in shows what it
// was handed and lets a test save a list through it.
vi.mock("@/app/components/settings/RouterSettingsSection", () => ({
  RouterSettingsSection: ({
    provider,
    store,
  }: {
    provider: string;
    store?: {
      workspace: string;
      selections: Record<string, string[]>;
      save: (provider: string, models: string[]) => Promise<boolean>;
    };
  }) => (
    <div data-testid="model-selections">
      <p>
        {provider}|{store?.workspace ?? "personal"}|
        {store?.selections[provider]?.join(",")}
      </p>
      <button
        type="button"
        onClick={() =>
          void store
            ?.save(provider, ["vendor/new"])
            .then((saved) => mocks.modelsSaved(saved))
        }
      >
        Save models
      </button>
    </div>
  ),
}));
vi.mock("@/app/contexts/WorkspaceContext", () => ({
  useWorkspace: () => ({ refreshOrgApiKeys: mocks.refreshOrgApiKeys }),
}));
// The key dialog is shared with a person's own keys. Here it must never
// read or write them.
vi.mock("@/app/contexts/UserProfileContext", () => ({
  useUserProfile: () => ({
    profile: {
      apiKeys: Object.fromEntries(
        API_KEY_PROVIDERS.map((provider) => [
          provider,
          { configured: true, enabled: true, source: "user" },
        ]),
      ),
      apiKeySettings: { bedrock: { region: "personal-region" } },
    },
    offeredProviders: mocks.offeredProviders.value,
    updateApiKey: mocks.updateApiKey,
  }),
}));
vi.mock("@/app/lib/mikeApi", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/app/lib/mikeApi")>()),
  getOrgApiKeys: mocks.getOrgApiKeys,
  saveOrgApiKey: mocks.saveOrgApiKey,
  setOrgApiKeyEnabled: mocks.setOrgApiKeyEnabled,
  saveOrgRouterModels: mocks.saveOrgRouterModels,
}));

import { OrganizationProviderKeys } from "./OrganizationProviderKeys";

type Saved = Record<
  string,
  { enabled?: boolean; settings?: object; models?: string[] }
>;

/** The server's answer for an organization with these saved providers. */
function orgSettings(
  saved: Saved,
  overrides: Partial<OrgApiKeySettings> = {},
): OrgApiKeySettings {
  const keys: Record<string, unknown> = Object.fromEntries(
    API_KEY_PROVIDERS.map((provider) => [provider, false]),
  );
  const sources: Record<string, string | null> = {};
  const enabled: Record<string, boolean> = {};
  const settings: Record<string, object> = {};
  const routerModels: Record<string, string[]> = {};
  for (const [provider, row] of Object.entries(saved)) {
    if (row.models) routerModels[provider] = row.models;
    keys[provider] = row.enabled !== false;
    sources[provider] = "org";
    enabled[provider] = row.enabled !== false;
    if (row.settings) settings[provider] = row.settings;
  }
  const status = { ...keys, sources, enabled, settings };
  return {
    keys: status,
    effective: status,
    router_models: routerModels,
    effective_router_models: routerModels,
    can_manage: true,
    ...overrides,
  } as OrgApiKeySettings;
}

const renderTab = () =>
  render(<OrganizationProviderKeys orgId="org-1" orgName="Acme LLP" />);
const savedSection = () =>
  screen.getByRole("region", { name: "Proveedores de la organización" });

beforeEach(() => {
  vi.clearAllMocks();
  mocks.offeredProviders.value = null;
  mocks.getOrgApiKeys.mockResolvedValue(orgSettings({}));
});

describe("an owner or admin", () => {
  it("lists what is saved apart from what can be added", async () => {
    mocks.getOrgApiKeys.mockResolvedValue(orgSettings({ openai: {} }));
    renderTab();

    expect(
      await within(savedSection()).findByRole("switch", {
        name: "Proveedor OpenAI",
      }),
    ).toBeChecked();
    const available = screen.getByRole("region", {
      name: "Proveedores disponibles",
    });
    expect(
      within(available).getByRole("button", { name: "Agregar Anthropic (Claude)" }),
    ).toBeInTheDocument();
    expect(
      within(available).queryByRole("button", { name: "Agregar OpenAI" }),
    ).not.toBeInTheDocument();
    expect(mocks.getOrgApiKeys).toHaveBeenCalledExactlyOnceWith("org-1");
  });

  it("saves a key for the organization, not for themselves", async () => {
    const user = userEvent.setup();
    mocks.saveOrgApiKey.mockResolvedValue(orgSettings({ openai: {} }));
    renderTab();

    await user.click(await screen.findByRole("button", { name: "Agregar OpenAI" }));
    // The caller has a key of their own for every provider; the dialog is
    // about the organization's, which has none.
    await user.type(screen.getByLabelText("Clave de API de OpenAI"), " sk-org ");
    await user.click(screen.getByRole("button", { name: "Guardar" }));

    await waitFor(() =>
      expect(mocks.saveOrgApiKey).toHaveBeenCalledExactlyOnceWith(
        "org-1",
        "openai",
        "sk-org",
        undefined,
      ),
    );
    expect(mocks.updateApiKey).not.toHaveBeenCalled();
    expect(
      await within(savedSection()).findByRole("switch", {
        name: "Proveedor OpenAI",
      }),
    ).toBeChecked();
    // The model pickers are told the workspace's keys changed.
    expect(mocks.refreshOrgApiKeys).toHaveBeenCalledTimes(1);
  });

  it("saves a cloud key with the organization's own setting", async () => {
    const user = userEvent.setup();
    mocks.saveOrgApiKey.mockResolvedValue(
      orgSettings({ bedrock: { settings: { region: "eu-west-2" } } }),
    );
    renderTab();

    await user.click(
      await screen.findByRole("button", { name: "Agregar Amazon Bedrock" }),
    );
    // Not prefilled from the caller's personal region.
    expect(screen.getByLabelText("Región de AWS")).toHaveValue("");
    await user.type(screen.getByLabelText("Clave de API de Amazon Bedrock"), "key");
    await user.type(screen.getByLabelText("Región de AWS"), "eu-west-2");
    await user.click(screen.getByRole("button", { name: "Guardar" }));

    await waitFor(() =>
      expect(mocks.saveOrgApiKey).toHaveBeenCalledWith(
        "org-1",
        "bedrock",
        "key",
        { region: "eu-west-2" },
      ),
    );
  });

  it("names the organization in the dialog and manages its model list there", async () => {
    const user = userEvent.setup();
    mocks.getOrgApiKeys.mockResolvedValue(
      orgSettings({ openrouter: { models: ["firm/approved"] } }),
    );
    renderTab();

    await user.click(
      await screen.findByRole("button", { name: "Administrar OpenRouter" }),
    );

    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByText("Acme LLP")).toBeInTheDocument();
    // The organization's list, with catalogs listed on its key — not the
    // caller's own Model Selections.
    expect(
      within(dialog).getByText("openrouter|org-1|firm/approved"),
    ).toBeInTheDocument();
  });

  it("offers no model list until the organization has a key for the provider", async () => {
    const user = userEvent.setup();
    renderTab();

    await user.click(
      await screen.findByRole("button", { name: "Agregar OpenRouter" }),
    );

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.queryByTestId("model-selections")).not.toBeInTheDocument();
  });

  it("offers no model list for a provider that does not keep one", async () => {
    const user = userEvent.setup();
    mocks.getOrgApiKeys.mockResolvedValue(orgSettings({ openai: {} }));
    renderTab();

    await user.click(await screen.findByRole("button", { name: "Administrar OpenAI" }));

    expect(screen.queryByTestId("model-selections")).not.toBeInTheDocument();
  });

  it("saves the organization's model list and tells the pickers", async () => {
    const user = userEvent.setup();
    mocks.getOrgApiKeys.mockResolvedValue(orgSettings({ openrouter: {} }));
    mocks.saveOrgRouterModels.mockResolvedValue(
      orgSettings({ openrouter: { models: ["vendor/new"] } }),
    );
    renderTab();

    await user.click(
      await screen.findByRole("button", { name: "Administrar OpenRouter" }),
    );
    await user.click(screen.getByRole("button", { name: "Save models" }));

    await waitFor(() => expect(mocks.modelsSaved).toHaveBeenCalledWith(true));
    expect(mocks.saveOrgRouterModels).toHaveBeenCalledExactlyOnceWith(
      "org-1",
      "openrouter",
      ["vendor/new"],
    );
    expect(
      await screen.findByText("openrouter|org-1|vendor/new"),
    ).toBeInTheDocument();
    expect(mocks.refreshOrgApiKeys).toHaveBeenCalledTimes(1);
  });

  it("reports a failed model list save to the field", async () => {
    const user = userEvent.setup();
    mocks.getOrgApiKeys.mockResolvedValue(orgSettings({ openrouter: {} }));
    mocks.saveOrgRouterModels.mockRejectedValue(new Error("boom"));
    renderTab();

    await user.click(
      await screen.findByRole("button", { name: "Administrar OpenRouter" }),
    );
    await user.click(screen.getByRole("button", { name: "Save models" }));

    await waitFor(() => expect(mocks.modelsSaved).toHaveBeenCalledWith(false));
    expect(mocks.refreshOrgApiKeys).not.toHaveBeenCalled();
  });

  it("holds a model list save for MFA, then completes it", async () => {
    const user = userEvent.setup();
    mocks.getOrgApiKeys.mockResolvedValue(orgSettings({ openrouter: {} }));
    mocks.saveOrgRouterModels
      .mockRejectedValueOnce(
        new MikeApiError({
          message: "MFA required",
          status: 403,
          code: "mfa_verification_required",
        }),
      )
      .mockResolvedValueOnce(
        orgSettings({ openrouter: { models: ["vendor/new"] } }),
      );
    renderTab();

    await user.click(
      await screen.findByRole("button", { name: "Administrar OpenRouter" }),
    );
    await user.click(screen.getByRole("button", { name: "Save models" }));
    // Neither saved nor failed while the prompt is up.
    const verify = await screen.findByRole("button", { name: "Verify MFA" });
    expect(mocks.modelsSaved).not.toHaveBeenCalled();

    await user.click(verify);

    await waitFor(() => expect(mocks.modelsSaved).toHaveBeenCalledWith(true));
    expect(mocks.saveOrgRouterModels).toHaveBeenCalledTimes(2);
  });

  it("clears a saved key", async () => {
    const user = userEvent.setup();
    mocks.getOrgApiKeys.mockResolvedValue(orgSettings({ openai: {} }));
    mocks.saveOrgApiKey.mockResolvedValue(orgSettings({}));
    renderTab();

    await user.click(await screen.findByRole("button", { name: "Administrar OpenAI" }));
    await user.click(screen.getByRole("button", { name: "Borrar" }));

    await waitFor(() =>
      expect(mocks.saveOrgApiKey).toHaveBeenCalledWith(
        "org-1",
        "openai",
        null,
        undefined,
      ),
    );
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
    expect(
      await screen.findByRole("button", { name: "Agregar OpenAI" }),
    ).toBeInTheDocument();
  });

  it("switches a provider off without removing its key", async () => {
    const user = userEvent.setup();
    mocks.getOrgApiKeys.mockResolvedValue(orgSettings({ openai: {} }));
    mocks.setOrgApiKeyEnabled.mockResolvedValue(
      orgSettings({ openai: { enabled: false } }),
    );
    renderTab();

    const toggle = await screen.findByRole("switch", { name: "Proveedor OpenAI" });
    await user.click(toggle);

    expect(mocks.setOrgApiKeyEnabled).toHaveBeenCalledExactlyOnceWith(
      "org-1",
      "openai",
      false,
    );
    // Off, it keeps its key and its place under the organization's providers.
    expect(
      await within(savedSection()).findByRole("switch", {
        name: "Proveedor OpenAI",
      }),
    ).not.toBeChecked();
    expect(mocks.refreshOrgApiKeys).toHaveBeenCalledTimes(1);
  });

  it("offers no switch for members' own keys", async () => {
    renderTab();

    await within(savedSection()).findByRole("heading", {
      name: "Proveedores de la organización",
    });
    expect(
      screen.queryByRole("switch", { name: "Allow members' own keys" }),
    ).not.toBeInTheDocument();
  });

  it("asks for MFA and then carries out the change", async () => {
    const user = userEvent.setup();
    mocks.getOrgApiKeys.mockResolvedValue(orgSettings({ openai: {} }));
    mocks.setOrgApiKeyEnabled
      .mockRejectedValueOnce(
        new MikeApiError({
          message: "MFA required",
          status: 403,
          code: "mfa_verification_required",
        }),
      )
      .mockResolvedValueOnce(orgSettings({ openai: { enabled: false } }));
    renderTab();

    await user.click(
      await screen.findByRole("switch", { name: "Proveedor OpenAI" }),
    );
    await user.click(await screen.findByRole("button", { name: "Verify MFA" }));

    await waitFor(() =>
      expect(mocks.setOrgApiKeyEnabled).toHaveBeenCalledTimes(2),
    );
    expect(mocks.setOrgApiKeyEnabled).toHaveBeenLastCalledWith(
      "org-1",
      "openai",
      false,
    );
    await waitFor(() =>
      expect(
        screen.getByRole("switch", { name: "Proveedor OpenAI" }),
      ).not.toBeChecked(),
    );
  });

  it("says so when a change fails, and leaves the switch where it was", async () => {
    const user = userEvent.setup();
    mocks.getOrgApiKeys.mockResolvedValue(orgSettings({ openai: {} }));
    mocks.setOrgApiKeyEnabled.mockRejectedValue(new Error("boom"));
    renderTab();

    await user.click(
      await screen.findByRole("switch", { name: "Proveedor OpenAI" }),
    );

    expect(
      await screen.findByText(
        "No se pudo actualizar el proveedor. Inténtalo de nuevo.",
      ),
    ).toBeInTheDocument();
    // Nothing internal reaches the page.
    expect(screen.queryByText(/boom/)).not.toBeInTheDocument();
    expect(screen.getByRole("switch", { name: "Proveedor OpenAI" })).toBeChecked();
    expect(mocks.refreshOrgApiKeys).not.toHaveBeenCalled();
  });
});

describe("a member who cannot manage the organization", () => {
  const asMember = (saved: Saved) =>
    mocks.getOrgApiKeys.mockResolvedValue(
      orgSettings(saved, { can_manage: false }),
    );

  it("sees what is set up and can change none of it", async () => {
    asMember({ openai: {}, claude: { enabled: false } });
    renderTab();

    const saved = savedSection();
    expect(await within(saved).findByText("OpenAI")).toBeInTheDocument();
    expect(within(saved).getByText("Anthropic (Claude)")).toBeInTheDocument();
    // Status as plain text, not a control.
    expect(within(saved).getByText("Activada")).toBeInTheDocument();
    expect(within(saved).getByText("Desactivada")).toBeInTheDocument();

    expect(screen.queryByRole("switch")).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /^(Add|Manage) / }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("region", { name: "Proveedores disponibles" }),
    ).not.toBeInTheDocument();
  });

  it("is told when nothing has been set up", async () => {
    asMember({});
    renderTab();

    expect(
      await screen.findByText(
        "Esta organización todavía no ha configurado un proveedor de modelos.",
      ),
    ).toBeInTheDocument();
  });
});

describe("loading and failure", () => {
  it("offers nothing to press until the organization's keys are known", () => {
    mocks.getOrgApiKeys.mockReturnValue(new Promise(() => {}));
    renderTab();

    // The cards wait in the second section, as on the personal page. What
    // each one's control is depends on the caller's role, so none is drawn —
    // and nothing claims a provider is on or off.
    const available = screen.getByRole("region", {
      name: "Proveedores disponibles",
    });
    expect(within(available).getByText("OpenAI")).toBeInTheDocument();
    expect(screen.queryByRole("switch")).not.toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(screen.queryByText(/^(Activad[oa]|Desactivad[oa])$/)).not.toBeInTheDocument();
  });

  it("offers a retry when the keys cannot be loaded", async () => {
    const user = userEvent.setup();
    mocks.getOrgApiKeys
      .mockRejectedValueOnce(new Error("network down"))
      .mockResolvedValueOnce(orgSettings({ openai: {} }));
    renderTab();

    expect(
      await screen.findByText(
        "No se pudieron cargar los proveedores de modelos de la organización.",
      ),
    ).toBeInTheDocument();
    expect(screen.queryByText(/network down/)).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Intentar de nuevo" }));

    expect(
      await screen.findByRole("switch", { name: "Proveedor OpenAI" }),
    ).toBeInTheDocument();
  });
});

describe("a backend that does not offer the Vercel AI Gateway (the desktop app)", () => {
  const offered = API_KEY_PROVIDERS.filter((provider) => provider !== "vercel");
  const vercelCard = () =>
    screen.queryByRole("button", { name: /Vercel AI Gateway/ });

  it("lists no Vercel AI Gateway card", async () => {
    mocks.offeredProviders.value = offered;
    const settings = orgSettings({ openai: {} });
    mocks.getOrgApiKeys.mockResolvedValue({
      ...settings,
      keys: { ...settings.keys, providers: offered },
    });
    renderTab();

    await within(savedSection()).findByRole("switch", { name: "Proveedor OpenAI" });
    expect(
      within(screen.getByRole("region", { name: "Proveedores disponibles" })).getByRole("button", {
        name: "Agregar Amazon Bedrock",
      }),
    ).toBeInTheDocument();
    expect(vercelCard()).not.toBeInTheDocument();
    expect(screen.queryByText("Vercel AI Gateway")).not.toBeInTheDocument();
  });

  it("lays out no Vercel AI Gateway card while the organization's keys load", () => {
    mocks.offeredProviders.value = offered;
    mocks.getOrgApiKeys.mockReturnValue(new Promise(() => {}));
    renderTab();

    const available = screen.getByRole("region", { name: "Proveedores disponibles" });
    expect(within(available).getByText("OpenAI")).toBeInTheDocument();
    expect(within(available).queryByText("Vercel AI Gateway")).not.toBeInTheDocument();
  });

  it("still lists it for a web backend", async () => {
    renderTab();

    expect(
      await screen.findByRole("button", { name: "Agregar Vercel AI Gateway" }),
    ).toBeInTheDocument();
  });
});
