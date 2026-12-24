import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ToastViewportUI, clearToasts } from "@mike/ui";
import type { DocumentVersion } from "@/app/lib/mikeApi";
import type { Document } from "./types";
import { DocumentSidePanel } from "./DocumentSidePanel";

// The viewers fetch and render real document bytes; none of that is part of
// what this suite asserts.
vi.mock("./views/PdfView", () => ({ PdfView: () => <div>pdf</div> }));
vi.mock("./views/DocxView", () => ({ DocxView: () => <div>docx</div> }));
vi.mock("./views/SpreadsheetView", () => ({
    SpreadsheetView: () => <div>sheet</div>,
}));

function version(overrides: Partial<DocumentVersion> = {}): DocumentVersion {
    return {
        id: "version-1",
        version_number: 1,
        filename: "Brief.docx",
        file_type: "docx",
        size_bytes: 10,
        page_count: 1,
        created_at: "2026-09-01T00:00:00.000Z",
        deleted_at: null,
        ...overrides,
    } as DocumentVersion;
}

function doc(): Document {
    return {
        id: "doc-1",
        project_id: null,
        filename: "Brief.docx",
        file_type: "docx",
        storage_path: null,
        pdf_storage_path: null,
        size_bytes: 10,
        page_count: 1,
        structure_tree: null,
        status: "ready",
        created_at: "2026-09-01T00:00:00.000Z",
        active_version_number: 1,
    } as Document;
}

function renderPanel(overrides: Record<string, unknown> = {}) {
    const props = {
        doc: doc(),
        versions: [version()],
        versionsLoading: false,
        onClose: vi.fn(),
        onLoadVersions: vi.fn(),
        onSelectVersion: vi.fn(),
        onDownloadDocument: vi.fn(),
        onDownloadVersion: vi.fn(),
        onRenameVersion: vi.fn(),
        onDeleteVersion: vi.fn(),
        onUploadNewVersion: vi.fn(),
        onReplaceVersion: vi.fn(),
        onDelete: vi.fn(),
        ...overrides,
    };
    render(
        <>
            {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
            <DocumentSidePanel {...(props as any)} />
            <ToastViewportUI />
        </>,
    );
    return props;
}

describe("DocumentSidePanel failures", () => {
    beforeEach(() => clearToasts());
    afterEach(() => clearToasts());

    it("reports a failed document delete instead of quietly reopening the panel", async () => {
        const user = userEvent.setup();
        const onDelete = vi.fn().mockRejectedValue(
            Object.assign(new Error("API error: 500"), { status: 500 }),
        );
        renderPanel({ onDelete });

        await user.click(screen.getByRole("button", { name: /^Eliminar$/ }));

        const alert = await screen.findByRole("alert");
        expect(alert).toHaveTextContent("No fue posible eliminar este documento");
        expect(alert).not.toHaveTextContent("API error: 500");
    });

    it("retries a failed document delete from the notice", async () => {
        const user = userEvent.setup();
        const onDelete = vi
            .fn()
            .mockRejectedValueOnce(new TypeError("Failed to fetch"))
            .mockResolvedValueOnce(undefined);
        const { onClose } = renderPanel({ onDelete });

        await user.click(screen.getByRole("button", { name: /^Eliminar$/ }));
        await user.click(await screen.findByRole("button", { name: "Reintentar" }));

        expect(onDelete).toHaveBeenCalledTimes(2);
        await waitFor(() => expect(onClose).toHaveBeenCalledOnce());
    });

    it("reports a failed version delete", async () => {
        const user = userEvent.setup();
        const onDeleteVersion = vi
            .fn()
            .mockRejectedValue(new TypeError("Failed to fetch"));
        renderPanel({
            versions: [
                version(),
                version({ id: "version-2", version_number: 2 }),
            ],
            onDeleteVersion,
        });

        await user.click(
            screen.getByRole("button", { name: "Eliminar Versión 2" }),
        );

        expect(await screen.findByRole("alert")).toHaveTextContent(
            "No fue posible eliminar esta versión",
        );
    });

    it("shows a nameless document in Spanish and never saves that name for it", async () => {
        const user = userEvent.setup();
        const onRenameVersion = vi.fn();
        renderPanel({
            onRenameVersion,
            doc: { ...doc(), filename: "Untitled document" },
            versions: [{ ...version(), filename: "Untitled document" }],
        });
        expect(screen.queryByText("Untitled document")).not.toBeInTheDocument();

        await user.click(screen.getByTitle("Editar el nombre"));
        expect(screen.getByDisplayValue("Documento sin título")).toBeVisible();
        await user.click(screen.getByTitle("Guardar el nombre"));
        expect(screen.queryByTitle("Guardar el nombre")).not.toBeInTheDocument();
        expect(onRenameVersion).not.toHaveBeenCalled();
    });

    it("explains a refused rename without leaking the raw failure", async () => {
        const user = userEvent.setup();
        const onRenameVersion = vi.fn().mockRejectedValue(
            Object.assign(new Error("API error: 500"), { status: 500 }),
        );
        renderPanel({ onRenameVersion });

        await user.click(screen.getByTitle("Editar el nombre"));
        const input = screen.getByDisplayValue("Brief.docx");
        await user.clear(input);
        await user.type(input, "Final brief.docx");
        await user.click(screen.getByTitle("Guardar el nombre"));

        expect(
            await screen.findByText("Algo falló de nuestro lado. Inténtalo de nuevo."),
        ).toBeVisible();
        expect(screen.queryByText(/API error: 500/)).not.toBeInTheDocument();
    });

    it("warns about an extension change in a notice rather than a blocking popup", async () => {
        const user = userEvent.setup();
        const onRenameVersion = vi.fn();
        renderPanel({ onRenameVersion });

        await user.click(screen.getByTitle("Editar el nombre"));
        const input = screen.getByDisplayValue("Brief.docx");
        await user.clear(input);
        await user.type(input, "Brief.pdf");
        await user.click(screen.getByTitle("Guardar el nombre"));

        const alert = await screen.findByRole("alert");
        expect(alert).toHaveTextContent("No fue posible cambiar el nombre de esta versión");
        expect(alert).toHaveTextContent("Deja .docx al final del nombre.");
        expect(onRenameVersion).not.toHaveBeenCalled();
    });
    it("reopens multi-version delete confirmation after a cancelled failed attempt", async () => {
    const user = userEvent.setup();
    const onDelete = vi.fn().mockRejectedValueOnce(new TypeError("Failed to fetch")).mockResolvedValueOnce(undefined);
    renderPanel({ versions: [version(), version({id: "version-2", version_number: 2})], onDelete });
    await user.click(screen.getByRole("button", {name: /^Eliminar$/}));
    const dialog = await screen.findByRole("dialog", {name: "¿Eliminar el documento?"});
    await user.click(within(dialog).getByRole("button", {name: /^Eliminar$/}));
    await screen.findByRole("alert");
    await user.click(within(dialog).getByRole("button", {name: "Cancelar"}));
    await user.click(screen.getByRole("button", {name: "Reintentar"}));
    expect(onDelete).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("dialog", {name: "¿Eliminar el documento?"})).toBeVisible();
 });

});
