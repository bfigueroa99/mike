// The text of a court decision published only as a PDF (the Tribunales
// Tributarios y Aduaneros and the Tribunales Ambientales).
//
// The PDF is downloaded through the same guarded fetch as every other source
// and parsed in the isolated extraction process, like an uploaded PDF: these
// bytes come from outside, and a hostile or broken file must not cost the API
// process its memory. The text is what read_document gives the model for a
// PDF, so a scanned decision says so instead of reading as blank.
//
// Reading a long decision, and opening it again in the source panel, would
// download and parse the same file each time, so recent texts are kept in a
// small cache. The decisions are public: the cache holds nothing a user owns.

import { runIsolatedExtraction, ExtractionBusyError, ExtractionLimitError, ExtractionParseError } from "../extraction/isolated";
import { textLayerNotice } from "../pdfText";
import {
  ChileLegalSourceError,
  MAX_PDF_BYTES,
  fetchSourceBytes,
  type ChileLegalFetch,
  type ChileLegalSourceName,
} from "./http";

/** Turns a decision's PDF, as loaded by `load`, into text. Tests pass a fake. */
export type DecisionPdfReader = (load: () => Promise<ArrayBuffer>) => Promise<string>;

export type DecisionPdfOptions = {
  fetcher?: ChileLegalFetch;
  signal?: AbortSignal;
  pdfReader?: DecisionPdfReader;
};

const PDF_TIMEOUT_MS = 30_000;
const PDF_ACCEPT = "application/pdf, application/octet-stream;q=0.9, */*;q=0.5";
const CACHE_ENTRIES = 16;
const CACHE_TTL_MS = 30 * 60 * 1000;
/** Longer texts are not kept: sixteen of them stay well under 20 MiB. */
const CACHE_MAX_CHARS = 600_000;

const cache = new Map<string, { text: string; expires: number }>();

function cached(url: string): string | null {
  const entry = cache.get(url);
  if (!entry) return null;
  cache.delete(url);
  if (entry.expires <= Date.now()) return null;
  // Re-inserted, so the Map's order is least recently used first.
  cache.set(url, entry);
  return entry.text;
}

function remember(url: string, text: string): void {
  if (text.length > CACHE_MAX_CHARS) return;
  cache.set(url, { text, expires: Date.now() + CACHE_TTL_MS });
  while (cache.size > CACHE_ENTRIES) {
    const oldest = cache.keys().next().value;
    if (oldest === undefined) break;
    cache.delete(oldest);
  }
}

/** For tests: forget every cached text. */
export function clearDecisionPdfCache(): void {
  cache.clear();
}

const defaultReader: DecisionPdfReader = (load) => runIsolatedExtraction("pdfForModel", load);

// What extractPdfTextForModel gives for a PDF none of whose pages has text.
const SCANNED_NOTICE = textLayerNotice([1], 1);

function isPdf(bytes: ArrayBuffer): boolean {
  return Buffer.from(bytes, 0, Math.min(bytes.byteLength, 1024)).includes("%PDF-");
}

/**
 * The decision's text, or a ChileLegalSourceError the tool can show: the
 * download failed, the file is not a readable PDF, or it has no text layer.
 */
export async function readDecisionPdf(
  source: ChileLegalSourceName,
  url: string,
  options: DecisionPdfOptions = {},
): Promise<string> {
  const hit = cached(url);
  if (hit !== null) return hit;
  const reader = options.pdfReader ?? defaultReader;
  let text: string;
  try {
    text = await reader(async () => {
      const bytes = await fetchSourceBytes(source, url, {
        fetcher: options.fetcher,
        signal: options.signal,
        // The TTA serves its PDFs as application/octet-stream and answers 406
        // to an Accept that does not allow it.
        accept: PDF_ACCEPT,
        timeoutMs: PDF_TIMEOUT_MS,
        maxBytes: MAX_PDF_BYTES,
      });
      if (!isPdf(bytes)) {
        throw new ChileLegalSourceError(source, "bad_response", `${source} sent a file that is not a PDF.`);
      }
      return bytes;
    });
  } catch (error) {
    if (error instanceof ChileLegalSourceError || options.signal?.aborted) throw error;
    if (error instanceof ExtractionBusyError) {
      throw new ChileLegalSourceError(source, "unavailable", "Mike is reading other documents right now. Try this decision again in a moment.", { cause: error });
    }
    if (error instanceof ExtractionLimitError || error instanceof ExtractionParseError) {
      throw new ChileLegalSourceError(source, "bad_response", `The decision's PDF from ${source} could not be read.`, { cause: error });
    }
    throw error;
  }
  const trimmed = text.trim();
  if (!trimmed) {
    throw new ChileLegalSourceError(source, "bad_response", `The decision's PDF from ${source} could not be read.`);
  }
  if (trimmed === SCANNED_NOTICE) {
    throw new ChileLegalSourceError(source, "bad_response", `The decision's PDF from ${source} is a scan without a text layer, so it cannot be read. Give its link instead of quoting it.`);
  }
  remember(url, trimmed);
  return trimmed;
}
