// What the Chilean legal clients read from each source's answer, and a check
// that a raw answer still carries it. The clients themselves are forgiving: a
// record without the fields they need is skipped, so a source that renames a
// field shows up as fewer results, not as an error. The canary
// (scripts/chile-legal-canary.mjs) runs this check on live answers to tell a
// change of shape apart from a search that found nothing.
//
// A field is a dotted path. "list[].field" is present when at least one
// element of the list carries the key (its value may be null: sources leave
// fields empty); an empty list is not asked for its elements' fields. Lists
// nest: "rows[].parts[].text" looks in the parts of every row.
// "head.vars:name" is a name inside a list of names, which is how a SPARQL
// answer declares its columns even when no row binds them.

import { ChileLegalSourceError } from "./http";
import { parseLeyChileXml } from "./leychile";

export const CHILE_SOURCE_SHAPES = {
  "bcn-search": [
    "results.bindings",
    "head.vars:code",
    "head.vars:uri",
    "head.vars:t",
    "head.vars:l",
    "head.vars:nu",
    "head.vars:d",
    "head.vars:score",
    "results.bindings[].code",
    "results.bindings[].uri",
    "results.bindings[].t",
    "results.bindings[].l",
    "results.bindings[].nu",
    "results.bindings[].d",
    "results.bindings[].score",
  ],
  "leychile-norm": ["Norma", "Norma@fechaVersion", "Metadatos.TituloNorma", "@tipoParte", "Texto"],
  "tc-search": [
    "data.results",
    "data.results[].rol",
    "data.results[].competencia",
    "data.results[].highlightParagraphs",
    "data.results[].highlightParagraphs[].full",
    "data.results[].content",
    "data.results[].es_reservada",
  ],
  "tc-decision": [
    "data.results",
    "data.results[].rol",
    "data.results[].content",
    "data.results[].page_count",
    "data.results[].original_file_name",
    "data.results[].competencia",
  ],
  "tc-record": [
    "data",
    "data.fecha_sentencia",
    "data.nombre",
    "data.es_reservada",
    "data.detalle",
    "data.detalle[].valor",
    "data.detalle[].parametro",
    "data.detalle[].parametro.nombre",
  ],
  "tta-search": [
    "data",
    "totalRow",
    "data[].RIT",
    "data[].ID_EXPEDIENTE",
    "data[].TRIBUNAL",
    "data[].FECHA_SENTENCIA",
    "data[].NOMBRE_SERVICIO",
    "data[].NOMBRE_PROCESO",
    "data[].MATERIA_PRINCIPAL",
    "data[].ETIQUETAS",
    "data[].EXTRACTO",
  ],
  "tta-documents": ["data", "data[].REPOSITORIOID", "data[].DESCRIPCION_DOCUMENTO"],
  "environmental-search": [
    "totalItems",
    "jurisprudencias",
    "jurisprudencias[].id",
    "jurisprudencias[].tribunal",
    "jurisprudencias[].rol",
    "jurisprudencias[].tipo",
    "jurisprudencias[].activo",
    "jurisprudencias[].urlSentencia",
    "jurisprudencias[].fechaSentencia",
    "jurisprudencias[].nombreProyecto",
    "jurisprudencias[].descriptores",
  ],
  "environmental-decision": [
    "id",
    "tribunal",
    "rol",
    "tipo",
    "activo",
    "urlSentencia",
    "fechaSentencia",
    "nombreProyecto",
    "descriptores",
  ],
} as const satisfies Record<string, readonly string[]>;

export type ChileShapeKind = keyof typeof CHILE_SOURCE_SHAPES;

/** Lists the source answers with null when nothing matches ("data": null). */
const NULLABLE_LISTS: Partial<Record<ChileShapeKind, readonly string[]>> = {
  "tta-search": ["data"],
};

type Lookup = { found: boolean; value: unknown };

function lookup(root: unknown, path: string): Lookup {
  let current: unknown = root;
  for (const key of path.split(".")) {
    if (!current || typeof current !== "object" || Array.isArray(current) || !(key in current)) {
      return { found: false, value: undefined };
    }
    current = (current as Record<string, unknown>)[key];
  }
  return { found: true, value: current };
}

type JsonObject = Record<string, unknown>;

