import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { getPanelDocument } from "@/app/lib/mikeApi";
import type { ReactNode } from "react";
import { DocumentWorkspaceScope } from "@/app/contexts/WorkspaceContext";
import { panelDocumentFromCitation, type Citation } from "../shared/types";
import { useResolvedPanelDocument } from "./useResolvedPanelDocument";

vi.mock("@/app/lib/mikeApi", () => ({
    getPanelDocument: vi.fn(),
}));

const getPanelDocumentMock = vi.mocked(getPanelDocument);
const summary = {
    document_id: "case:123",
    title: "Example v Example, 123 U.S. 456",
    type: "case" as const,
    metadata: [],
    quote: {
        quote: "Verified passage",
        verification: { verified: true },
        target: { subdocument_id: "case:123:opinion:1" },
    },
};

describe("useResolvedPanelDocument", () => {
    beforeEach(() => {
        getPanelDocumentMock.mockReset();
    });

    it("hydrates missing case content while preserving the cited quote", async () => {
        getPanelDocumentMock.mockResolvedValue({
            ...summary,
            title: "Provider title",
            subdocuments: [
                {
                    document_id: "case:123:opinion:1",
                    title: "Lead Opinion",
                    type: "html",
                    html: "<p>Verified passage</p>",
                },
            ],
        });

        const { result } = renderHook(() => useResolvedPanelDocument(summary));

        await waitFor(() => expect(result.current.isLoading).toBe(false));
        expect(result.current.document.title).toBe(summary.title);
        expect(result.current.document.quote).toEqual(summary.quote);
        expect(result.current.document.subdocuments).toHaveLength(1);
    });

    it("replaces the stand-in title of an unnamed case with the provider's", async () => {
        getPanelDocumentMock.mockResolvedValue({ ...summary, title: "Provider title" });
        const unnamed = panelDocumentFromCitation({
            kind: "case",
            cluster_id: 123,
        } as Citation, false);
        expect(unnamed.title).toBe("Caso");

        const { result } = renderHook(() => useResolvedPanelDocument(unnamed));

        await waitFor(() =>
            expect(result.current.document.title).toBe("Provider title"),
        );
    });

    it("keeps the stand-in title in Spanish when neither side names the case", async () => {
        // The backend's own stand-in is the English word.
        let finish!: (document: typeof summary) => void;
        getPanelDocumentMock.mockReturnValue(
            new Promise((resolve) => {
                finish = resolve;
            }),
        );
        const { result } = renderHook(() =>
            useResolvedPanelDocument({ ...summary, title: "Case" }),
        );
        expect(result.current.document.title).toBe("Caso");

        await act(async () => finish({ ...summary, title: "Case" }));
        expect(result.current.isLoading).toBe(false);
        expect(result.current.document.title).toBe("Caso");
    });

    it("takes the loaded name over the backend's stand-in", async () => {
        getPanelDocumentMock.mockResolvedValue({ ...summary, title: "Roe v. Doe" });
        const { result } = renderHook(() =>
            useResolvedPanelDocument({ ...summary, title: "Case" }),
        );
        await waitFor(() =>
            expect(result.current.document.title).toBe("Roe v. Doe"),
        );
    });

    it.each([
        ["Request throttled. Expected available in 30 seconds.", "en unos 30 segundos."],
        ["Request throttled. Expected available in 1 seconds.", "en 1 segundo"],
        ["429 Too Many Requests", "en unos segundos."],
    ])("says how long a rate limit lasts: %s", async (message, wait) => {
        getPanelDocumentMock.mockRejectedValue(new Error(message));
        const { result } = renderHook(() => useResolvedPanelDocument(summary));
        await waitFor(() => expect(result.current.error).not.toBeNull());
        expect(result.current.error).toContain(wait);
    });

    it("updates the quote without refetching the same case when its summary changes", async () => {
        getPanelDocumentMock.mockResolvedValue({
            ...summary,
            subdocuments: [
                {
                    document_id: "opinion",
                    title: "Opinion",
                    type: "html",
                    html: "<p>Case content</p>",
                },
            ],
        });
        const { result, rerender } = renderHook(
            ({ document }) => useResolvedPanelDocument(document),
            {
                initialProps: { document: summary },
            },
        );
        await waitFor(() => expect(result.current.isLoading).toBe(false));
        const updated = {
            ...summary,
            quote: { ...summary.quote, quote: "Another passage" },
        };
        rerender({ document: updated });
        expect(result.current.document.quote).toEqual(updated.quote);
        expect(result.current.document.subdocuments).toHaveLength(1);
        expect(getPanelDocumentMock).toHaveBeenCalledOnce();
    });

    it("retries a failed hydration request", async () => {
        getPanelDocumentMock
            .mockRejectedValueOnce(new Error("temporary failure"))
            .mockResolvedValueOnce({
                ...summary,
                subdocuments: [
                    {
                        document_id: "case:123:opinion:1",
                        title: "Lead Opinion",
                        type: "html",
                        text: "Loaded on retry",
                    },
                ],
            });

        const { result } = renderHook(() => useResolvedPanelDocument(summary));
        await waitFor(() => expect(result.current.error).not.toBeNull());

        act(() => result.current.retry());

        await waitFor(() =>
            expect(result.current.document.subdocuments).toHaveLength(1),
        );
        expect(getPanelDocumentMock).toHaveBeenCalledTimes(2);
        expect(result.current.error).toBeNull();
    });
    it("shows the endpoint's fixed 400 sentence, not a generic failure", async () => {
        // MikeApiError carries the body's `detail` as its message and the status.
        const refused = Object.assign(
            new Error("Connect the provider in Settings → Connectors."),
            { status: 400 },
        );
        getPanelDocumentMock.mockRejectedValue(refused);
        const { result } = renderHook(() => useResolvedPanelDocument(summary));
        await waitFor(() => expect(result.current.error).not.toBeNull());
        expect(result.current.error).toBe("Connect the provider in Settings → Connectors.");

        getPanelDocumentMock.mockRejectedValue(
            Object.assign(new Error(JSON.stringify({ detail: "upstream exploded" })), { status: 502 }),
        );
        act(() => result.current.retry());
        await waitFor(() =>
            expect(result.current.error).toBe("No se pudo cargar este documento. Inténtalo de nuevo en unos segundos."),
        );
    });
    it("reads the case in the workspace of the item it is opened from", async () => {
        getPanelDocumentMock.mockResolvedValue({ ...summary, subdocuments: [] });
        const wrapper = ({ children }: { children: ReactNode }) => (
            <DocumentWorkspaceScope orgId="org-1">{children}</DocumentWorkspaceScope>
        );
        renderHook(() => useResolvedPanelDocument(summary), { wrapper });
        await waitFor(() =>
            expect(getPanelDocumentMock).toHaveBeenCalledWith("case:123", "org-1"),
        );
    });

    describe("Legal Data Hunter sources", () => {
        const sourceId = "mcp:c1:2:uk:3:abc";
        const saved = {
            document_id: sourceId,
            title: "R v X",
            type: "case" as const,
            metadata: [],
            actions: [{ type: "link" as const, url: "https://example.com/judgment" }],
            quote: {
                quote: "Held",
                verification: { verified: true },
                target: { subdocument_id: `${sourceId}:text` },
            },
            subdocuments: [
                { document_id: `${sourceId}:text`, title: "R v X", type: "html" as const },
            ],
        };

        it("reads the text again when a saved source has none", async () => {
            getPanelDocumentMock.mockResolvedValue({
                ...saved,
                subdocuments: [
                    {
                        document_id: `${sourceId}:text`,
                        title: "R v X",
                        type: "html",
                        text: "Held, the appeal is allowed.",
                    },
                ],
            });

            const { result } = renderHook(() => useResolvedPanelDocument(saved));

            await waitFor(() => expect(result.current.isLoading).toBe(false));
            expect(getPanelDocumentMock).toHaveBeenCalledWith(sourceId, undefined);
            expect(result.current.document.subdocuments?.[0].text).toBe(
                "Held, the appeal is allowed.",
            );
            expect(result.current.document.quote).toEqual(saved.quote);
        });

        it("does not fetch a source that still has its text", () => {
            const live = {
                ...saved,
                subdocuments: [{ ...saved.subdocuments[0], text: "Held" }],
            };
            const { result } = renderHook(() => useResolvedPanelDocument(live));
            expect(result.current.isLoading).toBe(false);
            expect(getPanelDocumentMock).not.toHaveBeenCalled();
        });

        it("tells a viewer without Legal Data Hunter to connect it", async () => {
            const connect =
                "Connect Legal Data Hunter in Settings → Connectors to view this source.";
            // The endpoint answers a missing connection with a fixed 400.
            getPanelDocumentMock.mockRejectedValue(Object.assign(new Error(connect), { status: 400 }));
            const { result } = renderHook(() => useResolvedPanelDocument(saved));
            await waitFor(() => 
                expect(result.current.error).toBe(
                    "Conecta Legal Data Hunter en Ajustes → Conectores para ver esta fuente.",
                ),
            );
        });
    });
});
