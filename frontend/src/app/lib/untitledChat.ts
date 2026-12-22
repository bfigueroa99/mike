// The untitled-chat placeholder is stored in English and shown translated: a
// translation never changes what is saved (docs/interface-language.md).
import { t } from "@/app/lib/i18n";

export const UNTITLED_CHAT = "Untitled chat";
/** The title a chat is saved with when its first message is empty (useAssistantChat). */
export const NEW_CHAT = "New Chat";

/** The title to show for a chat: a stored placeholder, or none, reads translated. */
export function chatTitleForDisplay(
    title: string | null | undefined,
    whenMissing: "untitled" | "new" = "untitled",
): string {
    if (title === UNTITLED_CHAT) return t("Untitled chat");
    if (title === NEW_CHAT) return t("New Chat");
    if (title == null) return whenMissing === "new" ? t("New Chat") : t("Untitled chat");
    return title;
}

/** The value to pre-fill a rename field with. */
export function chatTitleForEditing(title: string | null | undefined): string {
    const trimmed = title?.trim();
    return trimmed && trimmed !== UNTITLED_CHAT ? trimmed : t("Untitled chat");
}

/** The title to save: the translated placeholder, left unchanged, saves as stored before. */
export function chatTitleToStore(input: string): string {
    return input === t("Untitled chat") ? UNTITLED_CHAT : input;
}
