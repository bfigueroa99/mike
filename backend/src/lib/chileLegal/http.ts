// The one way the Chilean legal sources are fetched.
//
// Every request goes through guardedFetch, so a DNS answer pointing at a
// private address is refused and every redirect hop is re-checked. Bodies are
// read up to a fixed size, and every failure becomes a ChileLegalSourceError
// whose message we wrote: the chat engine shows it to the model as the tool's
// result, so it must never carry a source's own error page.

import { guardedFetch } from "../mcp/client";

/** fetch, narrowed to what the clients need; tests pass a fake. */
export type ChileLegalFetch = (
  url: string,
  init?: RequestInit,
) => Promise<Response>;

export type ChileLegalSourceName =
  | "BCN"
  | "Ley Chile"
  | "Tribunal Constitucional"
  | "Tribunales Tributarios y Aduaneros"
  | "Tribunales Ambientales";

/** The kinds of failure a tool reports, so callers can branch without parsing text. */
export type ChileLegalFailure =
  | "unavailable"
  | "rate_limited"
  | "timeout"
  | "bad_response"
  | "not_found";

export class ChileLegalSourceError extends Error {
  readonly failure: ChileLegalFailure;
  readonly source: ChileLegalSourceName;

  constructor(
    source: ChileLegalSourceName,
    failure: ChileLegalFailure,
    message: string,
    options?: { cause?: unknown },
  ) {
    super(message, options?.cause === undefined ? undefined : { cause: options.cause });
    this.name = "ChileLegalSourceError";
    this.source = source;
    this.failure = failure;
  }
}

export const DEFAULT_TIMEOUT_MS = 20_000;
/** A page of Tribunal Constitucional results carries five full decisions. */
export const MAX_RESPONSE_BYTES = 8 * 1024 * 1024;
/** A decision's PDF; the longest environmental decisions run to a few MiB. */
export const MAX_PDF_BYTES = 16 * 1024 * 1024;

const defaultFetch: ChileLegalFetch = (url, init) =>
  guardedFetch(url, init, { label: "Chilean legal source URL" });

/** The guarded fetch every client uses by default, for callers (the canary) that wrap it. */
export const guardedChileFetch: ChileLegalFetch = defaultFetch;

function statusError(source: ChileLegalSourceName, status: number, missingRecordIs404: boolean): ChileLegalSourceError {
  if (status === 429) {
    return new ChileLegalSourceError(
      source,
      "rate_limited",
      `${source} is limiting requests right now. Stop calling its tools for this answer and use what you already have.`,
    );
  }
  if (status === 404 && missingRecordIs404) {
    return new ChileLegalSourceError(source, "not_found", `${source} has no such record.`);
  }
  if (status === 404) {
    // On 2026-12-22 every path of datos.bcn.cl answered 404: read as "no such
    // record", the assistant would have said that a law does not exist.
    return new ChileLegalSourceError(
      source,
      "unavailable",
      `${source} could not answer right now (HTTP 404: its address is down or has moved). This does not mean that nothing matches or that what you asked for does not exist: say that the source did not answer, and do not repeat the call for this answer.`,
    );
  }
  if (status === 401 || status === 403) {
    return new ChileLegalSourceError(
      source,
      "unavailable",
      `${source} refused the request from this server (HTTP ${status}). It may only accept connections from Chile.`,
    );
  }
  return new ChileLegalSourceError(
    source,
    "unavailable",
    `${source} could not answer right now (HTTP ${status}).`,
  );
}

async function readCapped(
  source: ChileLegalSourceName,
  response: Response,
  maxBytes: number,
): Promise<Uint8Array> {
  const declared = Number(response.headers.get("content-length"));
  if (Number.isFinite(declared) && declared > maxBytes) {
    await response.body?.cancel().catch(() => undefined);
    throw new ChileLegalSourceError(source, "bad_response", `${source} sent a response too large to read.`);
  }
  if (!response.body) return new Uint8Array(await response.arrayBuffer());
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > maxBytes) {
      await reader.cancel().catch(() => undefined);
      throw new ChileLegalSourceError(source, "bad_response", `${source} sent a response too large to read.`);
    }
    chunks.push(value);
  }
  return Buffer.concat(chunks);
}

