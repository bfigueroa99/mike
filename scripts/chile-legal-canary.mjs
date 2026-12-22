#!/usr/bin/env node
// Runs one known search in each Chilean legal source (BCN, the Tribunal
// Constitucional, the Tribunales Tributarios y Aduaneros and the Tribunales
// Ambientales) and one read in Ley Chile, through the backend's own clients,
// and checks each raw answer still carries the fields those clients read
// (backend/src/lib/chileLegal/shape.ts). A change on a source's side is then
// seen before users meet it as silently missing results.
//
// Prints one line per source with only its outcome: ok, bloqueada (the source
// refused this network), error del servidor (a 5xx, a 4xx on the whole host, or
// a 200 whose body is an error object), cambió de forma, sin resultados or no
// responde; for a change of shape, the names of the missing fields, and for a
// server error, its HTTP status. Never queries or texts. Exits 1 when any
// source changed shape or found nothing; a blocked, failing or silent source
// is reported but does not fail the run (Ley Chile only answers from Chile).
//
// Requests go through the same guarded fetch as the backend's clients
// (guardedFetch). An HTTP 4xx is a server error only when the host's root fails
// too; on the endpoint alone it is a moved endpoint, read as cambió de forma.
// The per-source logic, with its tests, is backend/src/lib/chileLegal/canary.ts.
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

let failed = false;
let checked = 0;
const serverErrors = [];
for (const check of CHECKS) {
  // backend/src/lib/chileLegal/canary.ts: the guarded fetch, the shape check and the outcome.
  const { outcome, detail, checked: compared } = await chile.runChileCanaryCheck(check);
  console.log(`${check.source}: ${outcome}${detail ? ` (${detail})` : ""}`);
  if (chile.chileCanaryFails(outcome)) failed = true;
  if (compared) checked += 1;
  if (outcome === "error del servidor") serverErrors.push(check.source);
}

// A server error does not fail the run (no change here repairs it), but the run is not "all good" either.
if (serverErrors.length > 0) {
  console.log(`chile-legal-canary: aviso: error del servidor en ${serverErrors.join(", ")}`);
}
// A run where every source was blocked, failing or silent checked nothing: say so.
console.log(`chile-legal-canary: ${failed ? "FAILED" : "ok"} (${checked} of ${CHECKS.length} sources checked)`);
process.exit(failed ? 1 : 0);
