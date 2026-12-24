"use client";

import { useCallback, useEffect, useState } from "react";
import { getPanelDocument } from "@/app/lib/mikeApi";
import { useDocumentWorkspace } from "@/app/contexts/WorkspaceContext";
import type { PanelDocument } from "../shared/types";
import { documentCapabilities } from "../shared/documentCapabilities";
import { t } from "@/app/lib/i18n";
import { interfaceMessage } from "@/app/lib/userFacingError";

/** The stand-in title of an unnamed case: this app's, or the backend's. */
const isStandInTitle = (title: string) =>
    title === t("Case") || title === "Case";

function mergePanelDocuments(
    summary: PanelDocument,
    loaded: PanelDocument,
): PanelDocument {
    return {
        ...loaded,
        title:
            summary.title && !isStandInTitle(summary.title)
                ? summary.title
                : loaded.title,
        metadata: summary.metadata.length ? summary.metadata : loaded.metadata,
        actions: summary.actions?.length ? summary.actions : loaded.actions,
        quote: summary.quote ?? loaded.quote,
    };
}

/** The backend's stand-in title, in the interface language. */
function withShownTitle(document: PanelDocument): PanelDocument {
    if (!isStandInTitle(document.title)) return document;
    return { ...document, title: t("Case") };
}

function friendlyDocumentError(reason: unknown): string {
    if (!(reason instanceof Error)) return t("Could not load this document.");
    let message = reason.message;
    try {
        const parsed = JSON.parse(message) as { detail?: unknown };
        if (typeof parsed.detail === "string") message = parsed.detail;
    } catch {
        // Keep the original message.
    }
    // The source-documents endpoint answers 400 only with a fixed sentence
    // written for the reader: a connection to set up or fix in Settings.
    const status = (reason as { status?: unknown }).status;
    if (status === 400 && message.trim()) return interfaceMessage(message);
    if (message.includes("429") || /rate limit|throttled/i.test(message)) {
        const wait = message.match(/available in\s+(\d+)\s+seconds/i)?.[1];
        return wait
            ? t.plural(Number(wait), {
                  one: "This source is temporarily rate limited. Please try again in about {count} second.",
                  other: "This source is temporarily rate limited. Please try again in about {count} seconds.",
              })
            : t(
                  "This source is temporarily rate limited. Please try again shortly.",
              );
    }
    return t("Could not load this document. Please try again shortly.");
}

export function useResolvedPanelDocument(document: PanelDocument): {
    document: PanelDocument;
    isLoading: boolean;
    error: string | null;
    retry: () => void;
} {
    const documentId = document.document_id;
    // The workspace of the chat, review or project the document is opened
    // from (else the active one): a provider-backed source is read with that
    // workspace's connection to the provider.
    const workspace = useDocumentWorkspace();
    const needsHydration = documentCapabilities(document).hydrateOnOpen;
    const [request, setRequest] = useState<{
        documentId: string;
        loaded: PanelDocument | null;
        loading: boolean;
        error: string | null;
    } | null>(null);
    const [requestVersion, setRequestVersion] = useState(0);
    const retry = useCallback(
        () => setRequestVersion((current) => current + 1),
        [],
    );

    useEffect(() => {
        if (!needsHydration) return;
        let cancelled = false;
        // eslint-disable-next-line react-hooks/set-state-in-effect -- start the request for a new case or explicit retry
        setRequest({ documentId, loaded: null, loading: true, error: null });
        void getPanelDocument(documentId, workspace)
            .then((loaded) => {
                if (!cancelled)
                    setRequest({
                        documentId,
                        loaded,
                        loading: false,
                        error: null,
                    });
            })
            .catch((reason: unknown) => {
                if (!cancelled)
                    setRequest({
                        documentId,
                        loaded: null,
                        loading: false,
                        error: friendlyDocumentError(reason),
                    });
            });
        return () => {
            cancelled = true;
        };
    }, [documentId, needsHydration, requestVersion, workspace]);

    // File metadata is complete: pass the current version through synchronously
    // with its refetch key. Case hydration is keyed by identity, not by incoming
    // summary objects, which can change on every chat token or quote selection.
    if (!needsHydration)
        return { document, isLoading: false, error: null, retry };
    const currentRequest = request?.documentId === documentId ? request : null;
    return {
        document: withShownTitle(
            currentRequest?.loaded
                ? mergePanelDocuments(document, currentRequest.loaded)
                : document,
        ),
        isLoading: currentRequest?.loading ?? true,
        error: currentRequest?.error ?? null,
        retry,
    };
}
