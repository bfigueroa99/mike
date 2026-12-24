import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import OnboardingPracticePage from "./page";
import { resetInvitationsStepForTests } from "@/app/onboarding/invitationsStep";

const { push, replace, updatePersonalisation, listMyOrgInvitations } =
  vi.hoisted(() => ({
    push: vi.fn(),
    replace: vi.fn(),
    updatePersonalisation: vi.fn(),
    listMyOrgInvitations: vi.fn(),
  }));

vi.mock("@/app/lib/mikeApi", async (original) => ({
  ...(await original<typeof import("@/app/lib/mikeApi")>()),
  listMyOrgInvitations,
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push, replace }),
}));

vi.mock("@/app/contexts/AuthContext", () => ({
  useAuth: () => ({
    user: { id: "user-1", email: "alex@example.com" },
    authLoading: false,
  }),
}));

vi.mock("@/app/contexts/UserProfileContext", () => ({
  useUserProfile: () => ({
    profile: {
      jurisdiction: null,
      practiceSetting: null,
      professionalTitle: null,
      practiceAreas: [],
    },
    loading: false,
    updatePersonalisation,
  }),
}));

vi.mock("@/app/components/site-logo", () => ({
  SiteLogo: () => <div>Mike</div>,
}));

describe("OnboardingPracticePage", () => {
  beforeEach(() => {
    push.mockReset();
    replace.mockReset();
    updatePersonalisation.mockReset();
    updatePersonalisation.mockResolvedValue(true);
    listMyOrgInvitations.mockReset().mockResolvedValue([{ id: "invite-1" }]);
    resetInvitationsStepForTests();
  });

  it("saves practice details before advancing to invitations", async () => {
    const user = userEvent.setup();
    const { container } = render(<OnboardingPracticePage />);

    expect(await screen.findByText("Paso 2 de 4")).toBeVisible();
    expect(
      container.querySelector('[data-slot="settings-row"]'),
    ).not.toBeInTheDocument();

    await user.click(
      screen.getByRole("button", {
        name: "Jurisdicción en la que ejerces",
      }),
    );
    await user.click(screen.getByRole("menuitem", { name: "Otro" }));
    await user.type(
      screen.getByRole("textbox", { name: "Otra jurisdicción" }),
      "England and Wales{Enter}",
    );
    // The typed jurisdiction is chosen, and the menu closes.
    expect(
      screen.getByRole("button", { name: "Jurisdicción en la que ejerces" }),
    ).toHaveTextContent("England and Wales");
    expect(screen.queryByRole("textbox", { name: "Otra jurisdicción" })).toBeNull();
    await user.click(screen.getByRole("button", { name: "Cargo" }));
    await user.click(
      screen.getByRole("menuitemradio", { name: "Asociado sénior" }),
    );
    await user.click(
      screen.getByRole("button", { name: "Ámbito profesional" }),
    );
    await user.click(
      screen.getByRole("menuitemradio", { name: "Ejercicio privado" }),
    );
    await user.click(
      screen.getByRole("button", { name: "Elige áreas de práctica" }),
    );
    await user.click(
      screen.getByRole("menuitemcheckbox", { name: "Litigios" }),
    );
    await user.click(
      screen.getByRole("menuitemcheckbox", {
        name: "Protección de datos y privacidad",
      }),
    );
    await user.keyboard("{Escape}");
    await user.click(screen.getByRole("button", { name: "Continuar" }));

    await waitFor(() =>
      expect(updatePersonalisation).toHaveBeenCalledWith({
        jurisdiction: "England and Wales",
        practiceSetting: "private_practice",
        professionalTitle: "Senior Associate",
        practiceAreas: ["Litigation", "Data Protection and Privacy"],
      }),
    );
    await waitFor(() =>
      expect(push).toHaveBeenCalledWith("/onboarding/invitations"),
    );
  });

  it("adds an Other practice area typed in the dropdown, with the arrow", async () => {
    const user = userEvent.setup();
    render(<OnboardingPracticePage />);

    await user.click(
      screen.getByRole("button", { name: "Elige áreas de práctica" }),
    );
    await user.click(screen.getByRole("menuitem", { name: "Otra" }));
    // Other is a screen of its own: the list makes way for the box.
    expect(
      screen.queryByRole("menuitemcheckbox", { name: "Litigios" }),
    ).toBeNull();
    expect(
      screen.getByRole("button", { name: "Agregar área de práctica" }),
    ).toBeDisabled();
    await user.type(
      screen.getByRole("textbox", { name: "Otra área de práctica" }),
      "Maritime",
    );
    await user.click(screen.getByRole("button", { name: "Agregar área de práctica" }));
    expect(
      screen.getByRole("menuitemcheckbox", { name: "Maritime" }),
    ).toHaveAttribute("aria-checked", "true");
    await user.keyboard("{Escape}");

    expect(
      screen.getByRole("button", { name: "1 área de práctica" }),
    ).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Continuar" }));
    await waitFor(() =>
      expect(updatePersonalisation).toHaveBeenCalledWith({
        practiceAreas: ["Maritime"],
      }),
    );
  });

  it("keeps Other for more areas after one is added, and removes an area when it is unticked", async () => {
    const user = userEvent.setup();
    render(<OnboardingPracticePage />);

    await user.click(
      screen.getByRole("button", { name: "Elige áreas de práctica" }),
    );
    await user.click(screen.getByRole("menuitem", { name: "Otra" }));
    await user.type(
      screen.getByRole("textbox", { name: "Otra área de práctica" }),
      "Maritime{Enter}",
    );
    await user.click(screen.getByRole("menuitem", { name: "Otra" }));
    await user.type(
      screen.getByRole("textbox", { name: "Otra área de práctica" }),
      "Sports law{Enter}",
    );
    // A name already in the list ticks that area rather than adding it again.
    await user.click(screen.getByRole("menuitem", { name: "Otra" }));
    await user.type(
      screen.getByRole("textbox", { name: "Otra área de práctica" }),
      "litigation{Enter}",
    );
    expect(
      screen.getByRole("menuitemcheckbox", { name: "Litigios" }),
    ).toHaveAttribute("aria-checked", "true");
    expect(
      screen.getByRole("menuitemcheckbox", { name: "Sports law" }),
    ).toHaveAttribute("aria-checked", "true");
    expect(screen.getByRole("menuitem", { name: "Otra" })).toBeVisible();

    await user.click(
      screen.getByRole("menuitemcheckbox", { name: "Maritime" }),
    );
    expect(
      screen.queryByRole("menuitemcheckbox", { name: "Maritime" }),
    ).toBeNull();
    await user.keyboard("{Escape}");

    expect(
      screen.getByRole("button", { name: "2 áreas de práctica" }),
    ).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Continuar" }));
    await waitFor(() =>
      expect(updatePersonalisation).toHaveBeenCalledWith({
        practiceAreas: ["Litigation", "Sports law"],
      }),
    );
  });

  it("allows personalisation to be skipped", async () => {
    const user = userEvent.setup();
    render(<OnboardingPracticePage />);

    await user.click(screen.getByRole("button", { name: "Omitir" }));

    expect(updatePersonalisation).not.toHaveBeenCalled();
    await waitFor(() =>
      expect(push).toHaveBeenCalledWith("/onboarding/invitations"),
    );
  });

  it("does not go on after Skip once the person has left the step", async () => {
    let answer!: (invitations: unknown[]) => void;
    listMyOrgInvitations.mockReturnValue(
      new Promise((resolve) => {
        answer = resolve;
      }),
    );
    const user = userEvent.setup();
    const { unmount } = render(<OnboardingPracticePage />);

    await user.click(screen.getByRole("button", { name: "Omitir" }));
    // The browser's Back, while the invitations are still being looked up.
    unmount();
    answer([]);
    await listMyOrgInvitations.mock.results[0].value;
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(push).not.toHaveBeenCalled();
  });

  it("still goes on after Skip when the lookup is slow and the person stays", async () => {
    let answer!: (invitations: unknown[]) => void;
    listMyOrgInvitations.mockReturnValue(
      new Promise((resolve) => {
        answer = resolve;
      }),
    );
    const user = userEvent.setup();
    render(<OnboardingPracticePage />);

    await user.click(screen.getByRole("button", { name: "Omitir" }));
    expect(push).not.toHaveBeenCalled();
    answer([]);

    await waitFor(() =>
      expect(push).toHaveBeenCalledWith("/onboarding/models"),
    );
  });

  it("goes past the invitations step when there are none to answer, and counts three steps", async () => {
    listMyOrgInvitations.mockResolvedValue([]);
    const user = userEvent.setup();
    render(<OnboardingPracticePage />);

    expect(await screen.findByText("Paso 2 de 3")).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Omitir" }));
    await waitFor(() =>
      expect(push).toHaveBeenCalledWith("/onboarding/models"),
    );
    expect(push).not.toHaveBeenCalledWith("/onboarding/invitations");
  });

  it("continues past the invitations step when there are none to answer", async () => {
    listMyOrgInvitations.mockResolvedValue([]);
    const user = userEvent.setup();
    render(<OnboardingPracticePage />);

    await user.click(screen.getByRole("button", { name: "Continuar" }));
    await waitFor(() =>
      expect(push).toHaveBeenCalledWith("/onboarding/models"),
    );
  });

  it("opens the invitations step when they could not be checked, where it can retry", async () => {
    listMyOrgInvitations.mockRejectedValue(new Error("offline"));
    const user = userEvent.setup();
    render(<OnboardingPracticePage />);

    expect(await screen.findByText("Paso 2 de 4")).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Omitir" }));
    await waitFor(() =>
      expect(push).toHaveBeenCalledWith("/onboarding/invitations"),
    );
  });

  it("keeps the first answer for the person, so the count does not change", async () => {
    listMyOrgInvitations.mockResolvedValue([]);
    const first = render(<OnboardingPracticePage />);
    expect(await screen.findByText("Paso 2 de 3")).toBeVisible();
    first.unmount();

    // Invitations that arrive later do not add a step to this run.
    listMyOrgInvitations.mockResolvedValue([{ id: "invite-1" }]);
    render(<OnboardingPracticePage />);
    expect(screen.getByText("Paso 2 de 3")).toBeVisible();
    expect(listMyOrgInvitations).toHaveBeenCalledTimes(1);
  });

  it("stays on practice details when saving fails, leaving the report to the notice", async () => {
    // updatePersonalisation raises the notice; the form must not repeat it.
    updatePersonalisation.mockResolvedValue(false);
    const user = userEvent.setup();
    render(<OnboardingPracticePage />);
    await user.click(screen.getByRole("button", { name: "Continuar" }));
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Continuar" })).toBeEnabled(),
    );
    expect(updatePersonalisation).toHaveBeenCalledTimes(1);
    expect(push).not.toHaveBeenCalled();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("goes back from the Other screen to the list without adding anything", async () => {
    const user = userEvent.setup();
    render(<OnboardingPracticePage />);

    await user.click(
      screen.getByRole("button", { name: "Elige áreas de práctica" }),
    );
    await user.click(screen.getByRole("menuitem", { name: "Otra" }));
    await user.type(
      screen.getByRole("textbox", { name: "Otra área de práctica" }),
      "Maritime",
    );
    expect(
      screen.getByRole("textbox", { name: "Otra área de práctica" }),
    ).toHaveAttribute("placeholder", "Otra área de práctica");
    await user.click(screen.getByRole("button", { name: "Atrás" }));

    expect(
      screen.getByRole("menuitemcheckbox", { name: "Litigios" }),
    ).toBeVisible();
    expect(
      screen.queryByRole("menuitemcheckbox", { name: "Maritime" }),
    ).toBeNull();
    expect(screen.queryByRole("textbox", { name: "Otra área de práctica" })).toBeNull();
  });

  it("lists a typed jurisdiction ticked above Other, and matches a listed country", async () => {
    const user = userEvent.setup();
    render(<OnboardingPracticePage />);

    const field = screen.getByRole("button", {
      name: "Jurisdicción en la que ejerces",
    });
    await user.click(field);
    await user.click(screen.getByRole("menuitem", { name: "Otro" }));
    await user.click(
      screen.getByRole("button", { name: "Usar esta jurisdicción" }),
    );
    // Nothing typed: nothing chosen, and the screen stays.
    expect(
      screen.getByRole("textbox", { name: "Otra jurisdicción" }),
    ).toHaveAttribute("placeholder", "Otra jurisdicción");
    await user.type(
      screen.getByRole("textbox", { name: "Otra jurisdicción" }),
      "Scotland{Enter}",
    );
    await user.click(field);
    expect(
      screen.getByRole("menuitemradio", { name: "Scotland" }),
    ).toHaveAttribute("aria-checked", "true");
    expect(screen.getByRole("menuitem", { name: "Otro" })).toBeVisible();

    await user.click(screen.getByRole("menuitem", { name: "Otro" }));
    await user.type(
      screen.getByRole("textbox", { name: "Otra jurisdicción" }),
      "australia{Enter}",
    );
    expect(field).toHaveTextContent("Australia");
    await user.click(field);
    expect(
      screen.queryByRole("menuitemradio", { name: "Scotland" }),
    ).toBeNull();
    await user.keyboard("{Escape}");
    await user.click(screen.getByRole("button", { name: "Continuar" }));
    await waitFor(() =>
      expect(updatePersonalisation).toHaveBeenCalledWith({
        jurisdiction: "Australia",
      }),
    );
  });
});
