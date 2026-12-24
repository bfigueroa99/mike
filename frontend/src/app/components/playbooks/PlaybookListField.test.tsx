import { useState } from "react";
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { PlaybookListField } from "./PlaybookListField";
import { PLAYBOOK_JURISDICTION_OPTIONS } from "./playbookJurisdictions";

function Jurisdictions({ initial }: { initial: string[] }) {
  const [value, setValue] = useState(initial);
  return (
    <>
      <PlaybookListField
        label="Jurisdicciones"
        menuLabel="Elegir jurisdicciones"
        value={value}
        onChange={setValue}
        options={PLAYBOOK_JURISDICTION_OPTIONS}
      />
      <output aria-label="Guardado">{value.join("|")}</output>
    </>
  );
}

describe("PlaybookListField with options", () => {
  it("adds and removes chosen entries alongside typed ones", async () => {
    const user = userEvent.setup();
    render(<Jurisdictions initial={["Hong Kong SAR", "new york"]} />);

    await user.click(
      screen.getByRole("button", { name: "Elegir jurisdicciones" }),
    );
    // Typed entries match their option whatever the case.
    expect(
      screen.getByRole("menuitemcheckbox", { name: "New York" }),
    ).toHaveAttribute("aria-checked", "true");
    await user.click(
      screen.getByRole("menuitemcheckbox", { name: "Inglaterra y Gales" }),
    );
    await user.click(screen.getByRole("menuitemcheckbox", { name: "New York" }));

    // The menu stays open, and an entry not in the list is kept.
    expect(
      screen.getByRole("menuitemcheckbox", { name: "Inglaterra y Gales" }),
    ).toHaveAttribute("aria-checked", "true");
    expect(screen.getByLabelText("Jurisdicciones")).toHaveValue(
      "Hong Kong SAR, Inglaterra y Gales",
    );
    expect(screen.getByLabelText("Guardado")).toHaveTextContent(
      "Hong Kong SAR|Inglaterra y Gales",
    );
  });

  it("checks and removes an entry saved under its English name", async () => {
    const user = userEvent.setup();
    render(<Jurisdictions initial={["Spain", "Scotland"]} />);
    await user.click(
      screen.getByRole("button", { name: "Elegir jurisdicciones" }),
    );
    expect(
      screen.getByRole("menuitemcheckbox", { name: "Escocia" }),
    ).toHaveAttribute("aria-checked", "true");
    await user.click(screen.getByRole("menuitemcheckbox", { name: "España" }));
    expect(screen.getByLabelText("Guardado")).toHaveTextContent(/^Scotland$/);
  });

  it("keeps a state apart from a country of the same name", () => {
    const georgias = PLAYBOOK_JURISDICTION_OPTIONS.filter(
      (option) => option.label === "Georgia",
    );
    expect(georgias.map((option) => option.value)).toEqual([
      "Georgia (US)",
      "Georgia",
    ]);
    expect(
      new Set(PLAYBOOK_JURISDICTION_OPTIONS.map((option) => option.value)).size,
    ).toBe(PLAYBOOK_JURISDICTION_OPTIONS.length);
  });
});
