// Decisions of the three Tribunales Ambientales (Antofagasta, Santiago and
// Valdivia), from the API behind their joint case-law search
// (https://www.buscadorambiental.cl). The calls used here are the anonymous
// requests that search page makes: no key, no session; the site publishes no
// robots.txt.
//
// The search also lists Supreme Court and Court of Appeals rulings on
// environmental cases. Those belong to the Poder Judicial, which this
// connector leaves out, so the search is restricted to the three courts'
// own decisions and anything else that comes back is dropped.
//
// A decision is known by the search's numeric id: its rol ("R-484-2024")
// repeats from one court to the next. The text is read from its PDF, which
// the record links as "S<court> Rol N° <rol>": a court's own judgment. A
// record whose link names anything else is not read.

import { readDecisionPdf, type DecisionPdfOptions } from "./decisionPdf";
import { ChileLegalSourceError, asRecord, asText, fetchSourceJson } from "./http";
import { chileanDate } from "./tta";

const SITE = "https://www.buscadorambiental.cl";
export const ENVIRONMENTAL_API_BASE = `${SITE}/buscador-api`;
const SOURCE = "Tribunales Ambientales";

export const ENVIRONMENTAL_COURTS = {
  "1TA": "Primer Tribunal Ambiental",
  "2TA": "Segundo Tribunal Ambiental",
  "3TA": "Tercer Tribunal Ambiental",
} as const;
export type EnvironmentalCourt = keyof typeof ENVIRONMENTAL_COURTS;

const PAGE_SIZE = 10;
const MAX_PAGE = 50;
const MAX_QUERY_CHARS = 200;
const MAX_DESCRIPTORS_CHARS = 400;
const DECISION_ID = /^[1-9]\d{0,9}$/;
const ROL = /^[A-Z]{1,2}-\d{1,5}-\d{4}$/;
const FILE_PATH = "/buscador-api/file/view/jurisprudencia/";

export type EnvironmentalDecisionHit = {
  /** The search's id for the decision, which reads it. */
  id: string;
  court: EnvironmentalCourt;
  courtName: string;
  /** "R-484-2024". */
  rol: string;
  /** "2026-09-28". */
  date: string | null;
  /** The project or activity the case is about. */
  project: string | null;
  /** The court's descriptors: norms applied and subjects. */
  descriptors: string | null;
};

export type EnvironmentalSearchResult = {
  total: number;
  page: number;
  lastPage: number;
  hits: EnvironmentalDecisionHit[];
};

export type EnvironmentalDecision = EnvironmentalDecisionHit & {
  text: string;
  /** The decision's PDF, which a person can open. */
  url: string;
};

/** "100310" → "100310"; null when it is not a decision id. */
export function environmentalDecisionId(value: string | number): string | null {
  const id = String(value).trim();
  return DECISION_ID.test(id) ? id : null;
}

function isCourt(value: string | null): value is EnvironmentalCourt {
  return value !== null && Object.prototype.hasOwnProperty.call(ENVIRONMENTAL_COURTS, value);
}

function short(value: unknown, max: number): string | null {
  const text = asText(value)?.replace(/\s+/g, " ").trim();
  if (!text) return null;
  return text.length > max ? `${text.slice(0, max)}…` : text;
}

function cleanQuery(query: string): string {
  return query.replace(/[\u0000-\u001f]/g, " ").replace(/\s+/g, " ").trim().slice(0, MAX_QUERY_CHARS);
}

type EnvironmentalRecord = EnvironmentalDecisionHit & { fileName: string };

/**
 * One decision from either call, or null when it is not one of the three
 * courts' own decisions. The list marks those `tipo: "TA"`; the single-record
 * call leaves `tipo` empty, so only a value other than "TA" excludes.
 */
