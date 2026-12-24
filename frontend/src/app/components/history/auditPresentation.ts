import type { AuditEvent, OrgPrivateContentKind } from "@/app/lib/mikeApi";
import { PERSONAL_WORKSPACE_LABEL } from "@/app/contexts/WorkspaceContext";
import { nameForDisplay } from "@/app/lib/storedNames";
import { chatTitleForDisplay } from "@/app/lib/untitledChat";
import { t } from "@/app/lib/i18n";

/**
 * The workspace a personal activity row happened in: Personal, or its
 * organization by current name. An organization whose name is no longer
 * available is still named as one rather than passed off as Personal.
 */
export function auditWorkspace(event: AuditEvent): string {
  if (!event.org_id) return PERSONAL_WORKSPACE_LABEL;
  return event.org_name?.trim() || t("Organization");
}

export interface AuditPrivateAccess {
  kind: OrgPrivateContentKind;
  item_id: string;
  has_access: boolean;
}

/** Only organization audit responses contain this server-derived descriptor. */
export function auditPrivateAccess(
  event: AuditEvent,
): AuditPrivateAccess | null {
  const value = event.detail?.private_content_access;
  if (!event.org_id || !value || typeof value !== "object") return null;
  const access = value as Record<string, unknown>;
  if (
    !["project", "workflow", "chat", "tabular_review", "document"].includes(
      String(access.kind),
    ) ||
    typeof access.item_id !== "string" ||
    !access.item_id ||
    typeof access.has_access !== "boolean"
  )
    return null;
  return access as unknown as AuditPrivateAccess;
}

export const ACTION_LABELS: Record<string, string> = {
  "org.private_content.permission_changed":
    t("Private content permission changed"),
  "org.private_content.opened": t("Private content accessed"),
  "org.private_content.closed": t("Private content access ended"),
  "org.api_key.saved": t("Provider key saved"),
  "org.api_key.removed": t("Provider key removed"),
  "org.api_key.enabled": t("Provider key enabled"),
  "org.api_key.disabled": t("Provider key disabled"),
  "org.personal_api_keys.allowed": t("Personal keys allowed"),
  "org.personal_api_keys.blocked": t("Personal keys blocked"),
  "org.member_exports.allowed": t("Member exports allowed"),
  "org.member_exports.blocked": t("Member exports turned off"),
  "org.member_deletes.allowed": t("Member data deletion allowed"),
  "org.member_deletes.blocked": t("Member data deletion turned off"),
  "org.preferences.updated": t("Workspace preferences updated"),
  "org.created": t("Organization created"),
  "org.deleted": t("Organization deleted"),
  "org.restored": t("Organization restored"),
  "org.purged": t("Organization permanently deleted"),
  "org.invite.created": t("Invitation sent"),
  "org.invite.accepted": t("Invitation accepted"),
  "org.invite.declined": t("Invitation declined"),
  "org.invite.cancelled": t("Invitation cancelled"),
  "org.invite.resent": t("Invitation resent"),
  "org.member.role_changed": t("Member role changed"),
  "org.logo.updated": t("Logo updated"),
  "org.logo.removed": t("Logo removed"),
  "org.router_models.updated": t("Models updated"),
  "org.departure.item.transferred": t("Departed work transferred"),
  "org.departure.item.archived": t("Departed work archived"),
  "org.departure.item.recovered": t("Departed work recovered"),
  "org.departure.item.deleted": t("Departed work deleted"),
  "org.departure.item.expired": t("Departed work expired"),
  "org.departure.member.departed": t("Member departed"),
  "org.member.removed": t("Member removed"),
  "org.member.left": t("Member left"),
  "org.data.deleted": t("Organization data deleted"),
  "chat.message": t("Chat message sent"),
  "document.uploaded": t("Document uploaded"),
  "document.generated": t("Document generated"),
  "document.edited": t("Document edited"),
  "workflow.applied": t("Workflow applied"),
  "tabular.created": t("Review created"),
  "tabular.generated": t("Review run completed"),
  "playbook.created": t("Playbook created"),
  "playbook.imported": t("Playbook imported"),
  "playbook.replaced": t("Playbook replaced"),
  "playbook.deleted": t("Playbook deleted"),
  "playbook.run": t("Playbook review run"),
  "playbook.run.deleted": t("Playbook run deleted"),
  "export.chats": t("Chats exported"),
  "export.account": t("Account data exported"),
  "export.tabular": t("Review exported"),
  "export.memory": t("Memory exported"),
};

