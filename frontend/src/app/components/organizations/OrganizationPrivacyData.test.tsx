import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MikeApiError, type Org } from "@/app/lib/mikeApi";
import { OrganizationPrivacyData } from "./OrganizationPrivacyData";

// The Privacy & Data section of an organization's settings. What this pins:
//
//   - it is an owner's alone; anyone else is told why and shown the way back
//   - each delete names what goes, for every member, and suggests exporting
//   - nothing is deleted until it is confirmed, and a sensitive action asks
//     for a second factor first

const mocks = vi.hoisted(() => ({
  push: vi.fn(),
  org: null as Org | null,
  deleteOrgData: vi.fn(),
  needsMfaVerification: vi.fn(async () => false),
  loadChats: vi.fn(async () => {}),
  setCurrentChatId: vi.fn(),
  setOrg: vi.fn(),
  refreshOrganizations: vi.fn(async () => {}),
  setOrgMemberDataPolicy: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mocks.push }),
}));
vi.mock("@/app/contexts/ChatHistoryContext", () => ({
  useChatHistoryContext: () => ({
    loadChats: mocks.loadChats,
    setCurrentChatId: mocks.setCurrentChatId,
  }),
}));
vi.mock("./OrganizationSettingsShell", () => ({
  organizationSettingsHref: (orgId: string, section?: string) =>
    `/organizations/${orgId}/settings${section ? `/${section}` : ""}`,
  useOrganizationSettings: () => ({
    orgId: "org-1",
    org: mocks.org,
    setOrg: mocks.setOrg,
  }),
}));
vi.mock("@/app/contexts/WorkspaceContext", () => ({
  useWorkspace: () => ({ refreshOrganizations: mocks.refreshOrganizations }),
}));
vi.mock("@/app/lib/mikeApi", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/app/lib/mikeApi")>()),
  deleteOrgData: mocks.deleteOrgData,
  setOrgMemberDataPolicy: mocks.setOrgMemberDataPolicy,
}));
vi.mock("@/app/components/popups/MfaVerificationPopup", () => ({
  MfaVerificationPopup: ({
    open,
    onVerified,
  }: {
    open: boolean;
    onVerified: () => void;
  }) =>
    open ? (
      <button type="button" onClick={onVerified}>
        Verify MFA
      </button>
    ) : null,
  needsMfaVerification: mocks.needsMfaVerification,
}));

const orgAs = (role: Org["role"]): Org =>
  ({
    id: "org-1",
    name: "Elite Law LLP",
    created_by: "someone",
    role,
    member_count: 4,
  }) as Org;

beforeEach(() => {
  vi.clearAllMocks();
  mocks.org = orgAs("owner");
  mocks.deleteOrgData.mockResolvedValue(undefined);
});

const confirmDelete = async (
  user: ReturnType<typeof userEvent.setup>,
  label: string,
) => {
  await user.click(screen.getByRole("button", { name: label }));
  await user.click(
    within(screen.getByRole("dialog")).getByRole("button", { name: "Eliminar" }),
  );
};

describe("who may use it", () => {
  it("offers an owner every delete", () => {
    render(<OrganizationPrivacyData />);
    for (const label of [
      "Eliminar todos los chats",
      "Eliminar todas las revisiones tabulares",
      "Eliminar todos los proyectos",
      "Eliminar todos los manuales",
      "Eliminar toda la memoria",
    ]) {
      expect(screen.getByRole("button", { name: label })).toBeEnabled();
    }
  });

  it.each(["admin", "member"] as const)(
    "turns an %s away, with a way back",
    async (role) => {
      mocks.org = orgAs(role);
      const user = userEvent.setup();
      render(<OrganizationPrivacyData />);

      expect(
        screen.getByText("Solo los propietarios de esta organización pueden administrar sus datos."),
      ).toBeInTheDocument();
      expect(
        screen.queryByRole("button", { name: "Eliminar todos los proyectos" }),
      ).not.toBeInTheDocument();

      await user.click(screen.getByRole("button", { name: "Volver a General" }));
      expect(mocks.push).toHaveBeenCalledWith("/organizations/org-1/settings/general");
    },
  );

  it("leads an owner to the departed members' work on the Members page", async () => {
    const user = userEvent.setup();
    render(<OrganizationPrivacyData />);

    expect(screen.getByText(/se conserva 30 días|durante 30 días|por 30 días/)).toBeInTheDocument();
    await user.click(
      screen.getByRole("button", { name: "Revisar los miembros que salieron" }),
    );
    expect(mocks.push).toHaveBeenCalledWith(
      "/organizations/org-1/settings/members?view=departed",
    );
  });

  it("keeps the deletes disabled until the caller's role is known", () => {
    mocks.org = null;
    render(<OrganizationPrivacyData />);
    expect(
      screen.getByRole("button", { name: "Eliminar todos los proyectos" }),
    ).toBeDisabled();
  });
});

