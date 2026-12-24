import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { updateApiKey, updateApiKeyEnabled, azureEnabled } = vi.hoisted(() => ({
    updateApiKey: vi.fn(async () => true),
    updateApiKeyEnabled: vi.fn<(provider: string, enabled: boolean) => Promise<boolean>>(),
    azureEnabled: { value: true },
}));

// The page sends an organization's owners and admins to its own settings.
vi.mock("next/navigation", () => ({
    useRouter: () => ({ replace: vi.fn() }),
}));

vi.mock("@/app/components/popups/MfaVerificationPopup", () => ({
    MfaVerificationPopup: () => null,
    needsMfaVerification: vi.fn().mockResolvedValue(false),
}));
vi.mock("@/app/components/settings/RouterSettingsSection", () => ({
    RouterSettingsSection: ({ provider }: { provider: string }) => <div data-testid="model-selections">{provider}</div>,
}));

const notConfigured = { configured: false, source: null };

vi.mock("@/app/contexts/UserProfileContext", () => ({
    useUserProfile: () => ({
        profile: {
            apiKeys: {
                claude: notConfigured,
                gemini: notConfigured,
                openai: notConfigured,
                mistral: notConfigured,
                openrouter: notConfigured,
                vercel: notConfigured,
                "opencode-go": notConfigured,
                bedrock: notConfigured,
                azure: { configured: azureEnabled.value, enabled: azureEnabled.value, source: "user" },
                "azure-foundry": notConfigured,
                vertex: notConfigured,
                xai: notConfigured,
                custom: notConfigured,
                courtlistener: notConfigured,
            },
            apiKeySettings: { azure: { endpoint: "contoso-openai" } },
        },
        updateApiKey,
        updateApiKeyEnabled,
    }),
}));

import ByokPage from "./page";

