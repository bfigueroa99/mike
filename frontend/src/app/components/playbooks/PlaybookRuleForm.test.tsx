import { useState } from "react";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ToastViewportUI, clearToasts } from "@/app/components/ui/toast";
import type { PlaybookContent, PlaybookRule } from "@/app/lib/mikeApi";
import { PlaybookEditor } from "./PlaybookEditor";
import { clauseUsageConflict, describeSourceRefs } from "./PlaybookRuleForm";

const baseRule = (id: string): PlaybookRule => ({
  id,
  name: id,
  concept: `Concept ${id}`,
  guidance: "",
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
  rule,
  changed = vi.fn(),
}: {
  rule: PlaybookRule;
  changed?: (content: PlaybookContent) => void;
}) {
  const [content, setContent] = useState<PlaybookContent>({
    name: "Guide",
    description: "",
    representedParty: "",
    documentTypes: [],
    jurisdictions: [],
    rules: [rule, baseRule("Other")],
    topics: [],
  });
  const [selected, setSelected] = useState<string | null>(rule.id);
  return (
    <>
      <PlaybookEditor
        content={content}
        onChange={(next) => {
          changed(next);
          setContent(next);
        }}
        selectedRuleId={selected}
        onSelectRule={setSelected}
        disabled={false}
      />
      <ToastViewportUI />
    </>
  );
}

function lastRule(changed: ReturnType<typeof vi.fn>, id = "Alpha") {
  const content = changed.mock.lastCall?.[0] as PlaybookContent;
  return content.rules!.find((rule) => rule.id === id)!;
}

afterEach(() => clearToasts());

const openTab = (name: "Resumen" | "Posiciones" | "Escalamiento") =>
  userEvent.click(
    within(screen.getByRole("group", { name: "Secciones de la regla" })).getByRole(
      "button",
      { name },
    ),
  );