function isObject(value: unknown): value is JsonObject {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

/** The objects a path of keys and "[]" steps reaches; a step that does not fit reaches nothing. */
function holdersOf(root: unknown, steps: string[]): JsonObject[] {
  let current: unknown[] = [root];
  for (const step of steps) {
    const next: unknown[] = [];
    for (const value of current) {
      if (step === "[]") {
        if (Array.isArray(value)) next.push(...value);
      } else if (isObject(value) && step in value) {
        next.push(value[step]);
      }
    }
    current = next;
  }
  return current.filter(isObject);
}

function missingJsonFields(kind: Exclude<ChileShapeKind, "leychile-norm">, payload: unknown): string[] {
  const fields: readonly string[] = CHILE_SOURCE_SHAPES[kind];
  const lists = new Set(fields.filter((field) => field.includes("[]")).map((field) => field.split("[]")[0]));
  const nullable = new Set(NULLABLE_LISTS[kind] ?? []);
  const missing: string[] = [];
  for (const field of fields) {
    if (field.includes(":")) {
      const [path, name] = field.split(":");
      const { value } = lookup(payload, path);
      if (!Array.isArray(value) || !value.includes(name)) missing.push(field);
      continue;
    }
    if (field.includes("[]")) {
      // A list that is not one is reported by the list's own entry.
      const steps = field.replace(/\[\]/g, ".[]").split(".");
      const key = steps[steps.length - 1];
      const holders = holdersOf(payload, steps.slice(0, -1));
      if (holders.length > 0 && !holders.some((holder) => key in holder)) missing.push(field);
      continue;
    }
    const { found, value } = lookup(payload, field);
    if (!found) {
      missing.push(field);
    } else if (lists.has(field) && !Array.isArray(value) && !(value === null && nullable.has(field))) {
      missing.push(field);
    }
  }
  return missing;
}

function missingNormFields(payload: unknown): string[] {
  if (typeof payload !== "string") return ["Norma"];
  let norm;
  try {
    norm = parseLeyChileXml(payload, 1);
  } catch {
    return ["Norma"];
  }
  const missing: string[] = [];
  if (!norm.versionDate) missing.push("Norma@fechaVersion");
  if (!norm.title) missing.push("Metadatos.TituloNorma");
  if (norm.parts.length === 0) missing.push("Texto");
  else if (!norm.parts.some((part) => part.kind !== null)) missing.push("@tipoParte");
  return missing;
}

/** The fields the client reads that a raw answer no longer carries; empty when it has them all. */
export function missingChileSourceFields(kind: ChileShapeKind, payload: unknown): string[] {
  return kind === "leychile-norm" ? missingNormFields(payload) : missingJsonFields(kind, payload);
}

export type ChileCanaryOutcome =
  | "ok"
  | "bloqueada"
  | "error del servidor"
  | "cambió de forma"
  | "sin resultados"
  | "no responde";

/**
 * Whether a parsed answer is the error object a server sends with a 200 (`{"error": …}` or a
 * non-empty `{"errors": […]}`) rather than data: read for its fields, it would look like a
 * change of shape.
 */
export function chileErrorBody(payload: unknown): boolean {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) return false;
  const body = payload as Record<string, unknown>;
  if (body.error !== undefined && body.error !== null && body.error !== false && body.error !== "") return true;
  return Array.isArray(body.errors) && body.errors.length > 0;
}

/** One source's canary result, from the HTTP status, the client's error, the missing fields and the result count. */
export function chileCanaryOutcome(args: {
  status: number | null;
  error: unknown;
  missing: readonly string[];
  results: number;
  /** The 200 answer was an error object (chileErrorBody), not data. */
  errorBody?: boolean;
  /** After a 4xx, the host's root failed too: the server is down, not the endpoint moved. */
  hostDown?: boolean;
}): ChileCanaryOutcome {
  if (args.status === 401 || args.status === 403 || args.status === 429) return "bloqueada";
  // The server answered, with an error: neither an empty result, nor all good, nor a new shape.
  if (args.errorBody) return "error del servidor";
  if (args.status !== null && args.status >= 500) return "error del servidor";
  // A 4xx on the endpoint alone is a moved or renamed endpoint, which a change here repairs;
  // on the whole host (2026-12-22: every path of datos.bcn.cl answered nginx's 404) it is a server down.
  if (args.status !== null && args.status >= 400) return args.hostDown ? "error del servidor" : "cambió de forma";
  if (args.error) {
    if (!(args.error instanceof ChileLegalSourceError)) return "cambió de forma";
    switch (args.error.failure) {
      case "bad_response":
        return "cambió de forma";
      case "rate_limited":
        return "bloqueada";
      case "not_found":
        return "sin resultados";
      default:
        return "no responde";
    }
  }
  if (args.missing.length > 0) return "cambió de forma";
  return args.results > 0 ? "ok" : "sin resultados";
}

/** A change of shape or an empty answer fails the canary; a blocked or silent source does not. */
export function chileCanaryFails(outcome: ChileCanaryOutcome | string): boolean {
  return outcome === "cambió de forma" || outcome === "sin resultados";
}
