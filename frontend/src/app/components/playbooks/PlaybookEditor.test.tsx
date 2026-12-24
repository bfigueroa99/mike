import { useState } from "react";
import {
  createEvent,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { PlaybookContent, PlaybookRule } from "@/app/lib/mikeApi";
import { PlaybookEditor } from "./PlaybookEditor";

const rule = (id: string): PlaybookRule => ({
  id,
  name: id,
  concept: `Concept ${id}`,
  guidance: `Guidance ${id}`,
  scope: "clause",
  required: false,
  standard: null,
  fallbacks: [],
  unacceptable: [],
  conditions: [],
  actions: [],
  sourceRefs: [],
});
function Harness({
  disabled = false,
  changed = vi.fn(),
  initialRules = [rule("Alpha"), rule("Beta")],
}: {
  disabled?: boolean;
  changed?: (content: PlaybookContent) => void;
  initialRules?: PlaybookRule[];
}) {
  const [content, setContent] = useState<PlaybookContent>({
    name: "Guide",
    description: "",
    representedParty: "",
    documentTypes: [],
    jurisdictions: [],
    rules: initialRules,
    topics: [{ id: "group", name: "Commercial", rules: [rule("Gamma")] }],
  });
  const [selected, setSelected] = useState<string | null>("Alpha");
  return (
    <PlaybookEditor
      content={content}
      onChange={(next) => {
        changed(next);
        setContent(next);
      }}
      selectedRuleId={selected}
      onSelectRule={setSelected}
      disabled={disabled}
    />
  );
}
function transfer() {
  const data = new Map<string, string>();
  return {
    types: [] as string[],
    effectAllowed: "none",
    dropEffect: "none",
    setDragImage: vi.fn(),
    setData(type: string, value: string) {
      this.types.push(type);
      data.set(type, value);
    },
    getData(type: string) {
      return data.get(type) ?? "";
    },
  };
}

describe("playbook rules sidebar", () => {
  it("shows the backend's first rule in Spanish and saves only what is edited", async () => {
    const changed = vi.fn();
    render(
      <Harness
        changed={changed}
        initialRules={[
          {
            ...rule("Alpha"),
            name: "New rule",
            concept: "Describe the contract term this rule looks for.",
          },
        ]}
      />,
    );
    expect(screen.getByLabelText("Regla")).toHaveValue("Nueva regla");
    expect(screen.getByLabelText("Concepto que se busca")).toHaveValue(
      "Describe el término del contrato que busca esta regla.",
    );
    fireEvent.change(screen.getByLabelText("Regla"), {
      target: { value: "Tope" },
    });
    expect(changed.mock.lastCall?.[0].rules[0]).toMatchObject({
      name: "Tope",
      concept: "Describe the contract term this rule looks for.",
    });
  });

  it("does not activate an action when the opening right-click is released over it", async () => {
    const changed = vi.fn();
    render(<Harness changed={changed} />);
    fireEvent.contextMenu(screen.getByRole("button", { name: "Beta" }));
    const duplicate = screen.getByRole("menuitem", { name: "Duplicar regla" });
    fireEvent.pointerUp(duplicate, { button: 2, pointerType: "mouse" });
    expect(changed).not.toHaveBeenCalled();
    expect(duplicate).toBeVisible();
    await userEvent.click(duplicate);
    expect(changed).toHaveBeenCalledOnce();
  });

  it("offers the topic context actions from its row menu and adds a rule to that topic", async () => {
    const changed = vi.fn();
    render(<Harness changed={changed} />);
    fireEvent.contextMenu(screen.getByLabelText("Nombre del tema 1"));
    const actions = screen
      .getAllByRole("menuitem")
      .map((item) => item.textContent);
    await userEvent.keyboard("{Escape}");
    await userEvent.click(
      screen.getByRole("button", { name: "Contraer el tema Commercial" }),
    );
    await userEvent.click(
      screen.getByRole("button", { name: "Acciones del tema Commercial" }),
    );
    expect(
      screen.getAllByRole("menuitem").map((item) => item.textContent),
    ).toEqual(actions);
    await userEvent.click(screen.getByRole("menuitem", { name: "Agregar regla" }));
    const next = changed.mock.lastCall?.[0] as PlaybookContent;
    expect(next.rules!.map((entry) => entry.id)).toEqual(["Alpha", "Beta"]);
    expect(next.topics[0].rules.map((entry) => entry.name)).toEqual([
      "Gamma",
      "Nueva regla 4",
    ]);
    expect(screen.getByRole("button", { name: "Nueva regla 4" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(
      screen.getByRole("button", { name: "Contraer el tema Commercial" }),
    ).toHaveAttribute("aria-expanded", "true");
  });

  it("opens a rule row's actions without selecting it and deletes that rule", async () => {
    render(<Harness />);
    const trigger = screen.getByRole("button", {
      name: "Acciones de la regla Beta",
    });
    expect(trigger.closest("button[aria-pressed]")).toBeNull();
    await userEvent.click(trigger);
    const actions = screen
      .getAllByRole("menuitem")
      .map((item) => item.textContent);
    expect(screen.getByLabelText("Regla")).toHaveValue("Alpha");
    await userEvent.keyboard("{Escape}");
    expect(trigger).toHaveFocus();
    fireEvent.contextMenu(screen.getByRole("button", { name: "Beta" }));
    expect(
      screen.getAllByRole("menuitem").map((item) => item.textContent),
    ).toEqual(actions);
    await userEvent.keyboard("{Escape}");
    await userEvent.click(trigger);
    await userEvent.click(
      screen.getByRole("menuitem", { name: "Eliminar regla" }),
    );
    expect(screen.queryByRole("button", { name: "Beta" })).toBeNull();
    expect(screen.getByLabelText("Regla")).toHaveValue("Alpha");
  });

  it("keeps mutations disabled in topic and rule row menus for readers", async () => {
    const changed = vi.fn();
    render(<Harness disabled changed={changed} />);
    await userEvent.click(
      screen.getByRole("button", { name: "Acciones del tema Commercial" }),
    );
    expect(screen.getByRole("menuitem", { name: "Agregar regla" })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
    await userEvent.click(screen.getByRole("menuitem", { name: "Agregar regla" }));
    await userEvent.keyboard("{Escape}");
    await userEvent.click(
      screen.getByRole("button", { name: "Acciones de la regla Beta" }),
    );
    for (const name of ["Duplicar regla", "Eliminar regla"]) {
      expect(screen.getByRole("menuitem", { name })).toHaveAttribute(
        "aria-disabled",
        "true",
      );
    }
    await userEvent.click(
      screen.getByRole("menuitem", { name: "Eliminar regla" }),
    );
    expect(changed).not.toHaveBeenCalled();
  });

  it.each(["Alpha", "Gamma"])(
    "keeps an unnamed %s rule visible and editable",
    async (name) => {
      render(<Harness />);
      await userEvent.click(screen.getByRole("button", { name }));
      const input = screen.getByLabelText("Regla");
      await userEvent.clear(input);
      expect(input).toHaveValue("");
      expect(
        screen.getByRole("button", { name: "Regla sin título" }),
      ).toHaveAttribute("aria-pressed", "true");
      expect(
        screen.getByRole("button", { name: "Regla sin título" }),
      ).toHaveAttribute("title", "Regla sin título");
      expect(input).toHaveAttribute("placeholder", "Regla sin título");
      await userEvent.type(input, "   ");
      expect(
        screen.getByRole("button", { name: "Regla sin título" }),
      ).toBeVisible();
      await userEvent.clear(input);
      await userEvent.type(input, "Renamed rule");
      expect(
        screen.getByRole("button", { name: "Renamed rule" }),
      ).toHaveAttribute("aria-pressed", "true");
      expect(
        screen.queryByRole("button", { name: "Regla sin título" }),
      ).toBeNull();
    },
  );

  it("offers creation on the background menu, and leaves adding a rule to the header's +", async () => {
    render(<Harness />);
    const sidebar = screen.getByRole("region", { name: "Temas y reglas" });
    fireEvent.contextMenu(sidebar, { clientX: 30, clientY: 50 });
    expect(
      screen.getAllByRole("menuitem").map((item) => item.textContent),
    ).toEqual(["Agregar regla", "Agregar tema"]);
    await userEvent.click(screen.getByRole("menuitem", { name: "Agregar tema" }));
    expect(screen.getByLabelText("Nombre del tema 2")).toHaveValue("Nuevo tema");
    await userEvent.click(
      screen.getByRole("button", { name: "Acciones de las reglas" }),
    );
    expect(
      screen.getAllByRole("menuitem").map((item) => item.textContent),
    ).toEqual(["Agregar tema"]);
  });

  it("deletes the right-clicked rule while keeping a different selected rule", async () => {
    const changed = vi.fn();
    render(<Harness changed={changed} />);
    fireEvent.contextMenu(screen.getByRole("button", { name: "Beta" }));
    await userEvent.click(
      screen.getByRole("menuitem", { name: "Eliminar regla" }),
    );
    expect(screen.queryByRole("button", { name: "Beta" })).toBeNull();
    expect(screen.getByLabelText("Regla")).toHaveValue("Alpha");
    expect(
      changed.mock.lastCall?.[0].rules.map((entry: PlaybookRule) => entry.id),
    ).toEqual(["Alpha"]);
  });

  it("duplicates a complete rule beside its source and edits the copy independently", async () => {
    const source: PlaybookRule = {
      ...rule("Alpha"),
      scope: "agreement",
      required: true,
      standard: {
        name: "Estándar",
        criteria: "Limit liability",
        sampleClauses: [
          { text: "Cap", usage: "preferred", sourceRefs: ["p1"] },
        ],
      },
      fallbacks: [
        { name: "Alternativa", criteria: "Higher cap", sampleClauses: [] },
      ],
      unacceptable: [{ name: "Rechazar", criteria: "No cap", sampleClauses: [] }],
      conditions: ["If mutual"],
      actions: [{ scenario: "Missing", instruction: "Add a cap" }],
      sourceRefs: ["p1"],
    };
    const changed = vi.fn();
    render(<Harness changed={changed} initialRules={[source, rule("Beta")]} />);
    await userEvent.click(screen.getByRole("button", { name: "Acciones de la regla" }));
    await userEvent.click(
      screen.getByRole("menuitem", { name: "Duplicar regla" }),
    );
    const next = changed.mock.lastCall?.[0] as PlaybookContent;
    const copy = next.rules![1];
    expect(next.rules!.map((entry) => entry.name)).toEqual([
      "Alpha",
      "Alpha (copia)",
      "Beta",
    ]);
    expect(copy).toEqual({
      ...source,
      id: expect.any(String),
      name: "Alpha (copia)",
    });
    expect(copy.id).not.toBe(source.id);
    expect(copy.standard?.sampleClauses).not.toBe(
      source.standard?.sampleClauses,
    );
    expect(
      screen.getByRole("button", { name: "Alpha (copia)" }),
    ).toHaveAttribute("aria-pressed", "true");
    await userEvent.type(
      screen.getByLabelText("Orientación adicional"),
      " updated",
    );
    await userEvent.click(screen.getByRole("button", { name: "Alpha" }));
    expect(screen.getByLabelText("Orientación adicional")).toHaveValue(
      source.guidance,
    );
  });

  it("keeps the open rule's menu to the rule itself and duplicates into the original topic", async () => {
    const changed = vi.fn();
    render(<Harness changed={changed} />);
    await userEvent.click(screen.getByRole("button", { name: "Gamma" }));
    await userEvent.click(screen.getByRole("button", { name: "Acciones de la regla" }));
    // The open rule's menu acts on the rule itself; the list does the rest.
    expect(
      screen.getAllByRole("menuitem").map((item) => item.textContent),
    ).toEqual(["Duplicar regla", "Eliminar regla"]);
    // Each with its icon.
    for (const item of screen.getAllByRole("menuitem"))
      expect(item.querySelector("svg")).not.toBeNull();
    await userEvent.keyboard("{Escape}");
    await userEvent.click(screen.getByRole("button", { name: "Alpha" }));
    fireEvent.contextMenu(screen.getByRole("button", { name: "Gamma" }));
    expect(
      screen.getAllByRole("menuitem").map((item) => item.textContent),
    ).toEqual([
      "Duplicar regla",
      "Sacar del tema",
      "Eliminar regla",
    ]);
    // The list's menus carry icons too, on every item.
    for (const item of screen.getAllByRole("menuitem"))
      expect(item.querySelector("svg")).not.toBeNull();
    await userEvent.click(
      screen.getByRole("menuitem", { name: "Duplicar regla" }),
    );
    const next = changed.mock.lastCall?.[0] as PlaybookContent;
    expect(next.rules!.map((entry) => entry.id)).toEqual(["Alpha", "Beta"]);
    expect(next.topics[0].rules.map((entry) => entry.name)).toEqual([
      "Gamma",
      "Gamma (copia)",
    ]);
    expect(next.topics[0].rules[1].id).not.toBe("Gamma");
    expect(screen.getByLabelText("Regla")).toHaveValue("Gamma (copia)");
    await userEvent.click(screen.getByRole("button", { name: "Acciones de la regla" }));
    await userEvent.click(
      screen.getByRole("menuitem", { name: "Eliminar regla" }),
    );
    expect(screen.queryByRole("button", { name: "Gamma (copia)" })).toBeNull();
    expect(screen.getByRole("button", { name: "Gamma" })).toBeInTheDocument();
  });

  it("leaves reordering and grouping to dragging", () => {
    render(<Harness />);
    expect(screen.queryByLabelText("Tema", { exact: true })).toBeNull();
    fireEvent.contextMenu(screen.getByRole("button", { name: "Beta" }));
    expect(
      screen.getAllByRole("menuitem").map((item) => item.textContent),
    ).toEqual(["Duplicar regla", "Eliminar regla"]);
  });

  it("opens a rule's menu from the keyboard and removes a topic without deleting its rules", async () => {
    render(<Harness />);
    const beta = screen.getByRole("button", { name: "Beta" });
    beta.focus();
    fireEvent.keyDown(beta, { key: "F10", shiftKey: true });
    expect(
      screen.getByRole("menuitem", { name: "Duplicar regla" }),
    ).toBeVisible();
    await userEvent.keyboard("{Escape}");
    fireEvent.contextMenu(screen.getByLabelText("Nombre del tema 1"));
    await userEvent.click(
      screen.getByRole("menuitem", { name: "Quitar el tema (conserva las reglas)" }),
    );
    expect(screen.queryByLabelText("Nombre del tema 1")).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Gamma" }));
    expect(screen.getByLabelText("Orientación adicional")).toHaveValue(
      "Guidance Gamma",
    );
  });

  it("drags rules into a collapsed topic, between rows, and back to the root", () => {
    const changed = vi.fn();
    render(<Harness changed={changed} />);
    const sidebar = screen.getByRole("region", { name: "Temas y reglas" });
    fireEvent.click(
      screen.getByRole("button", { name: "Contraer el tema Commercial" }),
    );
    const dataTransfer = transfer();
    fireEvent.dragStart(screen.getByRole("button", { name: "Beta" }), {
      dataTransfer,
    });
    const topic = screen.getByLabelText("Nombre del tema 1").parentElement!;
    fireEvent.dragOver(topic, { dataTransfer });
    fireEvent.drop(topic, { dataTransfer });
    expect(
      changed.mock.lastCall?.[0].topics[0].rules.map(
        (entry: PlaybookRule) => entry.id,
      ),
    ).toEqual(["Gamma", "Beta"]);
    expect(
      screen.getByRole("button", { name: "Contraer el tema Commercial" }),
    ).toHaveAttribute("aria-expanded", "true");
    fireEvent.dragStart(screen.getByRole("button", { name: "Beta" }), {
      dataTransfer,
    });
    const gamma = screen.getByRole("button", { name: "Gamma" });
    vi.spyOn(gamma, "getBoundingClientRect").mockReturnValue({
      top: 10,
      height: 20,
    } as DOMRect);
    for (const type of ["dragOver", "drop"] as const) {
      const event = createEvent[type](gamma, { dataTransfer });
      Object.defineProperty(event, "clientY", { value: 11 });
      fireEvent(gamma, event);
    }
    expect(
      changed.mock.lastCall?.[0].topics[0].rules.map(
        (entry: PlaybookRule) => entry.id,
      ),
    ).toEqual(["Beta", "Gamma"]);
    fireEvent.dragStart(screen.getByRole("button", { name: "Beta" }), {
      dataTransfer,
    });
    fireEvent.drop(sidebar, { dataTransfer });
    expect(
      changed.mock.lastCall?.[0].rules.map((entry: PlaybookRule) => entry.id),
    ).toEqual(["Alpha", "Beta"]);
    expect(screen.getByLabelText("Orientación adicional")).toHaveValue(
      "Guidance Beta",
    );
  });

  it("switches rule sections with tabs that stay put across rules and for readers", async () => {
    render(<Harness disabled />);
    const sections = screen.getByRole("group", { name: "Secciones de la regla" });
    const overview = within(sections).getByRole("button", { name: "Resumen" });
    const positions = within(sections).getByRole("button", {
      name: "Posiciones",
    });
    expect(overview).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByLabelText("Concepto que se busca")).toBeDisabled();
    await userEvent.click(positions);
    expect(positions).toHaveAttribute("aria-pressed", "true");
    expect(screen.queryByLabelText("Concepto que se busca")).toBeNull();
    expect(
      screen.getByRole("region", { name: "Posiciones alternativas" }),
    ).toBeVisible();
    await userEvent.click(screen.getByRole("button", { name: "Beta" }));
    expect(positions).toHaveAttribute("aria-pressed", "true");
  });

  it("blocks mutations for readers and ignores external drags", async () => {
    const changed = vi.fn();
    const { rerender } = render(<Harness disabled changed={changed} />);
    const alpha = screen.getByRole("button", { name: "Alpha" });
    expect(alpha).toHaveAttribute("draggable", "false");
    expect(screen.getByRole("button", { name: "Acciones de la regla" })).toBeDisabled();
    fireEvent.contextMenu(alpha);
    for (const label of [
      "Duplicar regla",
      "Eliminar regla",
    ]) {
      expect(screen.getByRole("menuitem", { name: label })).toHaveAttribute(
        "aria-disabled",
        "true",
      );
    }
    await userEvent.click(
      screen.getByRole("menuitem", { name: "Eliminar regla" }),
    );
    expect(changed).not.toHaveBeenCalled();
    // Adding lives in the list's + and its own menu, closed to readers too.
    expect(screen.getByRole("button", { name: "Agregar regla" })).toBeDisabled();
    await userEvent.click(screen.getByRole("button", { name: "Acciones de las reglas" }));
    expect(
      screen.getByRole("menuitem", { name: "Agregar tema" }),
    ).toHaveAttribute("aria-disabled", "true");
    await userEvent.keyboard("{Escape}");
    rerender(<Harness changed={changed} />);
    const dataTransfer = transfer();
    dataTransfer.setData("application/x-mike-playbook-rule", "Alpha");
    fireEvent.drop(screen.getByRole("region", { name: "Temas y reglas" }), {
      dataTransfer,
    });
    expect(changed).not.toHaveBeenCalled();
  });
});