describe("playbook rule form", () => {
  it("chooses whether the rule is required from a dropdown", async () => {
    const changed = vi.fn();
    render(<Harness rule={baseRule("Alpha")} changed={changed} />);
    const select = screen.getByLabelText("Exigencia");
    expect(select).toHaveTextContent("Opcional");
    expect(
      screen.getByText(/no marca el contrato cuando este término no está/),
    ).toBeVisible();
    await userEvent.click(select);
    await userEvent.click(
      await screen.findByRole("menuitem", { name: "Obligatorio" }),
    );
    expect(lastRule(changed).required).toBe(true);
    expect(select).toHaveTextContent("Obligatorio");
    expect(screen.getByText(/lo marca como faltante/)).toBeVisible();
    expect(screen.queryByRole("switch")).toBeNull();
  });

  it("explains fields below them instead of with example text", () => {
    render(<Harness rule={baseRule("Alpha")} />);
    expect(
      screen.getByLabelText("Concepto que se busca"),
    ).toHaveAccessibleDescription(
      "Describe el término para que la revisión lo encuentre en cualquier contrato.",
    );
    expect(
      screen.getByLabelText("Se aplica solo cuando"),
    ).toHaveAccessibleDescription(
      "Una condición por línea. Déjalo vacío si la regla se aplica siempre.",
    );
    for (const label of [
      "Concepto que se busca",
      "Se aplica solo cuando",
      "Orientación adicional",
    ])
      expect(screen.getByLabelText(label)).not.toHaveAttribute("placeholder");
  });

  it("edits conditions one per line without saving blank lines", async () => {
    const changed = vi.fn();
    render(
      <Harness
        rule={{ ...baseRule("Alpha"), conditions: ["Fees exceed $100k"] }}
        changed={changed}
      />,
    );
    const field = screen.getByLabelText("Se aplica solo cuando");
    expect(field).toHaveValue("Fees exceed $100k");
    await userEvent.type(field, "{Enter}");
    expect(field).toHaveValue("Fees exceed $100k\n");
    expect(changed).not.toHaveBeenCalled();
    await userEvent.type(field, "  Term over 3 years ");
    expect(lastRule(changed).conditions).toEqual([
      "Fees exceed $100k",
      "Term over 3 years",
    ]);
  });

  it("saves an escalation only once it says what to do", async () => {
    const changed = vi.fn();
    render(
      <Harness
        rule={{
          ...baseRule("Alpha"),
          actions: [{ scenario: "No cap", instruction: "Ask the GC" }],
        }}
        changed={changed}
      />,
    );
    await openTab("Escalamiento");
    expect(screen.getByLabelText("Hacer esto")).toHaveValue("Ask the GC");
    await userEvent.click(
      screen.getByRole("button", { name: "Agregar escalamiento" }),
    );
    const second = screen.getByRole("group", { name: "Escalamiento 2" });
    await userEvent.type(within(second).getByLabelText("Cuando ocurra esto"), "Uncapped");
    expect(changed).not.toHaveBeenCalled();
    expect(second).not.toHaveTextContent("Un escalamiento se guarda");
    await userEvent.type(within(second).getByLabelText("Hacer esto"), "Refuse");
    expect(lastRule(changed).actions).toEqual([
      { scenario: "No cap", instruction: "Ask the GC" },
      { scenario: "Uncapped", instruction: "Refuse" },
    ]);
  });

  it("duplicates and deletes an escalation from its card menu", async () => {
    const changed = vi.fn();
    render(
      <Harness
        rule={{
          ...baseRule("Alpha"),
          actions: [
            { scenario: "No cap", instruction: "Ask the GC" },
            { scenario: "Uncapped indemnity", instruction: "Refuse" },
          ],
        }}
        changed={changed}
      />,
    );
    await openTab("Escalamiento");
    expect(screen.queryByLabelText("Tema")).toBeNull();
    await userEvent.click(
      screen.getByRole("button", { name: "Acciones del escalamiento 1" }),
    );
    await userEvent.click(screen.getByRole("menuitem", { name: "Duplicar" }));
    expect(lastRule(changed).actions).toEqual([
      { scenario: "No cap", instruction: "Ask the GC" },
      { scenario: "No cap", instruction: "Ask the GC" },
      { scenario: "Uncapped indemnity", instruction: "Refuse" },
    ]);
    await userEvent.click(
      screen.getByRole("button", { name: "Acciones del escalamiento 3" }),
    );
    await userEvent.click(screen.getByRole("menuitem", { name: "Eliminar" }));
    expect(lastRule(changed).actions).toEqual([
      { scenario: "No cap", instruction: "Ask the GC" },
      { scenario: "No cap", instruction: "Ask the GC" },
    ]);
    expect(
      screen.queryByRole("button", { name: "Acciones del escalamiento 3" }),
    ).toBeNull();
  });

  it("removes a position with an undo that restores it after later edits", async () => {
    const changed = vi.fn();
    render(
      <Harness
        rule={{
          ...baseRule("Alpha"),
          fallbacks: [
            { name: "Higher cap", criteria: "2x fees", sampleClauses: [] },
            { name: "Mutual cap", criteria: "Mutual", sampleClauses: [] },
          ],
        }}
        changed={changed}
      />,
    );
    await openTab("Posiciones");
    await userEvent.click(
      screen.getByRole("button", { name: "Acciones de «Alternativa 1»" }),
    );
    await userEvent.click(
      screen.getByRole("menuitem", { name: "Quitar posición" }),
    );
    expect(lastRule(changed).fallbacks.map((p) => p.name)).toEqual([
      "Mutual cap",
    ]);
    expect(screen.getByText("Posición quitada: Alternativa 1")).toBeVisible();
    // A notice with an action always has a message under its title.
    expect(
      screen.getByText("También se quitaron sus criterios. Deshaz para recuperarla."),
    ).toBeVisible();

    await openTab("Resumen");
    await userEvent.type(screen.getByLabelText("Orientación adicional"), "Later");
    await userEvent.click(screen.getByRole("button", { name: "Other" }));
    await userEvent.click(screen.getByRole("button", { name: "Deshacer" }));
    expect(screen.getByRole("button", { name: "Posiciones" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    const restored = lastRule(changed);
    expect(restored.fallbacks.map((p) => p.name)).toEqual([
      "Higher cap",
      "Mutual cap",
    ]);
    expect(restored.guidance).toBe("Later");
    expect(screen.getByLabelText("Regla")).toHaveValue("Alpha");
  });

  it.each([
    ["2x fees", "También se quitaron sus criterios y sus cláusulas de ejemplo. Deshaz para recuperarla."],
    ["", "También se quitaron sus cláusulas de ejemplo. Deshaz para recuperarla."],
  ])("says what went with a position whose criteria were %j", async (criteria, message) => {
    render(
      <Harness
        rule={{
          ...baseRule("Alpha"),
          fallbacks: [
            {
              name: "Higher cap",
              criteria,
              sampleClauses: [{ text: "Cap", usage: "preferred", sourceRefs: [] }],
            },
          ],
        }}
      />,
    );
    await openTab("Posiciones");
    await userEvent.click(
      screen.getByRole("button", { name: "Acciones de «Alternativa 1»" }),
    );
    await userEvent.click(
      screen.getByRole("menuitem", { name: "Quitar posición" }),
    );
    expect(screen.getByText(message)).toBeVisible();
  });

  it("removes an empty position without offering undo", async () => {
    render(<Harness rule={baseRule("Alpha")} />);
    await openTab("Posiciones");
    const standardGroup = screen.getByRole("region", {
      name: "Posición estándar",
    });
    await userEvent.click(
      within(standardGroup).getByRole("button", { name: "Agregar" }),
    );
    expect(
      within(standardGroup).queryByRole("button", { name: "Agregar" }),
    ).toBeNull();
    await userEvent.click(
      screen.getByRole("button", { name: "Acciones de «Estándar»" }),
    );
    await userEvent.click(
      screen.getByRole("menuitem", { name: "Quitar posición" }),
    );
    expect(screen.queryByRole("button", { name: "Deshacer" })).toBeNull();
    expect(within(standardGroup).getByText("Todavía no hay nada.")).toBeVisible();
  });

  it("reorders fallbacks from the position menu", async () => {
    const changed = vi.fn();
    render(
      <Harness
        rule={{
          ...baseRule("Alpha"),
          fallbacks: [
            { name: "First", criteria: "", sampleClauses: [] },
            { name: "Second", criteria: "", sampleClauses: [] },
          ],
        }}
        changed={changed}
      />,
    );
    await openTab("Posiciones");
    await userEvent.click(
      screen.getByRole("button", { name: "Acciones de «Alternativa 1»" }),
    );
    expect(screen.getByRole("menuitem", { name: "Subir un lugar" })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
    await userEvent.click(screen.getByRole("menuitem", { name: "Bajar un lugar" }));
    expect(lastRule(changed).fallbacks.map((p) => p.name)).toEqual([
      "Second",
      "First",
    ]);
  });

  it("defaults a new clause's usage to its position and flags contradictions", async () => {
    const changed = vi.fn();
    render(
      <Harness
        rule={{
          ...baseRule("Alpha"),
          standard: {
            name: "Estándar",
            criteria: "Cap",
            sampleClauses: [
              { text: "Uncapped", usage: "unacceptable", sourceRefs: [] },
            ],
          },
          unacceptable: [{ name: "No cap", criteria: "", sampleClauses: [] }],
        }}
        changed={changed}
      />,
    );
    await openTab("Posiciones");
    const standard = screen.getByRole("group", { name: "Estándar" });
    expect(
      within(standard).getByLabelText("Cláusula 1"),
    ).toHaveAccessibleDescription("Contradice esta posición aceptable.");
    const unacceptable = screen.getByRole("group", { name: "Inaceptable 1" });
    await userEvent.click(
      within(unacceptable).getByRole("button", { name: "Agregar cláusula" }),
    );
    expect(lastRule(changed).unacceptable[0].sampleClauses).toEqual([
      { text: "", usage: "unacceptable", sourceRefs: [] },
    ]);
  });

  it("dismisses pending undo notices when the editor closes", async () => {
    const { unmount } = render(
      <Harness
        rule={{
          ...baseRule("Alpha"),
          standard: { name: "Estándar", criteria: "Cap", sampleClauses: [] },
        }}
      />,
    );
    await openTab("Posiciones");
    await userEvent.click(
      screen.getByRole("button", { name: "Acciones de «Estándar»" }),
    );
    await userEvent.click(
      screen.getByRole("menuitem", { name: "Quitar posición" }),
    );
    expect(screen.getByRole("button", { name: "Deshacer" })).toBeVisible();
    unmount();
    render(<ToastViewportUI />);
    expect(screen.queryByRole("button", { name: "Deshacer" })).toBeNull();
  });
});

describe("rule form helpers", () => {
  it("writes source markers out for people", () => {
    expect(describeSourceRefs(["P4", "T2R3C1", "custom"])).toBe(
      "párrafo 4; tabla 2, fila 3, celda 1; custom",
    );
  });

  it("flags usages that contradict their position", () => {
    expect(clauseUsageConflict("standard", "preferred")).toBeNull();
    expect(clauseUsageConflict("fallbacks", "unacceptable")).not.toBeNull();
    expect(clauseUsageConflict("unacceptable", "accepted")).not.toBeNull();
    expect(clauseUsageConflict("unacceptable", "illustrative")).toBeNull();
  });
});
