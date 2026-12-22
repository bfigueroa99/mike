#!/usr/bin/env node
// Runs one known search in each Chilean legal source (BCN, the Tribunal
// Constitucional, the Tribunales Tributarios y Aduaneros and the Tribunales
// Ambientales) and one read in Ley Chile, through the backend's own clients,
// and checks each raw answer still carries the fields those clients read
// (backend/src/lib/chileLegal/shape.ts). A change on a source's side is then
// seen before users meet it as silently missing results.
//
// Prints one line per source with only its outcome: ok, bloqueada (the source
// refused this network), error del servidor (an HTTP error status, or a 200
// whose body is an error object), cambió de forma, sin resultados or no
// responde; for a change of shape, the names of the missing fields, and for a
// server error, its HTTP status. Never queries or texts. Exits 1 when any
// source changed shape or found nothing; a blocked, failing or silent source
// is reported but does not fail the run (Ley Chile only answers from Chile).
//
// Requests go through the same guarded fetch as the backend's clients
// (guardedFetch: the SSRF address check, no redirects to private ranges).
//
// Needs the backend built first: npm ci && npm run build in backend/.
//
//   node scripts/chile-legal-canary.mjs

import { existsSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const modulePath = join(root, "backend/dist/lib/chileLegal/index.js");

if (!existsSync(modulePath)) {
  console.error("chile-legal-canary: build the backend first (npm run build in backend/).");
  process.exit(2);
}

const chile = createRequire(import.meta.url)(modulePath);

// Public, stable searches: each has matched for years.
const CHECKS = [
  {
    source: "BCN",
    kind: "bcn-search",
    run: (fetcher) => chile.searchChileanNorms({ query: "protección derechos consumidores" }, { fetcher }),
    count: (result) => result.length,
  },
  {
    source: "Ley Chile",
    kind: "leychile-norm",
    // The Código Civil (one of WELL_KNOWN_CHILEAN_NORMS).
    run: (fetcher) => chile.fetchChileanNormText(172986, { fetcher }),
    count: (result) => result.parts.length,
    text: true,
  },
  {
    source: "Tribunal Constitucional",
    kind: "tc-search",
    run: (fetcher) => chile.searchTcDecisions({ query: "debido proceso" }, { fetcher }),
    count: (result) => result.hits.length,
  },
  {
    source: "Tribunales Tributarios y Aduaneros",
    kind: "tta-search",
    run: (fetcher) => chile.searchTtaDecisions({ query: "liquidación" }, { fetcher }),
    count: (result) => result.hits.length,
  },
  {
    source: "Tribunales Ambientales",
    kind: "environmental-search",
    run: (fetcher) => chile.searchEnvironmentalDecisions({ query: "humedal" }, { fetcher }),
    count: (result) => result.hits.length,
  },
];

/** fetch that keeps the first answer's status and body, for the shape check. */
function recordingFetch() {
  const seen = { status: null, body: null };
  const fetcher = async (url, init) => {
    const response = await chile.guardedChileFetch(url, init);
    if (seen.status === null) {
      seen.status = response.status;
      seen.body = response.ok ? await response.clone().text() : null;
    }
    return response;
  };
  return { fetcher, seen };
}

function parsed(check, body) {
  if (body === null) return undefined;
  if (check.text) return body;
  try {
    return JSON.parse(body);
  } catch {
    return body;
  }
}

let failed = false;
let checked = 0;
for (const check of CHECKS) {
  const { fetcher, seen } = recordingFetch();
  let error = null;
  let results = 0;
  try {
    results = check.count(await check.run(fetcher));
  } catch (caught) {
    error = caught;
  }
  const payload = parsed(check, seen.body);
  const missing = !error && payload !== undefined ? chile.missingChileSourceFields(check.kind, payload) : [];
  const errorBody = !check.text && chile.chileErrorBody(payload);
  const outcome = chile.chileCanaryOutcome({ status: seen.status, error, missing, results, errorBody });
  const detail =
    outcome === "ok"
      ? ` (${results})`
      : outcome === "error del servidor"
        ? seen.status >= 400
          ? ` (HTTP ${seen.status})`
          : " (cuerpo de error)"
        : missing.length > 0
          ? ` (falta ${missing.join(", ")})`
          : "";
  console.log(`${check.source}: ${outcome}${detail}`);
  if (chile.chileCanaryFails(outcome)) failed = true;
  if (outcome !== "bloqueada" && outcome !== "no responde" && outcome !== "error del servidor") checked += 1;
}

// A run where every source was blocked, failing or silent checked nothing: say so.
console.log(`chile-legal-canary: ${failed ? "FAILED" : "ok"} (${checked} of ${CHECKS.length} sources checked)`);
process.exit(failed ? 1 : 0);
