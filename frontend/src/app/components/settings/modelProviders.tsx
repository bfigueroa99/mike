import Image from "next/image";
import { Plug, type LucideIcon } from "lucide-react";
import type { ApiKeyProvider } from "@/app/lib/mikeApi";
import { t } from "@/app/lib/i18n";

// The model providers a key can be saved for, in the order they are listed.
// Shared by a person's API Keys page and an organization's Model
// Providers tab, so the two always offer the same providers under the same
// names.

export type ModelApiKeyField = {
    provider: ApiKeyProvider;
    name: string;
    /** A vendored provider logo, or a Lucide icon where there is no brand. */
    logo?: string;
    icon?: LucideIcon;
    label: string;
    keyLabel?: string;
};

const apiKeyLabel = (name: string) => t("{name} API Key", { name });

export const MODEL_API_KEY_FIELDS: readonly ModelApiKeyField[] = [
    {
        provider: "claude",
        name: "Anthropic (Claude)",
        logo: "anthropic",
        label: apiKeyLabel("Anthropic (Claude)"),
    },
    {
        provider: "gemini",
        name: "Google (Gemini)",
        logo: "gemini-color",
        label: apiKeyLabel("Google (Gemini)"),
    },
    {
        provider: "openai",
        name: "OpenAI",
        logo: "openai",
        label: apiKeyLabel("OpenAI"),
    },
    {
        provider: "mistral",
        name: "Mistral AI",
        logo: "mistral-color",
        label: apiKeyLabel("Mistral AI"),
    },
    {
        provider: "xai",
        name: "xAI",
        logo: "xai",
        label: apiKeyLabel("xAI"),
    },
    {
        provider: "bedrock",
        name: "Amazon Bedrock",
        logo: "bedrock-color",
        label: apiKeyLabel("Amazon Bedrock"),
    },
    {
        provider: "azure",
        name: "Azure OpenAI",
        logo: "azure-color",
        label: apiKeyLabel("Azure OpenAI"),
    },
    {
        provider: "azure-foundry",
        name: "Azure AI Foundry",
        logo: "azureai-color",
        label: apiKeyLabel("Azure AI Foundry"),
    },
    {
        provider: "vertex",
        name: "Google Vertex AI",
        logo: "vertexai-color",
        label: t("Google Vertex AI service-account key"),
        keyLabel: t("Service-account key (JSON)"),
    },
    {
        provider: "openrouter",
        name: "OpenRouter",
        logo: "openrouter-color",
        label: apiKeyLabel("OpenRouter"),
    },
    {
        provider: "vercel",
        name: "Vercel AI Gateway",
        logo: "vercel",
        label: apiKeyLabel("Vercel AI Gateway"),
    },
    {
        provider: "opencode-go",
        name: "OpenCode Go",
        logo: "opencode",
        label: apiKeyLabel("OpenCode Go"),
    },
    {
        provider: "custom",
        name: t("OpenAI-compatible endpoint"),
        icon: Plug,
        label: t("OpenAI-compatible endpoint API key"),
    },
];

/** A provider's logo, or a pulsing stand-in while its state is loading. */
export function ModelProviderIcon({
    field,
    loading = false,
    size = "md",
}: {
    field: ModelApiKeyField;
    loading?: boolean;
    /** "md" for a provider's card; "sm" beside its name in a menu row. */
    size?: "md" | "sm";
}) {
    const small = size === "sm";
    if (loading)
        return (
            <span
                className={`animate-pulse bg-gray-200 ${small ? "h-4 w-4 rounded" : "h-7 w-7 rounded-lg"}`}
            />
        );
    const Icon = field.icon;
    if (Icon)
        return (
            <Icon
                aria-hidden="true"
                className={`text-gray-500 ${small ? "h-4 w-4" : "h-6 w-6"}`}
            />
        );
    const pixels = small ? 16 : 28;
    return (
        <Image
            src={`/icons/providers/${field.logo}.svg`}
            alt=""
            width={pixels}
            height={pixels}
            className={field.logo?.endsWith("-color") ? "" : "dark:invert"}
        />
    );
}
