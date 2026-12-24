import { describe, expect, it } from "vitest";
import type { AuditEvent } from "@/app/lib/mikeApi";
import {
  auditAction,
  auditActor,
  auditActorIsSystem,
  auditDestination,
  auditDetailFields,
  auditLabel,
  auditSubject,
  auditSubjectEmail,
  auditSummary,
  auditTimestamp,
  auditWorkspace,
} from "./auditPresentation";

const event: AuditEvent = {
  id: "event",
  action: "org.member.role_changed",
  title: "jamie@example.com",
  status: "completed",
  created_at: "2026-10-14T02:42:00Z",
  user_display_name: "Alex Chen",
  user_email: "alex@example.com",
  surface: "organization",
  project_id: null,
  chat_id: null,
  document_id: null,
  review_id: null,
  model: null,
  detail: {
    previous_role: "member",
    role: "admin",
    target_user_id: "target-id",
  },
};

describe("audit event presentation", () => {
  it("names the workspace a personal activity row happened in", () => {
    expect(auditWorkspace({ ...event, org_id: null })).toBe("Personal");
    expect(auditWorkspace({ ...event, org_id: "org-a", org_name: " Acme LLP " })).toBe("Acme LLP");
    // A purged organization is still an organization, never Personal.
    expect(auditWorkspace({ ...event, org_id: "org-a", org_name: null })).toBe("Organización");
  });

  it.each(["org.member.role_changed", "org.invite.created", "org.private_content.permission_changed"])("prefers the affected person's name for %s and retains the recorded email", (action) => {
    const named = { ...event, action, affected_user_display_name: " Jamie Morgan " };
    expect(auditSubject(named).name).toBe("Jamie Morgan");
    expect(auditSubjectEmail(named)).toBe("jamie@example.com");
    expect(auditSubject({ ...named, affected_user_display_name: " " }).name).toBe("jamie@example.com");
  });
  it("never replaces an affected document's title with a person's name", () => {
    const document = { ...event, action: "document.edited", title: "NDA.docx", affected_user_display_name: "Jamie Morgan" };
    expect(auditSubject(document).name).toBe("NDA.docx");
    expect(auditSubjectEmail(document)).toBeNull();
  });
  it.each([
    ["Untitled document", "Documento sin título"],
    ["New Chat", "Chat nuevo"],
  ])("shows the stored default %s in Spanish", (title, shown) => {
    expect(auditSubject({ ...event, action: "document.edited", title }).name).toBe(shown);
  });
  it("distinguishes the actor, affected member, and recorded role change", () => {
    expect(auditActor(event)).toBe("Alex Chen");
    expect(auditSubject(event)).toEqual({
      type: "Member",
      typeLabel: "Miembro",
      name: "jamie@example.com",
      context: "Organización",
    });
    expect(auditDetailFields(event)).toEqual([
      { label: "Rol", value: "Miembro → Administrador" },
    ]);
    expect(auditSummary(event, false)).toBe(
      "Alex Chen cambió el rol de jamie@example.com en la organización.",
    );
    expect(auditSummary(event, true)).toMatch(/^Cambiaste/);
  });
  it("does not invent previous values or expose identifiers as names", () => {
    expect(auditDetailFields({ ...event, detail: { role: "admin" } })).toEqual([
      { label: "Rol", value: "Administrador" },
    ]);
    expect(
      auditSubject({
        ...event,
        title: "00000000-0000-4000-8000-000000000001",
        detail: {},
      }).name,
    ).toBe("-");
    expect(auditSubject({ ...event, title: null, detail: null }).name).toBe(
      "-",
    );
    expect(
      auditDestination({ ...event, title: null, detail: null }),
    ).toBeNull();
  });
  it("presents invitation recipients and invited roles", () => {
    const invite = {
      ...event,
      action: "org.invite.created",
      detail: { role: "member" },
    };
    expect(auditAction(invite)).toBe("Invitación enviada");
    expect(auditSubject(invite).typeLabel).toBe("Destinatario");
    expect(auditDetailFields(invite)).toEqual([
      { label: "Rol de la invitación", value: "Miembro" },
    ]);
  });
  it("uses recorded context without loading private project names", () => {
    expect(
      auditSubject({
        ...event,
        action: "document.uploaded",
        title: "NDA.docx",
        detail: { project_name: "Acquisition", organization_name: "Acme" },
      }),
    ).toEqual({
      type: "Document",
      typeLabel: "Documento",
      name: "NDA.docx",
      context: "Acme · Acquisition",
    });
  });
  it("labels playbook activity like the other surfaces instead of generating labels", () => {
    const run = {
      ...event,
      action: "playbook.run",
      title: "negotiation-guide",
      surface: "playbooks",
      detail: { playbook_id: "pb-1", run_id: "run-1", scope: "full" },
    };
    expect(auditAction(run)).toBe("Revisión con manual ejecutada");
    expect(auditSubject(run).typeLabel).toBe("Ejecución de manual");
    expect(auditSubject({ ...run, action: "playbook.replaced" }).typeLabel).toBe(
      "Manual",
    );
    const failed = { ...run, status: "failed" };
    expect(auditAction(failed)).toBe("Revisión con manual");
    expect(auditSummary(failed, false)).toBe("Falló: Revisión con manual.");
    expect(auditAction({ ...run, action: "playbook.run.deleted" })).toBe(
      "Ejecución de manual eliminada",
    );
  });

  it("keeps failed actions from reading as successful changes", () => {
    const failed = { ...event, action: "document.uploaded", status: "failed" };
    expect(auditAction(failed)).toBe("Subida de documento");
    expect(auditSummary(failed, false)).toBe("Falló: Subida de documento.");
    expect(auditSummary({ ...failed, status: "cancelled" }, false)).toBe(
      "Se canceló: Subida de documento.",
    );
  });
  it("keeps zero counts and false values but leaves unknown metadata out of primary details", () => {
    expect(
      auditDetailFields({
        ...event,
        action: "org.router_models.updated",
        detail: { model_count: 0, secret_id: "id" },
      }),
    ).toEqual([{ label: "Modelos disponibles", value: "0" }]);
    expect(
      auditDetailFields({
        ...event,
        action: "org.api_key.disabled",
        detail: { enabled: false },
      }),
    ).toEqual([{ label: "Activo", value: "No" }]);
  });
  it("does not send Word chat ids to web chat routes", () => {
    expect(
      auditDestination({ ...event, surface: "word", chat_id: "word-chat" }),
    ).toBeNull();
    expect(
      auditDestination({
        ...event,
        surface: "project",
        project_id: "p",
        chat_id: "c",
      })?.href,
    ).toBe("/projects/p/assistant/chat/c");
  });
  it("handles missing identities and provides an exact timestamp with seconds and timezone", () => {
    expect(auditActor({ ...event, user_display_name: null })).toBe(
      "alex@example.com",
    );
    expect(
      auditActor({ ...event, user_display_name: null, user_email: null }),
    ).toBe("Usuario desconocido");
    expect(auditTimestamp(event.created_at, true)).toBe(
      new Date(event.created_at).toLocaleString("es-CL", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
        second: "2-digit",
        timeZoneName: "short",
      }),
    );
  });
  it("shows Spanish labels while the subject type stays the stable id the icons use", () => {
    const item = (kind: string) => ({
      ...event,
      action: "org.departure.item.transferred",
      title: "Lease",
      detail: { kind },
    });
    expect(auditSubject(item("tabular_review"))).toMatchObject({
      type: "Tabular Review",
      typeLabel: "Revisión tabular",
    });
    expect(auditSubject(item("project"))).toMatchObject({
      type: "Project",
      typeLabel: "Proyecto",
    });
    // An unknown kind stays readable, never empty.
    expect(auditSubject(item("saved_search"))).toMatchObject({
      type: "Saved Search",
      typeLabel: "Saved Search",
    });
    expect(auditLabel("cancelled")).toBe("Cancelado");
    expect(auditLabel("constructor")).toBe("Constructor");
  });
  it.each([
    ["org.invite.created", "Invitaste a jamie@example.com.", "Alex Chen invitó a jamie@example.com."],
    ["org.invite.resent", "Reenviaste una invitación a jamie@example.com.", "Alex Chen reenvió una invitación a jamie@example.com."],
    ["document.uploaded", "Subiste jamie@example.com.", "Alex Chen subió jamie@example.com."],
    ["document.edited", "Editaste jamie@example.com.", "Alex Chen editó jamie@example.com."],
    ["document.generated", "Generaste jamie@example.com.", "Alex Chen generó jamie@example.com."],
    ["org.logo.updated", "Logo actualizado por ti", "Logo actualizado por Alex Chen"],
  ])("conjugates the summary of %s for you and for someone else", (action, mine, theirs) => {
    expect(auditSummary({ ...event, action }, true)).toBe(mine);
    expect(auditSummary({ ...event, action }, false)).toBe(theirs);
  });
  it("summarizes an unnamed document and an unfinished action", () => {
    const upload = { ...event, action: "document.uploaded", title: null, detail: null };
    expect(auditSummary(upload, true)).toBe("Subiste un documento.");
    expect(auditSummary({ ...upload, status: "running" }, true)).toBe(
      "Subida de documento: running.",
    );
  });
  it("calls the actor the system only when the change ran on its own", () => {
    const purged = { ...event, action: "org.purged", user_display_name: null, user_email: null };
    expect(auditActorIsSystem(purged)).toBe(true);
    expect(auditActor(purged)).toBe("Sistema");
    expect(auditActorIsSystem({ ...purged, action: "org.deleted" })).toBe(false);
    expect(auditActorIsSystem({ ...purged, user_display_name: "Sistema" })).toBe(false);
  });
});