function parseRecord(value: unknown): EnvironmentalRecord | null {
  const record = asRecord(value);
  if (!record) return null;
  const id = environmentalDecisionId(asText(record.id) ?? "");
  const court = asText(record.tribunal);
  const rol = asText(record.rol);
  const kind = asText(record.tipo);
  if (!id || !isCourt(court) || !rol || !ROL.test(rol)) return null;
  if (kind && kind !== "None" && kind !== "TA") return null;
  if (asText(record.activo)?.toLowerCase() === "false") return null;
  const name = fileName(asText(record.urlSentencia), id);
  if (name !== `S${court} Rol N° ${rol}`) return null;
  return {
    id,
    court,
    courtName: ENVIRONMENTAL_COURTS[court],
    rol,
    date: chileanDate(record.fechaSentencia),
    project: short(record.nombreProyecto, 300),
    descriptors: short(record.descriptores, MAX_DESCRIPTORS_CHARS),
    fileName: name,
  };
}

/**
 * The decision's file name from the record's own link
 * ("/buscador-api/file/view/jurisprudencia/S2TA Rol N° R-484-2024?id=100310"),
 * or null when the link has any other shape or names another decision.
 */
function fileName(link: string | null, id: string): string | null {
  if (!link?.startsWith(FILE_PATH)) return null;
  const [path, query, ...rest] = link.slice(FILE_PATH.length).split("?");
  if (rest.length || !path || path.includes("/") || path.includes("\\") || path.length > 200) return null;
  if (query !== `id=${id}`) return null;
  return path;
}

export function environmentalDecisionUrl(id: string, name: string): string {
  return `${ENVIRONMENTAL_API_BASE}/file/view/jurisprudencia/${encodeURIComponent(name)}?id=${encodeURIComponent(id)}`;
}

export function parseEnvironmentalSearch(payload: unknown, page: number): EnvironmentalSearchResult {
  const root = asRecord(payload);
  const list = root?.jurisprudencias;
  if (!root || !Array.isArray(list)) {
    throw new ChileLegalSourceError(SOURCE, "bad_response", "The Tribunales Ambientales sent search results in an unexpected shape.");
  }
  const hits = list
    .map(parseRecord)
    .filter((record): record is EnvironmentalRecord => record !== null)
    .map(({ fileName: _fileName, ...hit }) => hit);
  const total = Number(root.totalItems);
  const known = Number.isSafeInteger(total) && total >= 0 ? total : hits.length;
  return {
    total: known,
    page,
    lastPage: Math.max(1, Math.min(MAX_PAGE, Math.ceil(known / PAGE_SIZE))),
    hits,
  };
}

export async function searchEnvironmentalDecisions(
  args: { query: string; page?: number },
  options: DecisionPdfOptions = {},
): Promise<EnvironmentalSearchResult> {
  const query = cleanQuery(args.query);
  if (query.length < 2) {
    throw new ChileLegalSourceError(SOURCE, "not_found", "Give at least one word to search the Tribunales Ambientales' decisions.");
  }
  const page = Math.min(Math.max(Math.trunc(args.page ?? 1), 1), MAX_PAGE);
  const payload = await fetchSourceJson(SOURCE, `${ENVIRONMENTAL_API_BASE}/jurisprudencias/list`, {
    ...options,
    jsonBody: {
      search: query,
      orden: "nuevo",
      checkbox: "",
      page,
      pageSize: PAGE_SIZE,
      tribunales: Object.keys(ENVIRONMENTAL_COURTS),
    },
  });
  return parseEnvironmentalSearch(payload, page);
}

/**
 * A decision with its text, by its id; null when the search has no such
 * judgment of the three courts. An unknown id is answered with HTTP 404.
 */
export async function fetchEnvironmentalDecision(
  idValue: string | number,
  options: DecisionPdfOptions = {},
): Promise<EnvironmentalDecision | null> {
  const id = environmentalDecisionId(idValue);
  if (!id) {
    throw new ChileLegalSourceError(SOURCE, "not_found", "Give the decision's id from the search, such as 100310.");
  }
  const params = new URLSearchParams({ id });
  const payload = await fetchSourceJson(SOURCE, `${ENVIRONMENTAL_API_BASE}/jurisprudencias/get?${params}`, {
    ...options,
    missingRecordIs404: true,
  });
  const record = parseRecord(payload);
  if (!record || record.id !== id) return null;
  const url = environmentalDecisionUrl(id, record.fileName);
  const text = await readDecisionPdf(SOURCE, url, options);
  const { fileName: _fileName, ...hit } = record;
  return { ...hit, text, url };
}
