import { words, type SettingsSearchEntry } from "@/app/lib/settingsSearch";
import { t } from "@/app/lib/i18n";

/**
 * The search index over an organization's own settings (Organization
 * Settings, or the Organization page for a member), in the same shape as a person's
 * Settings so the same search drives both. `tabId` is the section's id in
 * the organization's settings; entries on a section the caller is not
 * offered are left out by the caller.
 */
export function organizationSettingsSearchEntries(
    orgId: string,
): SettingsSearchEntry[] {
    const root = `/organizations/${orgId}/settings`;
    return [
        // General
        {
            id: "org-general-details",
            tabId: "general",
            tab: t("General"),
            title: t("Organization name and logo"),
            description: t("The organization's name, and the logo shown in the sidebar."),
            keywords: words(
                t("name, rename, logo, image, picture, brand, branding, icon, details, upload logo"),
            ),
            href: `${root}/general#org-general-details`,
        },
        {
            id: "org-general-membership",
            tabId: "general",
            tab: t("General"),
            title: t("Your membership"),
            description: t("Your role in the organization, and leaving it."),
            keywords: words(
                t("role, my role, leave, leave organization, quit, exit, membership"),
            ),
            href: `${root}/general#org-general-membership`,
        },
        {
            id: "org-general-delete",
            tabId: "general",
            tab: t("General"),
            title: t("Delete organization"),
            description: t("Delete the organization; owners can restore it within 30 days."),
            keywords: words(
                t("delete, remove, close, shut down, danger, restore, recover"),
            ),
            href: `${root}/general#org-general-delete`,
        },
        // Members
        {
            id: "org-members",
            tabId: "members",
            tab: t("Members"),
            title: t("Members"),
            description: t("Everyone in the organization, their roles, and inviting more people."),
            keywords: words(
                t("people, users, team, roster, invite, invitation, add member, role, admin, owner, remove member, permissions"),
            ),
            href: `${root}/members`,
        },
        {
            id: "org-members-departed",
            tabId: "members",
            tab: t("Members"),
            title: t("Departed members"),
            description: t("People who have left, and the work they left behind."),
            keywords: words(
                t("former, left, removed, offboarding, reassign, transfer, successor"),
            ),
            href: `${root}/members?view=departed`,
        },
        // Usage
        {
            id: "org-usage",
            tabId: "usage",
            tab: t("Usage"),
            title: t("Usage"),
            description: t("Requests and tokens by day, model, provider, feature and member, with estimates at list price."),
            keywords: words(
                t("usage, api usage, tokens, requests, cost, costs, spend, spending, price, list price, estimate, how much, consumption, metering, statistics, stats, by member, by model, by provider, daily"),
            ),
            href: `${root}/usage#api-key-usage`,
        },
        // Audit log
        {
            id: "org-audit",
            tabId: "audit",
            tab: t("Audit log"),
            title: t("Audit log"),
            description: t("A record of what members have done in the organization."),
            keywords: words(
                t("activity, history, log, events, compliance, who did what, trail, security"),
            ),
            href: `${root}/audit`,
        },
        // API Keys
        {
            id: "org-providers",
            tabId: "providers",
            tab: t("API Keys"),
            title: t("Organization providers"),
            description: t("The model provider keys everyone's work in the organization runs on."),
            keywords: words(
                t("byok, bring your own keys, api key, api keys, key, keys, token, secret, credentials, provider, providers, model provider, anthropic, claude, openai, gpt, gemini, google, mistral, xai, bedrock, azure, vertex, openrouter, custom endpoint, no models, missing key"),
            ),
            href: `${root}/providers`,
        },
        // Privacy & Data
        {
            id: "org-privacy-members",
            tabId: "privacy-data",
            tab: t("Privacy & Data"),
            title: t("Members' data"),
            description: t("Whether members may export their data or delete it in bulk."),
            keywords: words(
                t("export, download, bulk delete, data, gdpr, privacy, allow export"),
            ),
            href: `${root}/privacy-data#org-privacy-members`,
        },
        {
            id: "org-privacy-departed",
            tabId: "privacy-data",
            tab: t("Privacy & Data"),
            title: t("Work left by departed members"),
            description: t("What happens to the work of people who leave."),
            keywords: words(
                t("departed, former, left, retention, reassign, orphaned"),
            ),
            href: `${root}/privacy-data#org-privacy-departed`,
        },
        {
            id: "org-privacy-delete",
            tabId: "privacy-data",
            tab: t("Privacy & Data"),
            title: t("Delete data"),
            description: t("Delete all of the organization's chats, reviews, projects, playbooks or memory."),
            keywords: words(
                t("delete, erase, purge, wipe, clear, chats, tabular reviews, projects, playbooks, memory, retention"),
            ),
            href: `${root}/privacy-data#org-privacy-delete`,
        },
    ];
}
