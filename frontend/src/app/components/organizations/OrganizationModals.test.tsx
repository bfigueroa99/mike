import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import type { Org, OrgInvitation } from "@/app/lib/mikeApi";
import { InviteOrganizationMemberModal } from "./OrganizationModals";

// What this file pins:
//
//   1. A success notice that is quietly contradicted by the list beside it.
//      The invitation was sent; the follow-up refresh failed into a console
//      line; the pending list stayed as it was — so "Invitation sent" read as
//      "…and nothing happened".
//
// (Renaming and deleting an organization moved out of a dialog and into its
// settings: see OrganizationGeneralSettings.test.tsx.)

const mocks = vi.hoisted(() => ({
  createOrgInvitation: vi.fn(),
  cancelOrgInvitation: vi.fn(),
  resendOrgInvitation: vi.fn(),
  updateOrg: vi.fn(),
  deleteOrg: vi.fn(),
  createOrg: vi.fn(),
}));

vi.mock("@/app/lib/mikeApi", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/app/lib/mikeApi")>()),
  createOrgInvitation: mocks.createOrgInvitation,
  cancelOrgInvitation: mocks.cancelOrgInvitation,
  resendOrgInvitation: mocks.resendOrgInvitation,
  updateOrg: mocks.updateOrg,
  deleteOrg: mocks.deleteOrg,
  createOrg: mocks.createOrg,
}));

const org: Org = {
  id: "org-1",
  name: "Elite Law LLP",
  created_by: "me",
  role: "admin",
} as Org;

beforeEach(() => {
  vi.clearAllMocks();
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches: true,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }));
  mocks.createOrgInvitation.mockResolvedValue({});
  mocks.cancelOrgInvitation.mockResolvedValue(undefined);
  mocks.resendOrgInvitation.mockResolvedValue(undefined);
  mocks.deleteOrg.mockResolvedValue(undefined);
});

async function typeInvitation(user: ReturnType<typeof userEvent.setup>) {
  await waitFor(() => {
    const dialog = screen.getByRole("dialog");
    expect(dialog.contains(document.activeElement)).toBe(true);
  });
  await user.type(
    screen.getByPlaceholderText("Invitar por correo…"),
    "new@firm.example",
  );
  await user.click(screen.getByRole("button", { name: "Agregar" }));
}

describe("InviteOrganizationMemberModal", () => {
  it("keeps the success notice and admits the list is stale", async () => {
    const user = userEvent.setup();
    render(
      <InviteOrganizationMemberModal
        open
        org={org}
        invitations={[]}
        onClose={vi.fn()}
        onChanged={() => Promise.reject(new Error("refresh failed"))}
      />,
    );

    await typeInvitation(user);

    await waitFor(() => expect(mocks.createOrgInvitation).toHaveBeenCalled());
    expect(
      await screen.findByText(
        "Invitación enviada a new@firm.example. La lista de abajo puede estar desactualizada; recarga la página para ver la actual.",
      ),
    ).toBeInTheDocument();
    // The mutation succeeded, so it is still not reported as a failure.
    expect(
      screen.queryByText("No se completó la acción con la invitación"),
    ).not.toBeInTheDocument();
  });

  it("says only that the invitation was sent when the refresh lands", async () => {
    const user = userEvent.setup();
    render(
      <InviteOrganizationMemberModal
        open
        org={org}
        invitations={[]}
        onClose={vi.fn()}
        onChanged={vi.fn()}
      />,
    );

    await typeInvitation(user);

    expect(
      await screen.findByText("Invitación enviada a new@firm.example."),
    ).toBeInTheDocument();
  });

  it.each([
    ["resend", "Volver a enviar la invitación a new@firm.example", "No se pudo volver a enviar la invitación."],
    ["cancel", "Cancelar la invitación a new@firm.example", "No se pudo cancelar la invitación."],
  ])("names the action that failed: %s", async (action, name, message) => {
    const failing =
      action === "resend" ? mocks.resendOrgInvitation : mocks.cancelOrgInvitation;
    failing.mockRejectedValue(new Error("boom"));
    const user = userEvent.setup();
    render(
      <InviteOrganizationMemberModal
        open
        org={org}
        invitations={[
          {
            id: "inv-1",
            org_id: org.id,
            email: "new@firm.example",
            role: "member",
            status: "pending",
            invited_by: "me",
            created_at: "2026-10-14T00:00:00Z",
            expires_at: "2099-10-14T00:00:00Z",
          } as unknown as OrgInvitation,
        ]}
        onClose={vi.fn()}
        onChanged={vi.fn()}
      />,
    );

    await user.click(await screen.findByRole("button", { name }));

    expect(await screen.findByText(message)).toBeInTheDocument();
  });
});
