import {
  act,
  render,
  renderHook,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { PlaybookRun } from "@/app/lib/mikeApi";
import { PlaybookRuns, runOutcome } from "./PlaybookRuns";
import {
  subscribePlaybookRunChanges,
  useViewedPlaybookRun,
} from "@/app/lib/playbookRunActivity";

const api = vi.hoisted(() => ({
  listPlaybookRuns: vi.fn(),
  resolveDocumentEdit: vi.fn(),
}));
const viewer = vi.hoisted(() => ({ docx: vi.fn() }));
// The real viewer lazy-loads a Word renderer that jsdom cannot run.
vi.mock("@/app/components/shared/views/DocxView", () => ({
  DocxView: (props: { documentId: string; refetchKey?: number }) => {
    viewer.docx(props);
    return (
      <div
        role="document"
        aria-label={`Document ${props.documentId}, revision ${props.refetchKey}`}
      />
    );
  },
}));
vi.mock("@/app/lib/mikeApi", async (original) => ({
  ...(await original<typeof import("@/app/lib/mikeApi")>()),
  ...api,
}));

// Showing a run's results, not the new-run form.
const resultsProps = () => ({
  canRun: true,
  composing: false,
  newRun: null,
  onNewRun: vi.fn(),
  onCloseNewRun: vi.fn(),
});

function run(overrides: Partial<PlaybookRun> = {}): PlaybookRun {
  return {
    id: "run-1",
    playbookId: "pb",
    model: "claude-opus-5-5",
    documentName: "Supply agreement.docx",
    reviewMode: "strict",
    status: "completed",
    summary: "One uncapped indemnity.",
    findings: [
      {
        id: "f-1",
        topicId: null,
        ruleId: "cap",
        ruleName: "Liability cap",
        status: "unacceptable",
        quote: "Liability is unlimited.",
        location: "Clause 9",
        analysis: "The cap is missing.",
        suggestedText: "Liability is capped at fees paid.",
      },
      {
        id: "f-2",
        topicId: null,
        ruleId: "law",
        ruleName: "Governing law",
        status: "needs_review",
        quote: "",
        location: "",
        analysis: "Unclear.",
        suggestedText: "",
      },
    ],
    error: null,
    startedAt: "2026-10-17T09:00:00.000Z",
    completedAt: "2026-10-17T09:01:00.000Z",
    ...overrides,
  };
}

beforeEach(() => vi.clearAllMocks());

describe("playbook runs", () => {
  afterEach(() => vi.useRealTimers());

  it("shows a review still running on the server, and its findings once it finishes", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const changed = vi.fn();
    const unsubscribe = subscribePlaybookRunChanges(changed);
    const viewed = renderHook(() => useViewedPlaybookRun());
    const running = run({ status: "running", summary: null, findings: [] });
    api.listPlaybookRuns.mockResolvedValue([running]);
    const { unmount } = render(
      <PlaybookRuns playbookId="pb" latestRun={null} {...resultsProps()} />,
    );

    const list = screen.getByRole("region", { name: "Tus ejecuciones" });
    expect(
      await within(list).findByRole("button", {
        name: "Supply agreement.docx, en curso",
      }),
    ).toBeVisible();
    const results = screen.getByRole("region", { name: "Resultados de la ejecución" });
    expect(within(results).getByRole("status")).toHaveTextContent(
      "Revisando Supply agreement.docx…",
    );
    // History is told which run is on screen, so it shows no tick for it.
    await waitFor(() => expect(viewed.result.current).toBe("run-1"));

    api.listPlaybookRuns.mockResolvedValue([run()]);
    await act(() => vi.advanceTimersByTimeAsync(3000));

    expect(await within(results).findByText("Liability cap")).toBeVisible();
    expect(
      within(list).getByRole("button", { name: "Supply agreement.docx" }),
    ).toBeVisible();
    // Other lists, such as History, are told it has finished.
    expect(changed).toHaveBeenCalled();
    unmount();
    await waitFor(() => expect(viewed.result.current).toBeNull());
    unsubscribe();
  });

  it("keeps polling a running review through a failed poll", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const running = run({ status: "running", summary: null, findings: [] });
    api.listPlaybookRuns.mockResolvedValue([running]);
    render(
      <PlaybookRuns playbookId="pb" latestRun={null} {...resultsProps()} />,
    );
    const results = screen.getByRole("region", { name: "Resultados de la ejecución" });
    expect(await within(results).findByRole("status")).toHaveTextContent(
      "Revisando Supply agreement.docx…",
    );

    api.listPlaybookRuns.mockRejectedValueOnce(new Error("offline"));
    await act(() => vi.advanceTimersByTimeAsync(3000));
    expect(
      await screen.findByRole("button", { name: "Intentar de nuevo" }),
    ).toBeVisible();
    // The running review stays on screen while the list could not refresh.
    expect(within(results).getByRole("status")).toHaveTextContent(
      "Revisando Supply agreement.docx…",
    );

    api.listPlaybookRuns.mockResolvedValue([run()]);
    await act(() => vi.advanceTimersByTimeAsync(3000));
    expect(await within(results).findByText("Liability cap")).toBeVisible();
    expect(
      screen.queryByRole("button", { name: "Intentar de nuevo" }),
    ).not.toBeInTheDocument();
  });

  it("can show only the issues of a full review, without losing the rest", async () => {
    const full = run();
    api.listPlaybookRuns.mockResolvedValue([
      {
        ...full,
        findings: [
          ...full.findings,
          { ...full.findings[1], id: "f-3", ruleId: "term", ruleName: "Term", status: "acceptable" as const },
        ],
      },
    ]);
    render(<PlaybookRuns playbookId="pb" latestRun={null} {...resultsProps()} />);
    const results = await screen.findByRole("region", { name: "Resultados de la ejecución" });
    expect(await within(results).findByRole("region", { name: /Aceptable/ })).toBeVisible();

    const show = within(results).getByRole("group", { name: "Hallazgos que se muestran" });
    await userEvent.click(within(show).getByRole("button", { name: "Solo problemas" }));
    expect(within(results).queryByRole("region", { name: /Aceptable/ })).toBeNull();
    expect(within(results).getByRole("region", { name: /Problemas/ })).toBeVisible();
    expect(within(results).getByRole("region", { name: /Por revisar/ })).toBeVisible();

    await userEvent.click(within(show).getByRole("button", { name: "Todos los hallazgos" }));
    expect(within(results).getByRole("region", { name: /Aceptable/ })).toBeVisible();
  });

  it("names an issues-only run's scope and offers no filter for it", async () => {
    api.listPlaybookRuns.mockResolvedValue([run({ reviewScope: "issues" })]);
    render(<PlaybookRuns playbookId="pb" latestRun={null} {...resultsProps()} />);
    const results = await screen.findByRole("region", { name: "Resultados de la ejecución" });
    const details = await within(results).findByRole("region", { name: "Detalles de la ejecución" });
    expect(within(details).getByText("Solo problemas")).toBeVisible();
    expect(within(results).queryByRole("group", { name: "Hallazgos que se muestran" })).toBeNull();
  });

  it("follows a run asked for after it opened", async () => {
    api.listPlaybookRuns.mockResolvedValue([
      run({ id: "new", documentName: "New.docx" }),
      run({ id: "old", documentName: "Old.docx" }),
    ]);
    const props = resultsProps();
    const { rerender } = render(
      <PlaybookRuns playbookId="pb" latestRun={null} {...props} />,
    );
    const list = screen.getByRole("region", { name: "Tus ejecuciones" });
    expect(
      await within(list).findByRole("button", { name: "New.docx" }),
    ).toHaveAttribute("aria-pressed", "true");

    rerender(
      <PlaybookRuns
        playbookId="pb"
        latestRun={null}
        {...props}
        initialRunId="old"
      />,
    );
    expect(within(list).getByRole("button", { name: "Old.docx" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  it("opens the hidden document when a tracked change asks to be viewed", async () => {
    const reviewed = run();
    api.listPlaybookRuns.mockResolvedValue([
      {
        ...reviewed,
        documentId: "doc-1",
        editedVersionId: "v2",
        findings: [
          {
            ...reviewed.findings[0],
            edit: {
              kind: "edit" as const,
              edit_id: "e1",
              document_id: "doc-1",
              version_id: "v2",
              version_number: 2,
              change_id: "c1",
              deleted_text: "unlimited",
              inserted_text: "capped at fees paid",
              context_before: "Liability is ",
              context_after: ".",
              status: "pending" as const,
            },
          },
        ],
      },
    ]);
    render(
      <PlaybookRuns playbookId="pb" latestRun={null} {...resultsProps()} />,
    );

    const issues = await screen.findByRole("region", { name: /Problemas/ });
    expect(
      screen.queryByRole("region", { name: "Documento revisado" }),
    ).toBeNull();
    await userEvent.click(within(issues).getByRole("button", { name: "View" }));
    expect(
      screen.getByRole("region", { name: "Documento revisado" }),
    ).toBeVisible();
    await userEvent.click(
      screen.getByRole("button", { name: "Cerrar documento" }),
    );
    expect(
      screen.queryByRole("region", { name: "Documento revisado" }),
    ).toBeNull();
  });

  it("shows a reviewed Word document beside its results and decides its tracked changes", async () => {
    const edit = {
      kind: "edit" as const,
      edit_id: "e1",
      document_id: "doc-1",
      version_id: "v2",
      version_number: 2,
      change_id: "c1",
      deleted_text: "unlimited",
      inserted_text: "capped at fees paid",
      context_before: "Liability is ",
      context_after: ".",
      status: "pending" as const,
    };
    const reviewed = run();
    api.listPlaybookRuns.mockResolvedValue([
      {
        ...reviewed,
        documentId: "doc-1",
        editedVersionId: "v2",
        findings: [{ ...reviewed.findings[0], edit }],
      },
    ]);
    api.resolveDocumentEdit.mockResolvedValue({
      ok: true,
      status: "accepted",
      version_id: "v3",
      download_url: null,
    });
    render(
      <PlaybookRuns playbookId="pb" latestRun={null} {...resultsProps()} />,
    );

    // The document stays hidden until asked for, then opens to the right of
    // the results.
    const results = await screen.findByRole("region", { name: "Resultados de la ejecución" });
    const view = await within(results).findByRole("button", {
      name: "Ver documento",
    });
    expect(view).toHaveAttribute("aria-pressed", "false");
    expect(
      screen.queryByRole("region", { name: "Documento revisado" }),
    ).toBeNull();
    expect(
      within(results).getByRole("heading", { level: 2, name: "Resultados de la ejecución" }),
    ).toBeVisible();
    await userEvent.click(view);
    expect(view).toHaveAttribute("aria-pressed", "true");
    const pane = screen.getByRole("region", { name: "Documento revisado" });
    expect(
      screen.getByRole("separator", { name: "Cambiar el ancho del panel de ejecuciones" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("separator", { name: "Cambiar el ancho del panel del documento" }),
    ).toBeInTheDocument();
    expect(
      results.compareDocumentPosition(pane) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(
      within(pane).getByRole("document", {
        name: "Document doc-1, revision 0",
      }),
    ).toBeInTheDocument();
    // The document pane names the document; the heading stays the same.
    expect(
      within(pane).getByRole("heading", {
        level: 2,
        name: "Supply agreement.docx",
      }),
    ).toBeVisible();
    expect(
      within(results).getByRole("heading", { level: 2, name: "Resultados de la ejecución" }),
    ).toBeVisible();
    // A change in the document is decided from an edit card.
    const issues = screen.getByRole("region", { name: /Problemas/ });
    expect(within(issues).getByText("Cambio recomendado")).toBeVisible();
    expect(within(issues).queryByText("Cambios recomendados")).toBeNull();

    await userEvent.click(
      within(issues).getByRole("button", { name: "Accept" }),
    );

    expect(api.resolveDocumentEdit).toHaveBeenCalledWith(
      "doc-1",
      "e1",
      "accept",
    );
    // The document reloads to show the change accepted.
    expect(
      await within(pane).findByRole("document", {
        name: "Document doc-1, revision 1",
      }),
    ).toBeInTheDocument();
  });

  it("lists past runs with their outcome and shows the selected run's findings", async () => {
    api.listPlaybookRuns.mockResolvedValue([
      run(),
      run({
        id: "run-0",
        documentName: "Old NDA.pdf",
        summary: "Nothing to change.",
        findings: [],
        startedAt: "2026-10-16T09:00:00.000Z",
      }),
    ]);
    render(
      <PlaybookRuns playbookId="pb" latestRun={null} {...resultsProps()} />,
    );
    const list = screen.getByRole("region", { name: "Tus ejecuciones" });
    const latest = await within(list).findByRole("button", {
      name: /Supply agreement\.docx/,
    });
    expect(latest).toHaveAttribute("aria-pressed", "true");
    // One line per run: the document alone, without the outcome.
    expect(latest).toHaveTextContent(/^Supply agreement\.docx$/);
    expect(api.listPlaybookRuns).toHaveBeenCalledWith("pb");
    const results = screen.getByRole("region", { name: "Resultados de la ejecución" });
    // The heading names the pane; the selected row names the document.
    expect(
      within(results).getByRole("heading", { level: 2, name: "Resultados de la ejecución" }),
    ).toBeVisible();
    // What was reviewed, how, and when, before the findings.
    const details = within(results).getByRole("region", { name: "Detalles de la ejecución" });
    for (const label of ["Documento", "Modelo", "Alcance", "Postura", "Inicio"])
      expect(within(details).getByText(label)).toBeVisible();
    expect(within(details).getByText("Supply agreement.docx")).toBeVisible();
    expect(details.querySelector("time")).toHaveAttribute(
      "datetime",
      expect.stringMatching(/^2026-/),
    );
    // The header keeps only the heading and the document's button.
    expect(
      results.querySelector("h2")?.parentElement?.querySelector("time"),
    ).toBeNull();
    // Findings are grouped by urgency, each in its own card.
    const issues = within(results).getByRole("region", { name: /Problemas/ });
    expect(within(issues).getByText("Liability cap")).toBeVisible();
    expect(within(issues).getByText("Inaceptable")).toBeVisible();
    expect(within(issues).getByText("Clause 9")).toBeVisible();
    // Each part of a finding says what it is.
    for (const label of ["Dónde", "Evaluación", "Cambios recomendados"])
      expect(within(issues).getByText(label)).toBeVisible();
    // The recommendation is a redline of the contract language.
    const removed = issues.querySelector("del");
    const added = issues.querySelector("ins");
    expect(removed).toHaveTextContent("Quitado: unlimited");
    expect(added).toHaveTextContent("Agregado: capped at fees paid");
    expect(within(issues).queryByText("Texto del contrato")).toBeNull();
    const toReview = within(results).getByRole("region", {
      name: /Por revisar/,
    });
    expect(within(toReview).getByText("Governing law")).toBeVisible();
    expect(
      within(results).queryByRole("region", { name: /Aceptable/ }),
    ).toBeNull();

    await userEvent.click(
      within(list).getByRole("button", { name: /Old NDA\.pdf/ }),
    );

    expect(within(results).getByText("Nothing to change.")).toBeVisible();
    expect(within(results).getByText("Sin hallazgos.")).toBeVisible();
  });

  it("selects a run finished on the page before the history loads", async () => {
    api.listPlaybookRuns.mockResolvedValue([
      run({ id: "run-0", documentName: "Older.docx" }),
    ]);
    render(
      <PlaybookRuns
        playbookId="pb"
        latestRun={run({ id: "run-new", documentName: "Fresh.docx" })}
        {...resultsProps()}
      />,
    );
    expect(
      await screen.findByRole("button", { name: /Fresh\.docx/ }),
    ).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: /Older\.docx/ })).toBeVisible();
  });

  it("refreshes history when a batch completes while the Runs tab is already open", async () => {
    api.listPlaybookRuns.mockResolvedValue([]);
    const { rerender } = render(
      <PlaybookRuns playbookId="pb" latestRun={null} {...resultsProps()} />,
    );
    await screen.findByText("Todavía no hay nada.");
    const first = run({ id: "batch-1", documentName: "First.txt" });
    const second = run({ id: "batch-2", documentName: "Second.txt" });
    api.listPlaybookRuns.mockResolvedValue([second, first]);
    rerender(
      <PlaybookRuns playbookId="pb" latestRun={second} {...resultsProps()} />,
    );
    const list = screen.getByRole("region", { name: "Tus ejecuciones" });
    expect(
      await within(list).findByRole("button", { name: "First.txt" }),
    ).toBeVisible();
    expect(
      within(list).getByRole("button", { name: "Second.txt" }),
    ).toHaveAttribute("aria-pressed", "true");
    expect(api.listPlaybookRuns).toHaveBeenCalledTimes(2);
  });

  it("offers a new run when there are none yet, and from the list header", async () => {
    api.listPlaybookRuns.mockResolvedValue([]);
    const props = resultsProps();
    render(<PlaybookRuns playbookId="pb" latestRun={null} {...props} />);

    const results = screen.getByRole("region", { name: "Resultados de la ejecución" });
    await userEvent.click(
      await within(results).findByRole("button", { name: "Nueva ejecución" }),
    );
    const list = screen.getByRole("region", { name: "Tus ejecuciones" });
    await userEvent.click(
      within(list).getByRole("button", { name: "Nueva ejecución" }),
    );

    expect(props.onNewRun).toHaveBeenCalledTimes(2);
    expect(screen.getByText("Todavía no hay nada.")).toBeVisible();
  });

  it("shows the new-run form in place of the results, and leaves it for a chosen run", async () => {
    api.listPlaybookRuns.mockResolvedValue([run()]);
    const props = { ...resultsProps(), composing: true };
    render(
      <PlaybookRuns
        playbookId="pb"
        latestRun={null}
        {...props}
        newRun={<section aria-label="New run form" />}
      />,
    );

    const list = screen.getByRole("region", { name: "Tus ejecuciones" });
    const row = await within(list).findByRole("button", {
      name: /Supply agreement\.docx/,
    });
    expect(screen.getByRole("region", { name: "New run form" })).toBeVisible();
    expect(screen.queryByRole("region", { name: "Resultados de la ejecución" })).toBeNull();
    // While the form is open, no run is shown as selected.
    expect(row).toHaveAttribute("aria-pressed", "false");

    await userEvent.click(row);
    expect(props.onCloseNewRun).toHaveBeenCalled();
  });

  it("shows a failed run's error and retries a failed load", async () => {
    api.listPlaybookRuns
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValue([
        run({ error: "The review failed. Try again.", findings: [] }),
      ]);
    render(
      <PlaybookRuns playbookId="pb" latestRun={null} {...resultsProps()} />,
    );

    await userEvent.click(
      await screen.findByRole("button", { name: "Intentar de nuevo" }),
    );

    expect(
      await screen.findByRole("button", { name: /Supply agreement/ }),
    ).toBeVisible();
    expect(screen.getByText("La revisión falló. Inténtalo de nuevo.")).toBeVisible();
  });

  it.each([
    [{ status: "failed", findings: [] }, "Falló"],
    [{ status: "running", findings: [] }, "En curso"],
    [{ findings: [] }, "Sin problemas"],
    [{}, "1 problema · 1 por revisar"],
  ] as [Partial<PlaybookRun>, string][])("sums up %j", (overrides, outcome) => {
    expect(runOutcome(run(overrides))).toBe(outcome);
  });

  it("names a term the contract leaves out, and the first rule by its translated default", async () => {
    const [finding] = run().findings;
    api.listPlaybookRuns.mockResolvedValue([
      run({
        findings: [
          { ...finding, status: "missing_required", ruleName: "New rule" },
        ],
      }),
    ]);
    render(
      <PlaybookRuns playbookId="pb" latestRun={null} {...resultsProps()} />,
    );
    const issues = await screen.findByRole("region", { name: /Problemas/ });
    expect(within(issues).getByText("Falta")).toBeVisible();
    expect(within(issues).getByText("Nueva regla")).toBeVisible();
  });
});