export type FetchSourceOptions = {
  fetcher?: ChileLegalFetch;
  accept?: string;
  timeoutMs?: number;
  maxBytes?: number;
  signal?: AbortSignal;
  /** Sent as a JSON POST body; without it the request is a GET. */
  jsonBody?: unknown;
  /** The endpoint answers 404 for an id it does not have; anywhere else a 404 is the source failing. */
  missingRecordIs404?: boolean;
};

async function fetchSourceBody(
  source: ChileLegalSourceName,
  url: string,
  options: FetchSourceOptions,
): Promise<Uint8Array> {
  const fetcher = options.fetcher ?? defaultFetch;
  const timeout = AbortSignal.timeout(options.timeoutMs ?? DEFAULT_TIMEOUT_MS);
  const signal = options.signal ? AbortSignal.any([options.signal, timeout]) : timeout;
  const headers: Record<string, string> = { Accept: options.accept ?? "application/json" };
  const init: RequestInit = { method: "GET", headers, signal };
  if (options.jsonBody !== undefined) {
    init.method = "POST";
    headers["Content-Type"] = "application/json";
    init.body = JSON.stringify(options.jsonBody);
  }
  let response: Response;
  try {
    response = await fetcher(url, init);
  } catch (error) {
    if (options.signal?.aborted) throw error;
    if (timeout.aborted) {
      throw new ChileLegalSourceError(source, "timeout", `${source} did not answer in time.`, { cause: error });
    }
    throw new ChileLegalSourceError(source, "unavailable", `${source} could not be reached.`, { cause: error });
  }
  if (!response.ok) {
    await response.body?.cancel().catch(() => undefined);
    throw statusError(source, response.status, options.missingRecordIs404 === true);
  }
  try {
    return await readCapped(source, response, options.maxBytes ?? MAX_RESPONSE_BYTES);
  } catch (error) {
    if (error instanceof ChileLegalSourceError || options.signal?.aborted) throw error;
    // The connection dropped while the body was arriving.
    throw new ChileLegalSourceError(source, timeout.aborted ? "timeout" : "unavailable", `${source} stopped answering before the response was complete.`, { cause: error });
  }
}

export async function fetchSourceText(
  source: ChileLegalSourceName,
  url: string,
  options: FetchSourceOptions = {},
): Promise<string> {
  return new TextDecoder("utf-8").decode(await fetchSourceBody(source, url, options));
}

/** A binary response, such as a decision's PDF, as its own ArrayBuffer. */
export async function fetchSourceBytes(
  source: ChileLegalSourceName,
  url: string,
  options: FetchSourceOptions = {},
): Promise<ArrayBuffer> {
  const body = await fetchSourceBody(source, url, options);
  return Uint8Array.from(body).buffer;
}

export async function fetchSourceJson(
  source: ChileLegalSourceName,
  url: string,
  options: FetchSourceOptions = {},
): Promise<unknown> {
  const text = await fetchSourceText(source, url, options);
  try {
    return JSON.parse(text) as unknown;
  } catch (error) {
    throw new ChileLegalSourceError(source, "bad_response", `${source} sent a response that is not valid JSON.`, { cause: error });
  }
}

export type JsonRecord = Record<string, unknown>;

export function asRecord(value: unknown): JsonRecord | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as JsonRecord)
    : null;
}

export function asText(value: unknown): string | null {
  if (typeof value === "string") {
    const trimmed = value.trim();
    return trimmed ? trimmed : null;
  }
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  return null;
}

/** Lowercase, without accents, with runs of whitespace collapsed. */
export function foldText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/\p{Mn}/gu, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}