describe("BYOK page cloud-platform keys", () => {
    beforeEach(() => {
        updateApiKey.mockClear();
        azureEnabled.value = true;
        updateApiKeyEnabled.mockReset().mockImplementation(async (_provider, enabled) => {
            azureEnabled.value = enabled;
            return true;
        });
    });

    it("saves a Bedrock key with its region", async () => {
        const user = userEvent.setup();
        render(<ByokPage />);
        await user.click(screen.getByRole("button", { name: "Agregar Amazon Bedrock" }));
        const bedrockSave = screen.getByRole("button", { name: "Guardar" });
        expect(bedrockSave.closest("footer")).not.toBeNull();
        expect(bedrockSave).toBeDisabled();

        await user.type(
            screen.getByLabelText("Clave de API de Amazon Bedrock"),
            "bedrock-key",
        );
        await user.type(screen.getByLabelText("Región de AWS"), "us-east-1");
        await user.click(bedrockSave);

        expect(updateApiKey).toHaveBeenCalledWith("bedrock", "bedrock-key", {
            region: "us-east-1",
        });
    });

    it("toggles a provider with a saved key without opening its modal or removing the key", async () => {
        const user = userEvent.setup();
        render(<ByokPage />);
        const toggle = screen.getByRole("switch", { name: "Proveedor Azure OpenAI" });
        expect(toggle).toBeChecked();
        expect(screen.queryByRole("switch", { name: "Proveedor OpenAI" })).not.toBeInTheDocument();
        await user.click(toggle);
        expect(updateApiKeyEnabled).toHaveBeenLastCalledWith("azure", false);
        expect(toggle).not.toBeChecked();
        // Switched off, the provider keeps its key and its place under Saved.
        expect(
            within(screen.getByRole("region", { name: "Proveedores guardados" })).getByRole("button", { name: "Administrar Azure OpenAI" }),
        ).toBeVisible();
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
        expect(updateApiKey).not.toHaveBeenCalled();
        await user.click(toggle);
        expect(updateApiKeyEnabled).toHaveBeenLastCalledWith("azure", true);
        expect(toggle).toBeChecked();
    });

    it("opens the provider from anywhere on its card, and offers the switch in the modal too", async () => {
        const user = userEvent.setup();
        render(<ByokPage />);
        const card = screen.getByRole("button", { name: "Administrar Azure OpenAI" });
        // The card itself is the target, not only its text.
        await user.click(card);
        const dialog = screen.getByRole("dialog", { name: "Azure OpenAI" });
        const modalToggle = within(dialog).getByRole("switch", { name: "Usar Azure OpenAI" });
        expect(modalToggle).toBeChecked();
        await user.click(modalToggle);
        expect(updateApiKeyEnabled).toHaveBeenLastCalledWith("azure", false);
        expect(modalToggle).not.toBeChecked();
        expect(dialog).toBeVisible();
        await user.keyboard("{Escape}");

        card.focus();
        await user.keyboard("{Enter}");
        expect(screen.getByRole("dialog", { name: "Azure OpenAI" })).toBeVisible();
        await user.keyboard("{Escape}");

        // A provider without a saved key has no switch, in the card or the modal.
        await user.click(screen.getByRole("button", { name: "Agregar OpenAI" }));
        expect(
            within(screen.getByRole("dialog", { name: "OpenAI" })).queryByRole("switch"),
        ).not.toBeInTheDocument();
    });

    it("offers an Add button on available providers that opens the provider", async () => {
        const user = userEvent.setup();
        render(<ByokPage />);
        const available = screen.getByRole("region", { name: "Proveedores disponibles" });
        expect(within(available).getAllByRole("button", { name: /^Agregar / })).toHaveLength(12);
        expect(
            within(screen.getByRole("region", { name: "Proveedores guardados" })).queryByRole("button", { name: /^Agregar / }),
        ).not.toBeInTheDocument();
        await user.click(within(available).getByRole("button", { name: "Agregar xAI" }));
        expect(screen.getByRole("dialog", { name: "xAI" })).toBeVisible();
        expect(screen.getByLabelText("Clave de API de xAI")).toBeVisible();
    });

    it("shows only the provider name on a card, like a connector card", () => {
        render(<ByokPage />);
        expect(screen.queryByText("No personal key")).not.toBeInTheDocument();
        expect(screen.queryByText("Personal key saved")).not.toBeInTheDocument();
    });

    it("retains the provider state and shows a retry message when the toggle fails", async () => {
        updateApiKeyEnabled.mockResolvedValueOnce(false);
        const user = userEvent.setup();
        render(<ByokPage />);
        await user.click(screen.getByRole("switch", { name: "Proveedor Azure OpenAI" }));
        expect(screen.getByRole("switch", { name: "Proveedor Azure OpenAI" })).toBeChecked();
        expect(await screen.findByText("No se pudo actualizar el proveedor. Inténtalo de nuevo.")).toBeVisible();
    });

    it("shows the saved Azure endpoint and changes it without a new key", async () => {
        const user = userEvent.setup();
        render(<ByokPage />);
        await user.click(screen.getByRole("button", { name: "Administrar Azure OpenAI" }));
        const endpoint = screen.getByLabelText(
            "Nombre del recurso o endpoint de Azure OpenAI",
        );
        expect(endpoint).toHaveValue("contoso-openai");

        await user.clear(endpoint);
        await user.type(endpoint, "https://contoso.openai.azure.com");
        const azureSave = screen.getByRole("button", { name: "Guardar" });
        await user.click(azureSave);

        expect(updateApiKey).toHaveBeenCalledWith("azure", null, {
            endpoint: "https://contoso.openai.azure.com",
        });
    });
    it("rejects a Vertex key that is not a service-account file, then saves one with its location", async () => {
        const user = userEvent.setup();
        render(<ByokPage />);
        await user.click(screen.getByRole("button", { name: "Agregar Google Vertex AI" }));
        const key = screen.getByLabelText("Clave de cuenta de servicio de Google Vertex AI");
        expect(screen.getByText("Clave de cuenta de servicio (JSON)")).toBeVisible();
        await user.type(key, "AIzaSy-not-a-key-file");
        await user.type(screen.getByLabelText("Ubicación de Vertex AI"), "US-Central1");
        const save = screen.getByRole("button", { name: "Guardar" });
        await user.click(save);
        expect(
            screen.getByText(/contenido completo de un archivo de clave de cuenta de servicio/),
        ).toBeVisible();
        expect(updateApiKey).not.toHaveBeenCalled();

        const serviceAccount = JSON.stringify({
            type: "service_account",
            project_id: "legal-prod",
            client_email: "mike@legal-prod.iam.gserviceaccount.com",
            private_key: "-----BEGIN PRIVATE KEY-----",
        });
        await user.clear(key);
        await user.click(key);
        await user.paste(serviceAccount);
        await user.click(save);
        expect(updateApiKey).toHaveBeenCalledWith("vertex", serviceAccount, {
            location: "us-central1",
        });
    });

    it("saves a custom endpoint key with its base URL and an xAI key on its own", async () => {
        const user = userEvent.setup();
        render(<ByokPage />);
        await user.click(
            screen.getByRole("button", { name: "Agregar Endpoint compatible con OpenAI" }),
        );
        await user.type(
            screen.getByLabelText("Clave de API del endpoint compatible con OpenAI"),
            "sk-custom",
        );
        const baseUrl = screen.getByLabelText("URL base");
        await user.type(baseUrl, "http://localhost:4000/v1");
        await user.click(screen.getByRole("button", { name: "Guardar" }));
        expect(screen.getByText(/URL base pública/)).toBeVisible();
        expect(updateApiKey).not.toHaveBeenCalled();
        await user.clear(baseUrl);
        await user.type(baseUrl, "https://llm.example.com/v1/");
        await user.click(screen.getByRole("button", { name: "Guardar" }));
        expect(updateApiKey).toHaveBeenCalledWith("custom", "sk-custom", {
            baseUrl: "https://llm.example.com/v1",
        });
        await user.keyboard("{Escape}");

        await user.click(screen.getByRole("button", { name: "Agregar xAI" }));
        expect(screen.queryByLabelText("URL base")).not.toBeInTheDocument();
        await user.type(screen.getByLabelText("Clave de API de xAI"), "xai-key");
        await user.click(screen.getByRole("button", { name: "Guardar" }));
        expect(updateApiKey).toHaveBeenCalledWith("xai", "xai-key", undefined);
        await user.keyboard("{Escape}");

        await user.click(screen.getByRole("button", { name: "Agregar Azure AI Foundry" }));
        await user.type(screen.getByLabelText("Clave de API de Azure AI Foundry"), "foundry-key");
        await user.type(
            screen.getByLabelText("Nombre del recurso o endpoint de Azure AI Foundry"),
            "contoso-foundry",
        );
        await user.click(screen.getByRole("button", { name: "Guardar" }));
        expect(updateApiKey).toHaveBeenCalledWith("azure-foundry", "foundry-key", {
            endpoint: "https://contoso-foundry.services.ai.azure.com",
        });
    });

    it("lists providers with a saved key as active and the rest as available", () => {
        render(<ByokPage />);
        const active = screen.getByRole("region", { name: "Proveedores guardados" });
        const available = screen.getByRole("region", { name: "Proveedores disponibles" });
        expect(
            within(active).getAllByRole("button", { name: /^Administrar / }),
        ).toHaveLength(1);
        expect(
            within(active).getByRole("button", { name: "Administrar Azure OpenAI" }),
        ).toBeVisible();
        expect(
            within(available).getAllByRole("button", { name: /^Agregar / }),
        ).toHaveLength(12);
        expect(
            within(available).queryByRole("button", { name: "Administrar Azure OpenAI" }),
        ).not.toBeInTheDocument();
    });

    it("keeps a switched-off provider in the active section", () => {
        azureEnabled.value = false;
        render(<ByokPage />);
        expect(
            within(
                screen.getByRole("region", { name: "Proveedores guardados" }),
            ).getByRole("button", { name: "Administrar Azure OpenAI" }),
        ).toBeVisible();
    });

    it("keeps the modal open when clearing the key fails", async () => {
        updateApiKey.mockResolvedValueOnce(false);
        const user = userEvent.setup();
        render(<ByokPage />);
        await user.click(screen.getByRole("button", { name: "Administrar Azure OpenAI" }));
        await user.click(screen.getByRole("button", { name: "Borrar" }));
        expect(screen.getByRole("dialog", { name: "Azure OpenAI" })).toBeVisible();
    });

    it("shows provider cards and opens only the selected provider's fields", async () => {
        const user = userEvent.setup();
        render(<ByokPage />);
        // Only a saved provider's card opens as a whole; the rest open from Add.
        expect(screen.getAllByRole("button", { name: /^Administrar / })).toHaveLength(1);
        expect(screen.getAllByRole("button", { name: /^Agregar / })).toHaveLength(12);
        expect(screen.queryByLabelText("Clave de API de OpenAI")).not.toBeInTheDocument();
        await user.click(screen.getByRole("button", { name: "Agregar OpenAI" }));
        expect(screen.getByRole("dialog", { name: "OpenAI" })).toBeVisible();
        expect(screen.getByLabelText("Clave de API de OpenAI")).toBeVisible();
        expect(screen.queryByLabelText("Clave de API de Amazon Bedrock")).not.toBeInTheDocument();
        expect(screen.queryByTestId("model-selections")).not.toBeInTheDocument();
        await user.keyboard("{Escape}");
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    it("shows only the configured provider's model selections in its modal", async () => {
        const user = userEvent.setup();
        render(<ByokPage />);
        expect(screen.queryByTestId("model-selections")).not.toBeInTheDocument();
        await user.click(screen.getByRole("button", { name: "Administrar Azure OpenAI" }));
        expect(screen.getByTestId("model-selections")).toHaveTextContent("azure");
        const clear = screen.getByRole("button", { name: "Borrar" });
        expect(clear.closest("footer")).not.toBeNull();
        await user.click(clear);
        expect(updateApiKey).toHaveBeenCalledWith("azure", null);
        // Clearing the key closes the modal.
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
        await user.click(screen.getByRole("button", { name: "Agregar Amazon Bedrock" }));
        expect(screen.queryByTestId("model-selections")).not.toBeInTheDocument();
        expect(screen.queryByRole("button", { name: "Borrar" })).not.toBeInTheDocument();
    });

});