export const SURFACE_LABELS: Record<string, string> = {
  assistant: t("Assistant"),
  project: t("Project"),
  word: t("Word add-in"),
  tabular: t("Tabular"),
  playbooks: t("Playbooks"),
  workflows: t("Workflows"),
  account: t("Account"),
  organization: t("Organization"),
};

/** Recorded values shown on their own: roles, item kinds and statuses. */
const VALUE_LABELS: Record<string, string> = {
  owner: t("Owner"),
  admin: t("Admin"),
  member: t("Member"),
  item: t("Item"),
  project: t("Project"),
  workflow: t("Workflow"),
  chat: t("Chat"),
  tabular_review: t("Tabular Review"),
  document: t("Document"),
  playbook: t("Playbook"),
  playbook_run: t("Playbook run"),
  completed: t("Completed"),
  cancelled: t("Cancelled"),
  failed: t("Failed"),
};

/** The text a person reads for a recorded value. */
export function auditLabel(value: string): string {
  return Object.hasOwn(VALUE_LABELS, value)
    ? VALUE_LABELS[value]
    : titleCase(value);
}

function titleCase(value: string): string {
  return value
    .replace(/[_.]/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export function auditAction(event: AuditEvent): string {
  const label = ACTION_LABELS[event.action] ?? auditLabel(event.action);
  // Failed or cancelled operations must not read as successful changes.
  if (event.status === "completed") return label;
  const operations: Record<string, string> = {
    "chat.message": t("Chat message"),
    "document.uploaded": t("Document upload"),
    "document.generated": t("Document generation"),
    "document.edited": t("Document edit"),
    "workflow.applied": t("Workflow application"),
    "tabular.created": t("Review creation"),
    "tabular.generated": t("Review run"),
    "playbook.created": t("Playbook creation"),
    "playbook.imported": t("Playbook import"),
    "playbook.replaced": t("Playbook replacement"),
    "playbook.deleted": t("Playbook deletion"),
    "playbook.run": t("Playbook review"),
    "playbook.run.deleted": t("Playbook run deletion"),
    "export.chats": t("Chat export"),
    "export.account": t("Account export"),
    "export.tabular": t("Review export"),
    "export.memory": t("Memory export"),
  };
  return operations[event.action] ?? label;
}

function detailText(event: AuditEvent, key: string): string | null {
  const value = event.detail?.[key];
  return typeof value === "string" && value.trim() ? value : null;
}

/** True when nobody is recorded because the change ran on its own. */
export function auditActorIsSystem(event: AuditEvent): boolean {
  return (
    !event.user_display_name &&
    !event.user_email &&
    (event.action === "org.purged" ||
      event.action === "org.departure.item.expired")
  );
}

export function auditActor(event: AuditEvent): string {
  return (
    event.user_display_name ||
    event.user_email ||
    (auditActorIsSystem(event) ? t("System") : t("Unknown user"))
  );
}

/** What a person reads for each subject `type`; the type itself never changes. */
const SUBJECT_LABELS: Record<string, string> = {
  Item: t("Item"),
  Recipient: t("Recipient"),
  Member: t("Member"),
  Provider: t("Provider"),
  Organization: t("Organization"),
  Document: t("Document"),
  Chat: t("Chat"),
  Chats: t("Chats"),
  Project: t("Project"),
  Workflow: t("Workflow"),
  Review: t("Review"),
  "Tabular Review": t("Tabular Review"),
  Playbook: t("Playbook"),
  "Playbook run": t("Playbook run"),
  "Playbook Run": t("Playbook run"),
  Account: t("Account"),
  Memory: t("Memory"),
};

export function auditSubject(event: AuditEvent) {
  const action = event.action;
  let type = "Item";
  if (action.startsWith("org.invite.")) type = "Recipient";
  else if (action === "org.private_content.permission_changed") type = "Member";
  else if (action.startsWith("org.private_content."))
    type = titleCase(detailText(event, "kind") ?? "item");
  else if (
    action.startsWith("org.member.") ||
    action === "org.departure.member.departed"
  )
    type = "Member";
  else if (
    action.startsWith("org.api_key.") ||
    action === "org.router_models.updated"
  )
    type = "Provider";
  else if (action.startsWith("org.departure.item."))
    type = titleCase(detailText(event, "kind") ?? "item");
  else if (action.startsWith("org.")) type = "Organization";
  else if (action.startsWith("document.")) type = "Document";
  else if (action.startsWith("chat.")) type = "Chat";
  else if (action.startsWith("workflow.")) type = "Workflow";
  else if (action.startsWith("tabular.") || action === "export.tabular")
    type = "Review";
  else if (action.startsWith("playbook.run")) type = "Playbook run";
  else if (action.startsWith("playbook.")) type = "Playbook";
  else if (action === "export.chats") type = "Chats";
  else if (action === "export.account") type = "Account";
  else if (action === "export.memory") type = "Memory";

  const title = event.title?.trim();
  // Some older member events stored a UUID in title. Keep identifiers in
  // technical details, not where a person's name or email is expected.
  const isId =
    title && /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(title);
  const recordedName =
    title && !isId
      ? nameForDisplay(chatTitleForDisplay(title))
      : (detailText(event, "target_email") ??
        (type === "Provider" ? detailText(event, "provider") : null));
  const name = ["Member", "Recipient"].includes(type)
    ? event.affected_user_display_name?.trim() || recordedName
    : recordedName;
  const context = [
    detailText(event, "organization_name") ?? detailText(event, "org_name"),
    detailText(event, "project_name"),
  ].filter((value): value is string => Boolean(value));
  if (!context.length && event.surface)
    context.push(SURFACE_LABELS[event.surface] ?? auditLabel(event.surface));
  return {
    type,
    typeLabel: SUBJECT_LABELS[type] ?? type,
    name: name ?? "-",
    context: [...new Set(context)].join(" · "),
  };
}

/** Retain the recorded email for identity tooltips and stable monogram colors. */
export function auditSubjectEmail(event: AuditEvent): string | null {
  if (!["Member", "Recipient"].includes(auditSubject(event).type)) return null;
  const email = (detailText(event, "target_email") ?? event.title)?.trim();
  return email && /^[^\s@]+@[^\s@]+$/.test(email) ? email : null;
}

export function auditTimestamp(value: string, exact = false): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return t("Date unavailable");
  return date.toLocaleString(t.locale, {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    ...(exact ? ({ second: "2-digit", timeZoneName: "short" } as const) : {}),
  });
}

/** `access` marks the row the event modal replaces with its own. */
export type AuditDetailField = { label: string; value: string; key?: "access" };

export function auditDetailFields(event: AuditEvent): AuditDetailField[] {
  const fields: AuditDetailField[] = [];
  const detail = event.detail ?? {};
  const add = (label: string, value: unknown) => {
    if (typeof value === "string" && value.trim())
      fields.push({ label, value });
    else if (typeof value === "number" && Number.isFinite(value))
      fields.push({ label, value: String(value) });
    else if (typeof value === "boolean")
      fields.push({ label, value: value ? t("Yes") : t("No") });
  };
  const role = detailText(event, "role");
  const previous = detailText(event, "previous_role");
  if (event.action === "org.member.role_changed") {
    if (previous && role)
      add(
        event.status === "completed" ? t("Role") : t("Requested role change"),
        `${auditLabel(previous)} → ${auditLabel(role)}`,
      );
    else if (role) add(t("Role"), auditLabel(role));
    else if (previous) add(t("Previous role"), auditLabel(previous));
  } else if (event.action.startsWith("org.invite.") && role)
    add(t("Invited role"), auditLabel(role));
  else if (previous) add(t("Previous role"), auditLabel(previous));
  if (
    event.action.startsWith("org.departure.") ||
    event.action.startsWith("org.member.")
  ) {
    add(t("Items transferred"), detail.transferred);
    add(t("Items archived"), detail.archived);
  }
  if (event.action === "org.router_models.updated")
    add(t("Models available"), detail.model_count);
  if (
    event.action.startsWith("org.api_key.") ||
    event.action === "org.private_content.permission_changed"
  )
    add(t("Enabled"), detail.enabled);
  if (event.action === "org.private_content.opened") fields.push({ key: "access", label: t("Access"), value: t("Read-only") });
  const purgeAfter = detailText(event, "purge_after");
  if (purgeAfter && !Number.isNaN(new Date(purgeAfter).getTime()))
    add(t("Scheduled deletion"), auditTimestamp(purgeAfter, true));
  if (event.action.startsWith("export.")) {
    add(t("Format"), detail.format);
    add(t("Documents exported"), detail.document_count);
    add(t("Chats exported"), detail.chat_count);
  }
  return fields;
}

const UNNAMED_SUBJECTS: Record<string, string> = {
  Member: t("the member"),
  Recipient: t("the recipient"),
  Document: t("the document"),
};

/** One sentence for the event. "You" needs its own sentences: Spanish conjugates the verb. */
export function auditSummary(event: AuditEvent, personal: boolean): string {
  const actor = auditActor(event);
  const action = auditAction(event);
  const subject = auditSubject(event);
  if (event.status === "failed") return t("{action} failed.", { action });
  if (event.status === "cancelled")
    return t("{action} was cancelled.", { action });
  if (event.status !== "completed")
    return t("{action} is {status}.", { action, status: event.status });
  const name =
    subject.name === "-"
      ? (UNNAMED_SUBJECTS[subject.type] ?? subject.typeLabel)
      : subject.name;
  switch (event.action) {
    case "org.member.role_changed":
      return personal
        ? t("You changed the organization role for {name}.", { name })
        : t("{actor} changed the organization role for {name}.", {
            actor,
            name,
          });
    case "org.invite.created":
      return personal
        ? t("You invited {name}.", { name })
        : t("{actor} invited {name}.", { actor, name });
    case "org.invite.resent":
      return personal
        ? t("You resent an invitation to {name}.", { name })
        : t("{actor} resent an invitation to {name}.", { actor, name });
    case "document.uploaded":
      return personal
        ? t("You uploaded {name}.", { name })
        : t("{actor} uploaded {name}.", { actor, name });
    case "document.edited":
      return personal
        ? t("You edited {name}.", { name })
        : t("{actor} edited {name}.", { actor, name });
    case "document.generated":
      return personal
        ? t("You generated {name}.", { name })
        : t("{actor} generated {name}.", { actor, name });
    default:
      return personal
        ? t("{action} by you", { action })
        : t("{action} by {actor}", { action, actor });
  }
}

export function auditDestination(
  event: AuditEvent,
): { href: string; label: string } | null {
  if (event.review_id)
    return {
      href: `/tabular-reviews/${encodeURIComponent(event.review_id)}`,
      label: t("Open review"),
    };
  if (event.chat_id && event.surface !== "word")
    return {
      href: event.project_id
        ? `/projects/${encodeURIComponent(event.project_id)}/assistant/chat/${encodeURIComponent(event.chat_id)}`
        : `/assistant/chat/${encodeURIComponent(event.chat_id)}`,
      label: t("Open chat"),
    };
  if (event.project_id)
    return {
      href: `/projects/${encodeURIComponent(event.project_id)}`,
      label: t("Open project"),
    };
  const access = auditPrivateAccess(event);
  if (access && ["project", "chat", "tabular_review"].includes(access.kind)) {
    const target = {
      project: { path: "/projects/", label: t("Open project") },
      chat: { path: "/assistant/chat/", label: t("Open chat") },
      tabular_review: { path: "/tabular-reviews/", label: t("Open review") },
    }[access.kind as "project" | "chat" | "tabular_review"];
    return {
      href: `${target.path}${encodeURIComponent(access.item_id)}`,
      label: target.label,
    };
  }
  return null;
}
