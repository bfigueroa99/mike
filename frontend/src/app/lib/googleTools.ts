import type { ConnectorApprovalItem } from "@mike/contracts";
import { t } from "@/app/lib/i18n";

type ToolText = { title: string; description: string };

/**
 * The Google tools as Settings, the approval card and the chat name them. The
 * server sends their English title and the description the model reads; the web
 * looks them up by tool name, so a tool of the same title in somebody else's
 * MCP connector keeps the words its server chose. googleTools.test.ts reads the
 * backend and fails on a tool without an entry.
 */
export const GOOGLE_TOOLS: ReadonlyMap<string, ToolText> = new Map([
    ["google_drive_search", {
        title: t("Search files"),
        description: t("Search your Google Drive by file name and text. With per-file access, Mike only sees the files it created and the ones you added."),
    }],
    ["google_drive_read_file", {
        title: t("Read file"),
        description: t("Read the text of a Google Drive file. Google Sheets includes only the first worksheet, and long texts are cut."),
    }],
    ["google_drive_list_recent", {
        title: t("List recent files"),
        description: t("List your most recently modified Google Drive files."),
    }],
    ["google_drive_create_file", {
        title: t("Create file"),
        description: t("Create a text file or a Google Doc from plain text, in My Drive or in the folder you choose."),
    }],
    ["google_drive_create_folder", {
        title: t("Create folder"),
        description: t("Create a folder in Google Drive, optionally inside a parent folder."),
    }],
    ["google_drive_update_file", {
        title: t("Rename or describe file"),
        description: t("Rename a Google Drive file or folder and/or update its description. Does not change its contents or sharing permissions."),
    }],
    ["google_drive_replace_file_content", {
        title: t("Replace file contents"),
        description: t("Replace ALL contents of a plain-text file or Google Doc. Google Doc formatting is replaced. Does not support PDF, Word, Sheets or Slides."),
    }],
    ["google_drive_move_file", {
        title: t("Move file"),
        description: t("Move a file or folder into a destination folder, removing its current parent. May change inherited access; review the destination."),
    }],
    ["google_drive_copy_file", {
        title: t("Copy file"),
        description: t("Copy a Google Drive file with a new name, optionally into a destination folder. Does not copy folders."),
    }],
    ["google_drive_trash_file", {
        title: t("Move to Trash"),
        description: t("Move a Google Drive file or folder to Trash. A trashed folder affects its contents. This does not permanently delete it; Google may automatically delete trashed files after its retention period."),
    }],
    ["google_drive_restore_file", {
        title: t("Restore from Trash"),
        description: t("Restore a Google Drive file or folder from Trash."),
    }],
    ["gmail_search", {
        title: t("Search email"),
        description: t("Search your email with Gmail's own search terms (from:, subject:, after:, etc.)."),
    }],
    ["gmail_read_message", {
        title: t("Read email"),
        description: t("Read message headers, body, and attachment metadata. Attachment bytes are not included. Text can be truncated."),
    }],
    ["gmail_read_thread", {
        title: t("Read email thread"),
        description: t("Read up to 20 messages of an email thread. Long texts are cut."),
    }],
    ["gmail_list_labels", {
        title: t("List labels"),
        description: t("List your mailbox labels."),
    }],
    ["gmail_list_drafts", {
        title: t("List drafts"),
        description: t("List your drafts, optionally with a Gmail search."),
    }],
    ["gmail_read_draft", {
        title: t("Read draft"),
        description: t("Read an existing draft."),
    }],
    ["gmail_send", {
        title: t("Send email"),
        description: t("Send a new plain-text email. No attachments."),
    }],
    ["gmail_save_draft", {
        title: t("Save draft"),
        description: t("Create a plain-text draft or replace an existing draft without attachments."),
    }],
    ["gmail_delete_draft", {
        title: t("Delete draft"),
        description: t("Delete a draft."),
    }],
    ["google_calendar_list_calendars", {
        title: t("List calendars"),
        description: t("List accessible calendars and their access roles."),
    }],
    ["google_calendar_list_events", {
        title: t("List events"),
        description: t("Search the events of one calendar between two dates. Recurring events are shown one by one."),
    }],
    ["google_calendar_read_event", {
        title: t("Read event"),
        description: t("Read one event, including its attendees."),
    }],
    ["google_calendar_create_event", {
        title: t("Create event"),
        description: t("Create a single event. Google notifies attendees."),
    }],
    ["google_calendar_update_event", {
        title: t("Update event"),
        description: t("Edit one event or occurrence, not an entire recurring series. New attendees replace all the previous ones. Google notifies attendees."),
    }],
    ["google_calendar_delete_event", {
        title: t("Delete event"),
        description: t("Delete one event or occurrence, not an entire recurring series. Google sends cancellation notifications to attendees."),
    }],
]);

/** The title of an action waiting for approval; an MCP connector's keeps its own words. */
export function approvalTitle(
    item: Pick<ConnectorApprovalItem, "binding" | "tool_name" | "title">,
): string {
    const google =
        item.binding.type === "google"
            ? GOOGLE_TOOLS.get(item.tool_name)
            : undefined;
    return google?.title ?? item.title;
}
