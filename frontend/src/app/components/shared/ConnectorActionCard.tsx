"use client";

import type { ConnectorApprovalItem } from "@mike/contracts";
import { ChevronRight } from "lucide-react";
import { approvalTitle } from "@/app/lib/googleTools";
import { t } from "@/app/lib/i18n";

// Readable labels for the argument names Mike's built-in connectors use.
// Anything else (for example an MCP server's own parameters) shows its key.
const labels: Record<string, string> = {
  to: t("To"),
  cc: t("Cc"),
  bcc: t("Bcc"),
  subject: t("Subject"),
  body: t("Message"),
  calendar_id: t("Calendar"),
  event_id: t("Event"),
  file_id: t("File"),
  parent_id: t("Destination folder"),
  file_type: t("File type"),
  content: t("New contents"),
  file: t("File"),
  destination: t("Destination folder"),
  name: t("Name"),
  draft_id: t("Draft"),
  message_id: t("Message"),
  summary: t("Title"),
  description: t("Description"),
  location: t("Location"),
  start: t("Start"),
  end: t("End (exclusive for all-day events)"),
  attendees: t("Attendees"),
  add_label_ids: t("Add labels"),
  remove_label_ids: t("Remove labels"),
  date: t("Date"),
  dateTime: t("Date and time"),
  timeZone: t("Time zone"),
  email: t("Email"),
};

function argumentLabel(key: string): string {
  return Object.hasOwn(labels, key) ? labels[key] : key;
}

function display(value: unknown): string {
  if (Array.isArray(value)) return value.map(display).join("\n");
  if (value && typeof value === "object")
    return Object.entries(value)
      .filter(([, nested]) => nested !== undefined && nested !== null)
      .map(([key, nested]) => `${argumentLabel(key)}: ${display(nested)}`)
      .join("\n");
  return String(value ?? "");
}

function consequenceNote(item: ConnectorApprovalItem): string | null {
  if (item.tool_name === "google_drive_replace_file_content")
    return t("This replaces all file contents with the text shown below. Existing Google Doc formatting is replaced.");
  if (item.tool_name === "google_drive_trash_file")
    return t("This moves the item to Google Drive Trash. Trashing a folder affects its contents.");
  if (item.tool_name === "google_drive_move_file")
    return t("Moving this item may change access inherited from its folder.");
  if (
    item.binding.type === "google" &&
    item.binding.provider === "google-calendar"
  )
    return t("Google will notify attendees of this change. Deleting an event sends cancellation notices.");
  if (item.tool_name === "gmail_delete_draft")
    return t("This deletes the draft. Review its contents before approving.");
  return null;
}

/**
 * The exact connector action waiting for approval: what runs, where, and as
 * whom. It renders for Google and MCP connectors alike; decisions are made by
 * the surface around it.
 */
export function ConnectorActionCard({ item }: { item: ConnectorApprovalItem }) {
  const note = consequenceNote(item);
  const title = approvalTitle(item);
  const args = Object.entries(item.arguments).filter(
    ([, value]) => value !== undefined && value !== null,
  );
  return (
    <article
      aria-label={t("{action} on {connector}", { action: title, connector: item.connector_name })}
      className="space-y-3 text-left"
    >
      <div>
        <h4 className="text-sm font-medium text-gray-900">{title}</h4>
        <p className="mt-0.5 text-xs text-gray-500 [overflow-wrap:anywhere]">
          {item.connector_name}
          {item.account ? ` · ${item.account}` : ""}
        </p>
        {item.requested_by && (
          <p className="mt-0.5 text-xs text-gray-500 [overflow-wrap:anywhere]">
            {t("Requested by subagent:")} {item.requested_by}
          </p>
        )}
      </div>
      {note && <p className="text-sm text-gray-700">{note}</p>}
      {args.length > 0 ? (
        <dl className="space-y-2 text-sm">
          {args.map(([key, value]) => (
            <div key={key}>
              <dt className="text-xs text-gray-500">{argumentLabel(key)}</dt>
              <dd className="whitespace-pre-wrap text-gray-800 [overflow-wrap:anywhere]">
                {display(value)}
              </dd>
            </div>
          ))}
        </dl>
      ) : (
        <p className="text-sm text-gray-500">{t("This action takes no details.")}</p>
      )}
      {item.before !== undefined && (
        <details className="group/approval-details">
          <summary className="flex w-fit cursor-pointer list-none items-center gap-1.5 rounded text-xs text-gray-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40 [&::-webkit-details-marker]:hidden">
            <ChevronRight
              aria-hidden="true"
              className="size-3 shrink-0 group-open/approval-details:rotate-90"
            />
            {t("Current item before this change")}
          </summary>
          <pre className="mt-2 max-h-60 overflow-auto whitespace-pre-wrap font-sans text-xs text-gray-700 [overflow-wrap:anywhere]">
            {display(item.before)}
          </pre>
        </details>
      )}
    </article>
  );
}
