import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { DocumentTitleRow } from "./DocumentTitleRow";
import type { PanelDocument } from "./types";
import type { DocxSaveState } from "./views/DocxRenderer.types";

const document = {
    document_id: "doc-1",
    title: "Agreement.docx",
    type: "docx",
    metadata: [],
} as unknown as PanelDocument;

function state(overrides: Partial<DocxSaveState>): DocxSaveState {
    return { ready: true, dirty: false, status: "idle", error: null, ...overrides };
}

function view(saveState: DocxSaveState) {
    return (
        <DocumentTitleRow
            document={document}
            isReloading={false}
            saveState={saveState}
        />
    );
}

it("shows a nameless document in Spanish", () => {
    render(
        <DocumentTitleRow
            document={{ ...document, title: "Untitled document" } as PanelDocument}
            isReloading={false}
            saveState={state({})}
        />,
    );
    expect(screen.getByRole("heading")).toHaveTextContent("Documento sin título");
});

it("names a source's details in Spanish and keeps the ones it does not know", () => {
    render(
        <DocumentTitleRow
            document={{ ...document, metadata: [
                { label: "Published", value: "2000-05-30", format: "date" },
                { label: "Status", value: "Derogado" },
                { label: "Docket", value: "12" },
            ] } as unknown as PanelDocument}
            isReloading={false}
            saveState={state({})}
        />,
    );
    expect(screen.getByText("Publicación: 30 de mayo de 2000")).toBeInTheDocument();
    expect(screen.getByText("Estado: Derogado")).toBeInTheDocument();
    expect(screen.getByText("Docket: 12")).toBeInTheDocument();
});

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

it("shows Saving… while edits upload, Saved for one second, then nothing", () => {
    const { rerender } = render(view(state({})));
    const status = screen.getByRole("status");
    // Nothing to report before the first edit.
    expect(status).toBeEmptyDOMElement();

    rerender(view(state({ dirty: true, status: "pending" })));
    expect(status).toHaveTextContent("Guardando…");
    rerender(view(state({ dirty: false, status: "saving" })));
    expect(status).toHaveTextContent("Guardando…");

    rerender(view(state({ status: "saved" })));
    expect(status).toHaveTextContent("Guardado");
    act(() => vi.advanceTimersByTime(999));
    expect(status).toHaveTextContent("Guardado");
    act(() => vi.advanceTimersByTime(1));
    // The live region stays mounted so the next change is announced.
    expect(screen.getByRole("status")).toBe(status);
    expect(status).toBeEmptyDOMElement();

    // A later save confirms again.
    rerender(view(state({ dirty: true, status: "pending" })));
    rerender(view(state({ status: "saved" })));
    expect(status).toHaveTextContent("Guardado");
});

it("reports a save failure in a warning popup that returns if a retry fails again", () => {
    const failed = state({ status: "error", error: "Your changes could not be saved." });
    const { rerender } = render(view(failed));
    act(() => vi.advanceTimersByTime(5000));
    expect(screen.getByRole("status")).toHaveTextContent("Sin guardar");
    const popup = screen.getByRole("alert");
    expect(popup).toHaveTextContent("Cambios sin guardar");
    expect(popup).toHaveTextContent("Your changes could not be saved.");

    fireEvent.click(screen.getByRole("button", { name: "Cerrar el aviso" }));
    expect(screen.queryByRole("alert")).toBeNull();
    // The failure is still reported beside the title.
    expect(screen.getByRole("status")).toHaveTextContent("Sin guardar");

    // Cmd/Ctrl+S retries: the error clears while saving, then fails again.
    rerender(view(state({ status: "saving" })));
    rerender(view(failed));
    expect(screen.getByRole("alert")).toHaveTextContent(
        "Your changes could not be saved.",
    );
});
