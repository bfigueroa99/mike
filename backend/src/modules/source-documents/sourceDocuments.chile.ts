// Chilean legislation (`clnorma:*`, from Ley Chile) and decisions of the
// Tribunal Constitucional (`cltc:*`), the Tribunales Tributarios y Aduaneros
// (`cltta:*`) and the Tribunales Ambientales (`clamb:*`) as a source provider.
// The sources are public and need no credentials, so the panel reads a cited source again whatever the
// workspace's connector switch says: the citation was made while it was on.

import {
  ChileLegalSourceError,
  fetchChileSource,
  isChileSourceDocumentId,
  parseChileSourceId,
} from "../../lib/chileLegal";
import type { SourceDocumentResult, SourceProvider, SourceProviderFetchArgs } from "./sourceDocuments.types";

const NOT_FOUND: SourceDocumentResult = { ok: false, kind: "not_found", detail: "Document not found" };

async function fetchDocument(args: SourceProviderFetchArgs): Promise<SourceDocumentResult> {
  const id = parseChileSourceId(args.documentId);
  if (!id) return NOT_FOUND;
  try {
    const source = await fetchChileSource(id);
    if (!source) return NOT_FOUND;
    return {
      ok: true,
      document: {
        ...source.document,
        subdocuments: source.document.subdocuments?.map((subdocument) => ({
          ...subdocument,
          text: source.text,
        })),
      },
    };
  } catch (error) {
    if (error instanceof ChileLegalSourceError && error.failure === "not_found") return NOT_FOUND;
    return { ok: false, kind: "error", error };
  }
}

export const chileLegalSourceProvider: SourceProvider = {
  id: "chile_legal",
  // These prefixes are this provider's whole namespace: a malformed id fails
  // closed as not found instead of falling through to the upload paths.
  ownsDocumentId: isChileSourceDocumentId,
  quoteVerification: "exact",
  // Decisions come from PDFs and norms from fixed-width text: nearly every
  // sentence crosses a line.
  hardWrappedText: true,
  fetch: fetchDocument,
};
