import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { listPlaybooks, type Playbook } from "@/app/lib/mikeApi";
import { PlaybookPickerModal } from "./PlaybookPickerModal";

vi.mock("@/app/lib/mikeApi", async (original) => ({
  ...(await original<typeof import("@/app/lib/mikeApi")>()),
  listPlaybooks: vi.fn(),
}));

// jsdom has no layout to scroll.
Element.prototype.scrollIntoView = vi.fn();

it("previews a playbook's jurisdictions as they read in Spanish", async () => {
  const playbooks = [
    {
      id: "pb",
      name: "Contratos",
      description: "",
      content: {
        name: "Contratos",
        description: "",
        representedParty: "",
        documentTypes: [],
        jurisdictions: ["United States", "Scotland", "Atlantis"],
        topics: [],
        rules: [],
      },
    } as unknown as Playbook,
  ];
  // The dialog clears its list on the next frame, before the answer arrives.
  vi.mocked(listPlaybooks).mockImplementation(
    () => new Promise((resolve) => setTimeout(() => resolve(playbooks), 50)),
  );
  render(
    <PlaybookPickerModal
      open
      onClose={vi.fn()}
      onSelect={vi.fn()}
      breadcrumbs={["Manuales"]}
    />,
  );
  await userEvent.click(await screen.findByRole("button", { name: /Contratos/ }));
  expect(screen.getByText("Estados Unidos, Escocia, Atlantis")).toBeVisible();
  expect(screen.getByText("0 reglas")).toBeVisible();
});
