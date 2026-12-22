// One source's check for the Chilean sources canary (scripts/chile-legal-canary.mjs):
// run the client's known search through a fetch that records the first answer,
// compare the raw answer with the fields the client reads (shape.ts), and turn
// the result into the outcome the canary prints. Here, not in the script, so the
// wiring has tests.

import { guardedChileFetch, type ChileLegalFetch } from "./http";
import {
  chileCanaryOutcome,
  chileErrorBody,
  missingChileSourceFields,
  type ChileCanaryOutcome,
  type ChileShapeKind,
} from "./shape";

export type ChileCanaryCheck = {
  kind: ChileShapeKind;
  /** The answer is text (Ley Chile's XML), not JSON. */
  text?: boolean;
  run: (fetcher: ChileLegalFetch) => Promise<unknown>;
  count: (result: unknown) => number;
};

export type ChileCanaryResult = {
  outcome: ChileCanaryOutcome;
  /** What goes in parentheses after the outcome; empty when nothing. */
  detail: string;
  /** Whether the source's answer was actually compared (not blocked, silent or failing). */
  checked: boolean;
};

/** The canary requests through the same guarded fetch as the clients. */
export const CANARY_DEFAULT_FETCH: ChileLegalFetch = guardedChileFetch;

function parsed(text: boolean | undefined, body: string | null): unknown {
  if (body === null) return undefined;
  if (text) return body;
  try {
    return JSON.parse(body);
  } catch {
    return body;
  }
}

/** Whether the host's root fails too: then a 4xx means the server is down, not that the endpoint moved. */
async function rootFails(url: string, fetcher: ChileLegalFetch): Promise<boolean> {
  try {
    const response = await fetcher(`${new URL(url).origin}/`, { method: "GET", signal: AbortSignal.timeout(20_000) });
    await response.body?.cancel().catch(() => undefined);
    return response.status >= 400;
  } catch {
    return true;
  }
}

export async function runChileCanaryCheck(
  check: ChileCanaryCheck,
  fetcher: ChileLegalFetch = CANARY_DEFAULT_FETCH,
): Promise<ChileCanaryResult> {
  const seen: { url: string | null; status: number | null; body: string | null } = { url: null, status: null, body: null };
  const recording: ChileLegalFetch = async (url, init) => {
    const response = await fetcher(url, init);
    if (seen.status === null) {
      seen.url = url;
      seen.status = response.status;
      seen.body = response.ok ? await response.clone().text() : null;
    }
    return response;
  };
  let error: unknown = null;
  let results = 0;
  try {
    results = check.count(await check.run(recording));
  } catch (caught) {
    error = caught;
  }
  const payload = parsed(check.text, seen.body);
  const errorBody = !check.text && chileErrorBody(payload);
  const missing = !error && !errorBody && payload !== undefined ? missingChileSourceFields(check.kind, payload) : [];
  const status = seen.status;
  const clientError = status !== null && status >= 400 && status < 500 && ![401, 403, 429].includes(status);
  const hostDown = clientError && seen.url !== null ? await rootFails(seen.url, fetcher) : false;
  const outcome = chileCanaryOutcome({ status, error, missing, results, errorBody, hostDown });

  let detail = "";
  if (outcome === "ok") detail = String(results);
  else if (outcome === "error del servidor") {
    detail = errorBody ? "cuerpo de error" : `HTTP ${status}${hostDown ? ", también la raíz" : ""}`;
  } else if (outcome === "cambió de forma" && clientError) detail = `HTTP ${status}; la raíz responde`;
  else if (missing.length > 0) detail = `falta ${missing.join(", ")}`;

  const checked = outcome !== "bloqueada" && outcome !== "no responde" && outcome !== "error del servidor";
  return { outcome, detail, checked };
}
