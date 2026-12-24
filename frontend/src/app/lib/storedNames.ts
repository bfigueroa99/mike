// The names the server gives to what nobody named are stored in English and
// shown translated: a translation never changes what is saved
// (docs/interface-language.md). Chats have their own rules (untitledChat.ts).
import { t } from "@/app/lib/i18n";

const STORED_NAMES: ReadonlyMap<string, string> = new Map([
    ["Untitled", t("Untitled")],
    ["Untitled document", t("Untitled document")],
    ["Untitled document.docx", `${t("Untitled document")}.docx`],
    ["Untitled playbook", t("Untitled playbook")],
    ["Unknown folder", t("Unknown folder")],
]);

/** The name to show for a document, a playbook or a review's row. */
export function nameForDisplay(name: string): string {
    return STORED_NAMES.get(name) ?? name;
}
