import { act, fireEvent, render, renderHook, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import {
  PersonalisationFields,
  usePersonalisationFields,
  type PersonalisationInitialValues,
} from "./PersonalisationFields";
import { MAX_PRACTICE_AREAS } from "@/app/onboarding/options";

const initial = (
  practiceAreas: string[] = [],
  jurisdiction = "",
): PersonalisationInitialValues => ({
  jurisdiction,
  practiceSetting: null,
  professionalTitle: null,
  practiceAreas,
});

const typedAreas = (count: number) =>
  Array.from({ length: count }, (_, index) => `Niche area ${index + 1}`);

function Fields({
  practiceAreas,
  jurisdiction,
}: {
  practiceAreas?: string[];
  jurisdiction?: string;
}) {
  const form = usePersonalisationFields(initial(practiceAreas, jurisdiction));
  return (
    <>
      <PersonalisationFields form={form} order={["jurisdiction", "practiceAreas"]} />
      {/* By test id: an open menu hides the rest of the page from roles. */}
      <output data-testid="saved-areas">{JSON.stringify(form.details.practiceAreas)}</output>
      <output data-testid="saved-jurisdiction">{form.details.jurisdiction ?? ""}</output>
    </>
  );
}

const savedAreas = () =>
  JSON.parse(screen.getByTestId("saved-areas").textContent ?? "[]");

describe("usePersonalisationFields", () => {
  it("reads a stored area as the listed one it matches, whatever its capitals, and each area once", () => {
    const { result } = renderHook(() =>
      usePersonalisationFields(
        initial(["litigation", "Sports law", "TAX", "sports LAW", " Litigation "]),
      ),
    );

    expect(result.current.selectedAreas).toEqual(["Litigation", "Tax"]);
    expect(result.current.otherAreas).toEqual(["Sports law"]);
    expect(result.current.details.practiceAreas).toEqual(["Litigation", "Tax", "Sports law"]);
  });

  it("keeps one Litigation when it was stored in other capitals and is typed again", () => {
    const { result } = renderHook(() => usePersonalisationFields(initial(["litigation"])));

    act(() => result.current.addOtherArea("LITIGATION"));
    // Typed as it reads on screen, it is the same area.
    act(() => result.current.addOtherArea("litigios"));

    expect(result.current.details.practiceAreas).toEqual(["Litigation"]);
  });

  it("adds no area past the most a profile holds, listed or typed, and still removes", () => {
    const { result } = renderHook(() =>
      usePersonalisationFields(initial(typedAreas(MAX_PRACTICE_AREAS - 1))),
    );

    act(() => result.current.toggleArea("Tax"));
    expect(result.current.practiceAreas).toHaveLength(MAX_PRACTICE_AREAS);
    expect(result.current.areasFull).toBe(true);

    act(() => result.current.addOtherArea("One too many"));
    act(() => result.current.toggleArea("Litigation"));
    expect(result.current.practiceAreas).toHaveLength(MAX_PRACTICE_AREAS);
    expect(result.current.practiceAreas).not.toContain("One too many");
    expect(result.current.practiceAreas).not.toContain("Litigation");

    // One that is already chosen changes nothing; one unticked makes room.
    act(() => result.current.addOtherArea("niche AREA 1"));
    expect(result.current.practiceAreas).toHaveLength(MAX_PRACTICE_AREAS);
    act(() => result.current.toggleArea("Tax"));
    expect(result.current.areasFull).toBe(false);
    act(() => result.current.addOtherArea("Room for this"));
    expect(result.current.practiceAreas).toContain("Room for this");
  });

  it("does not report a change for an area that was not added", () => {
    const changes: string[] = [];
    const { result } = renderHook(() =>
      usePersonalisationFields(initial(typedAreas(MAX_PRACTICE_AREAS)), (field) =>
        changes.push(field),
      ),
    );

    act(() => result.current.addOtherArea("One too many"));
    act(() => result.current.toggleArea("Tax"));
    act(() => result.current.addOtherArea("Niche area 3"));

    expect(changes).toEqual([]);
  });
});

describe("the practice areas dropdown at its limit", () => {
  it("says the most is reached and leaves only removing possible, until an area is unticked", async () => {
    const user = userEvent.setup();
    render(<Fields practiceAreas={["Tax", ...typedAreas(MAX_PRACTICE_AREAS - 1)]} />);

    await user.click(screen.getByRole("button", { name: "20 áreas de práctica" }));

    expect(
      screen.getByText("El máximo es 20 áreas de práctica. Desmarca una para elegir otra."),
    ).toBeVisible();
    expect(screen.getByRole("menuitemcheckbox", { name: "Litigios" })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
    expect(screen.getByRole("menuitem", { name: "Otra" })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
    // What is chosen can still be unticked, listed or typed.
    expect(screen.getByRole("menuitemcheckbox", { name: "Tributario" })).not.toHaveAttribute(
      "aria-disabled",
    );

    await user.click(screen.getByRole("menuitemcheckbox", { name: "Niche area 1" }));

    expect(screen.queryByText(/El máximo es/)).toBeNull();
    expect(screen.getByRole("menuitemcheckbox", { name: "Litigios" })).not.toHaveAttribute(
      "aria-disabled",
    );
    expect(screen.getByRole("menuitem", { name: "Otra" })).not.toHaveAttribute("aria-disabled");
    expect(savedAreas()).toHaveLength(MAX_PRACTICE_AREAS - 1);
  });

  it("says nothing about a limit below it", async () => {
    const user = userEvent.setup();
    render(<Fields practiceAreas={["Tax"]} />);

    await user.click(screen.getByRole("button", { name: "1 área de práctica" }));

    expect(screen.queryByText(/El máximo es/)).toBeNull();
  });
});

describe("an Other box and an input method", () => {
  const openOtherArea = async () => {
    const user = userEvent.setup();
    render(<Fields />);
    await user.click(screen.getByRole("button", { name: "Elige áreas de práctica" }));
    await user.click(screen.getByRole("menuitem", { name: "Otra" }));
    const box = screen.getByRole("textbox", { name: "Otra área de práctica" });
    await user.type(box, "海事法");
    return { user, box };
  };

  it("leaves Enter that picks a candidate to the input method", async () => {
    const { box } = await openOtherArea();

    fireEvent.keyDown(box, { key: "Enter", isComposing: true });
    // Browsers that do not mark the keydown as composing report key code 229.
    fireEvent.keyDown(box, { key: "Enter", keyCode: 229 });

    expect(screen.getByRole("textbox", { name: "Otra área de práctica" })).toHaveValue("海事法");
    expect(savedAreas()).toEqual([]);
  });

  it("adds the area on Enter once the word is finished", async () => {
    const { user } = await openOtherArea();

    await user.keyboard("{Enter}");

    expect(savedAreas()).toEqual(["海事法"]);
    expect(screen.getByRole("menuitemcheckbox", { name: "海事法" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
  });

  it("keeps the jurisdiction menu open on Enter that picks a candidate", async () => {
    const user = userEvent.setup();
    render(<Fields />);
    await user.click(screen.getByRole("button", { name: "Jurisdicción en la que ejerces" }));
    await user.click(screen.getByRole("menuitem", { name: "Otro" }));
    const box = screen.getByRole("textbox", { name: "Otra jurisdicción" });
    await user.type(box, "スコットランド");

    fireEvent.keyDown(box, { key: "Enter", isComposing: true });

    expect(screen.getByRole("textbox", { name: "Otra jurisdicción" })).toBeVisible();
    expect(screen.getByTestId("saved-jurisdiction")).toHaveTextContent("");

    await user.keyboard("{Enter}");
    expect(screen.getByTestId("saved-jurisdiction")).toHaveTextContent(
      "スコットランド",
    );
  });

  it("shows the countries in Spanish, in that order, and keeps the English name", async () => {
    const user = userEvent.setup();
    render(<Fields />);
    const field = screen.getByRole("button", { name: "Jurisdicción en la que ejerces" });
    await user.click(field);

    const [notSet, ...countries] = screen
      .getAllByRole("menuitemradio")
      .map((item) => item.textContent ?? "");
    expect(notSet).toBe("Sin definir");
    expect(countries).toContain("Alemania");
    expect(countries).toEqual(
      countries.toSorted((a, b) => a.localeCompare(b, "es")),
    );

    await user.click(screen.getByRole("menuitemradio", { name: "Alemania" }));
    expect(field).toHaveTextContent("Alemania");
    expect(screen.getByTestId("saved-jurisdiction")).toHaveTextContent("Germany");
  });

  it("reads a country typed in Spanish as the listed one", async () => {
    const user = userEvent.setup();
    render(<Fields />);
    await user.click(screen.getByRole("button", { name: "Jurisdicción en la que ejerces" }));
    await user.click(screen.getByRole("menuitem", { name: "Otro" }));
    await user.type(
      screen.getByRole("textbox", { name: "Otra jurisdicción" }),
      "alemania{Enter}",
    );

    expect(screen.getByTestId("saved-jurisdiction")).toHaveTextContent("Germany");
  });

  it("names a stored value the lists leave out as the rest of the page does", async () => {
    const user = userEvent.setup();
    render(<Fields practiceAreas={["Other"]} jurisdiction="Turkey" />);

    await user.click(screen.getByRole("button", { name: "1 área de práctica" }));
    expect(screen.queryByRole("menuitemcheckbox", { name: "Other" })).toBeNull();
    expect(
      screen.getByRole("menuitemcheckbox", { checked: true }),
    ).toHaveTextContent(/^Otr[ao]$/);
    await user.keyboard("{Escape}");

    await user.click(screen.getByRole("button", { name: "Jurisdicción en la que ejerces" }));
    expect(
      screen.getByRole("menuitemradio", { checked: true }),
    ).toHaveTextContent("Turquía");
  });
});