describe("deleting organization data", () => {
  it.each([
    ["Eliminar todos los chats", "chats", "¿Eliminar todos los chats de la organización?", "el historial de chats"],
    ["Eliminar todas las revisiones tabulares", "tabular-reviews", "¿Eliminar todas las revisiones tabulares de la organización?", "todas las revisiones tabulares de la organización, con sus celdas"],
    ["Eliminar todos los proyectos", "projects", "¿Eliminar todos los proyectos de la organización?", "todos los proyectos de la organización, con sus documentos"],
    ["Eliminar todos los manuales", "playbooks", "¿Eliminar todos los manuales de la organización?", "todos los manuales de la organización, públicos y privados"],
    ["Eliminar toda la memoria", "memories", "¿Eliminar toda la memoria de la organización?", "todos los proyectos de la organización y la que cada miembro tiene en ella"],
  ])("%s says what it deletes, and deletes that kind once confirmed", async (label, kind, title, reach) => {
    const user = userEvent.setup();
    render(<OrganizationPrivacyData />);

    await user.click(screen.getByRole("button", { name: label }));
    expect(mocks.deleteOrgData).not.toHaveBeenCalled();
    expect(screen.getByRole("dialog")).toHaveTextContent(title);
    expect(screen.getByRole("dialog")).toHaveTextContent(reach);
    expect(screen.getByRole("dialog")).toHaveTextContent(
      "Esta acción no se puede deshacer.",
    );

    await user.click(
      within(screen.getByRole("dialog")).getByRole("button", { name: "Eliminar" }),
    );
    await waitFor(() =>
      expect(mocks.deleteOrgData).toHaveBeenCalledExactlyOnceWith("org-1", kind),
    );
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
  });

  it("says the delete reaches every member and suggests exporting first", async () => {
    const user = userEvent.setup();
    render(<OrganizationPrivacyData />);

    await user.click(screen.getByRole("button", { name: "Eliminar todos los proyectos" }));

    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveTextContent("para todos los miembros");
    expect(dialog).toHaveTextContent(
      "Si quieres conservar algo, expórtalo antes.",
    );
  });

  it("reloads chat history after chats are deleted", async () => {
    const user = userEvent.setup();
    render(<OrganizationPrivacyData />);

    await confirmDelete(user, "Eliminar todos los chats");

    await waitFor(() => expect(mocks.loadChats).toHaveBeenCalledTimes(1));
    expect(mocks.setCurrentChatId).toHaveBeenCalledWith(null);
  });

  it("asks for a second factor first, then deletes", async () => {
    const user = userEvent.setup();
    mocks.needsMfaVerification.mockResolvedValueOnce(true);
    render(<OrganizationPrivacyData />);

    await confirmDelete(user, "Eliminar todos los proyectos");
    expect(mocks.deleteOrgData).not.toHaveBeenCalled();

    await user.click(await screen.findByRole("button", { name: "Verify MFA" }));
    await waitFor(() =>
      expect(mocks.deleteOrgData).toHaveBeenCalledExactlyOnceWith(
        "org-1",
        "projects",
      ),
    );
  });

  it("reports a failed delete without the server's wording", async () => {
    const user = userEvent.setup();
    mocks.deleteOrgData.mockRejectedValue(
      new MikeApiError({ message: "relation boom", status: 500 }),
    );
    render(<OrganizationPrivacyData />);

    await confirmDelete(user, "Eliminar todas las revisiones tabulares");

    expect(
      await screen.findByText("No se pudieron eliminar los datos. Inténtalo de nuevo."),
    ).toBeInTheDocument();
    expect(screen.queryByText(/relation boom/)).not.toBeInTheDocument();
  });
});

// Whether members may export, and bulk-delete, their own work: off until an
// owner allows it.
describe("OrganizationPrivacyData member data policy", () => {
  it("starts with both off", () => {
    render(<OrganizationPrivacyData />);

    expect(
      screen.getByRole("switch", { name: "Permitir que los miembros exporten sus datos" }),
    ).toHaveAttribute("aria-checked", "false");
    expect(
      screen.getByRole("switch", { name: "Permitir que los miembros eliminen todos sus datos de una vez" }),
    ).toHaveAttribute("aria-checked", "false");
  });

  it("saves one change, keeping the other setting, and refreshes the organizations", async () => {
    const user = userEvent.setup();
    mocks.org = { ...orgAs("owner"), allow_member_deletes: true };
    mocks.setOrgMemberDataPolicy.mockResolvedValue({
      allow_member_exports: true,
      allow_member_deletes: true,
    });
    render(<OrganizationPrivacyData />);

    await user.click(
      screen.getByRole("switch", { name: "Permitir que los miembros exporten sus datos" }),
    );

    await waitFor(() =>
      expect(mocks.setOrgMemberDataPolicy).toHaveBeenCalledWith("org-1", {
        allow_member_exports: true,
        allow_member_deletes: true,
      }),
    );
    expect(mocks.setOrg).toHaveBeenCalledWith(
      expect.objectContaining({ allow_member_exports: true }),
    );
    expect(mocks.refreshOrganizations).toHaveBeenCalled();
  });

  it("asks for a second factor and then sends the same change again", async () => {
    const user = userEvent.setup();
    mocks.setOrgMemberDataPolicy
      .mockRejectedValueOnce(
        new MikeApiError({
          message: "MFA required",
          status: 403,
          code: "mfa_verification_required",
        }),
      )
      .mockResolvedValueOnce({
        allow_member_exports: false,
        allow_member_deletes: true,
      });
    render(<OrganizationPrivacyData />);

    await user.click(
      screen.getByRole("switch", { name: "Permitir que los miembros eliminen todos sus datos de una vez" }),
    );
    await user.click(await screen.findByRole("button", { name: "Verify MFA" }));

    await waitFor(() =>
      expect(mocks.setOrgMemberDataPolicy).toHaveBeenCalledTimes(2),
    );
    expect(mocks.setOrgMemberDataPolicy).toHaveBeenLastCalledWith("org-1", {
      allow_member_exports: false,
      allow_member_deletes: true,
    });
  });

  it("is not shown to an admin", () => {
    mocks.org = orgAs("admin");
    render(<OrganizationPrivacyData />);
    expect(screen.queryByRole("switch")).toBeNull();
  });
});
