// Provider-backed sources inside one assistant request.
//
// A connector tool can return a complete document (a judgment, a statute).
// The source-documents module recognises it; this file gives it a place in
// the request's document store so the model can read, search and cite it
// like an attachment. Nothing is persisted: citations carry the provider's
// document id and the panel reads the text again from the provider.

import type { ExternalSource, SourceDocument } from "../../../../lib/sourceDocuments";
import type { DocIndex, DocStore } from "../types";

/**
 * Registers a source for this request and returns its `doc-N` handle. A
 * source already registered under the same provider document id keeps its
 * handle, with the newer text.
 */
export function registerExternalSource(
  source: ExternalSource,
  docIndex: DocIndex,
  docStore: DocStore,
): string {
  let handle = Object.entries(docIndex).find(
    ([, document]) => document.document_id === source.document.document_id,
  )?.[0];
  if (!handle) {
    let index = Object.keys(docIndex).length;
    while (docIndex[`doc-${index}`] || docStore.has(`doc-${index}`)) index++;
    handle = `doc-${index}`;
  }
  docIndex[handle] = {
    document_id: source.document.document_id,
    filename: source.document.title,
  };
  docStore.set(handle, {
    storage_path: "",
    file_type: "text/plain",
    filename: source.document.title,
    inline_text: source.text,
    external_source: source.document,
  });
  return handle;
}

/**
 * The one exact-match rule for a provider that verifies quotes verbatim: the
 * quote, as the model wrote it, occurs in the canonical text. No whitespace or
 * punctuation tolerance, so a changed legal quotation never passes.
 */
export function quoteOccursVerbatim(text: string, quote: string): boolean {
  return !!quote.trim() && text.includes(quote);
}

/** A wrapped quote is a passage, not a document: longer ones only match as written. */
const MAX_WRAPPED_QUOTE_CHARS = 4_000;

/**
 * The source's own passage for a quote of an exact provider, or null when the
 * quote does not occur in it. With `hardWrapped`, runs of whitespace match
 * each other, and what is returned is the text as the source has it: a quote
 * that joins two lines is kept, and what gets cited is still verbatim. The
 * runs are bounded, so a source cannot stretch a short quote into a long one.
 */
export function verbatimExcerpt(
  text: string,
  quote: string,
  options: { hardWrapped?: boolean } = {},
): string | null {
  if (quoteOccursVerbatim(text, quote)) return quote;
  const words = quote.split(/\s+/).filter(Boolean);
  if (!options.hardWrapped || words.length < 2 || quote.length > MAX_WRAPPED_QUOTE_CHARS) return null;
  const pattern = words.map((word) => word.replace(/[\\^$.*+?()[\]{}|]/g, "\\$&")).join("\\s{1,100}");
  return text.match(new RegExp(pattern))?.[0] ?? null;
}

/**
 * The longest source read_document gives whole. A code runs to over a million
 * characters, more than a model takes in one request, so handing it over would
 * end the answer instead of informing it.
 */
export const MAX_WHOLE_SOURCE_CHARS = 400_000;

const READ_BY_PARTS =
  'Find the passage you need with find_in_document, or, for a Chilean norm, read one article with chile_read_legislation and its "article".';

/** What read_document answers for a source too long to give whole, or null when it can be read. */
export function oversizedSourceResult(handle: string, entry: ReturnType<DocStore["get"]>): string | null {
  const chars = entry?.external_source ? (entry.inline_text?.length ?? 0) : 0;
  if (chars <= MAX_WHOLE_SOURCE_CHARS) return null;
  return JSON.stringify({
    ok: false,
    error: `"${handle}" has ${chars} characters, too many to read whole.`,
    next_required_action: READ_BY_PARTS,
  });
}

/** Appended to a connector result that carried a citable source of `chars` characters. */
export function externalSourceCitationHint(
  handle: string,
  truncated: boolean | undefined,
  chars = 0,
): string {
  let hint = `\n\nThis result is a complete source document, available in this chat as doc_id "${handle}". Cite it with that doc_id, each citation with one quote copied exactly from its text.`;
  if (truncated && chars > MAX_WHOLE_SOURCE_CHARS) {
    hint += ` The result above is only the start of a document of ${chars} characters, too long to read whole. ${READ_BY_PARTS} Do not rely on or quote any part you have not seen.`;
  } else if (truncated) {
    hint += ` The result above was cut off before the end of the document. Call read_document with doc_id "${handle}" to read the full text before relying on or quoting any part not shown above.`;
  }
  return hint;
}

/**
 * What is kept in place of an external source's text wherever a tool result
 * is persisted (a subagent's transcript, an approval's stored result): the
 * reference only. The text stays in memory for the request and is read again
 * from the provider when the source is opened.
 */
export function externalSourceReference(
  document: SourceDocument,
  handle?: string,
): string {
  return JSON.stringify({
    ok: true,
    external_source: {
      document_id: document.document_id,
      title: document.title,
      ...(handle ? { doc_id: handle } : {}),
      note: "Source text is not stored; it is read again from the provider when the source is opened.",
    },
  });
}
