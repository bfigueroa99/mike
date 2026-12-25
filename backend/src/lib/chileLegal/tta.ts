// Decisions of the Tribunales Tributarios y Aduaneros (TTA), from the public
// API behind the TTA's own case-law search (https://ojv.tta.cl). The three
// calls used here are the anonymous GET requests that search makes: no key,
// no session. ojv.tta.cl publishes no robots.txt and www.tta.cl's allows every
// agent.
//
// A case is known by its RIT ("GR-08-00084-2013": kind, court, number, year).
// Its decision is a PDF among the case's documents; the text is read from it.
//
// The search matches a phrase as written against upper-case text, so the
// query is upper-cased (accents kept: "LIQUIDACIÓN" and "LIQUIDACION" find
// different cases). Paging is by row number, counted from 1, and the two calls
// differ: the search returns rows `offset` to `limit`, the case's documents
// rows after `offset` up to `limit`.

import { readDecisionPdf, type DecisionPdfOptions } from "./decisionPdf";
import { ChileLegalSourceError, asRecord, asText, fetchSourceJson, foldText } from "./http";

export const TTA_API_BASE = "https://ojv.tta.cl/api/sentencias";
const SOURCE = "Tribunales Tributarios y Aduaneros";

const PAGE_SIZE = 10;
const MAX_PAGE = 50;
const MAX_QUERY_CHARS = 120;
const MAX_LABELS_CHARS = 400;
const MAX_SUMMARY_CHARS = 700;
const MAX_DOCUMENTS = 50;

const RIT = /^[A-Z]{2}-\d{2}-\d{5}-\d{4}$/;
const CASE_ID = /^[0-9a-f]{32}$/i;
const REPOSITORY_ID = /^[A-Za-z0-9+/=_-]{4,64}$/;

export type TtaDecisionHit = {
  rit: string;
  /** "Tribunal de Valparaiso", as the TTA names its courts. */
  court: string | null;
  /** "2014-11-25". */
  date: string | null;
  /** "Servicio de Impuestos Internos", "Servicio Nacional de Aduanas". */
  agency: string | null;
  procedure: string | null;
  subject: string | null;
  /** The TTA's own descriptors of the decision. */
  labels: string | null;
  /** The TTA's own summary of the decision. */
  summary: string | null;
};

export type TtaSearchResult = {
  total: number;
  page: number;
  lastPage: number;
  hits: TtaDecisionHit[];
};

export type TtaDecision = TtaDecisionHit & {
  text: string;
  /** The decision's PDF, which a person can open. */
  url: string;
};

/** "gr-08-00084-2013", " GR 08 00084 2013 " → "GR-08-00084-2013"; null when it is not a RIT. */
export function ttaRit(value: string): string | null {
  const rit = value.trim().toUpperCase().replace(/\s+/g, "-");
  return RIT.test(rit) ? rit : null;
}

function cleanQuery(query: string): string {
  return query
    .replace(/[\u0000-\u001f]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, MAX_QUERY_CHARS)
    .toLocaleUpperCase("es-CL");
}

function short(value: unknown, max: number): string | null {
  const text = asText(value)?.replace(/^['"]+|['"]+$/g, "").replace(/\s+/g, " ").trim();
  if (!text) return null;
  return text.length > max ? `${text.slice(0, max)}…` : text;
}

/** "25-11-2014" or "25/11/2014" → "2014-11-25". */
export function chileanDate(value: unknown): string | null {
  const match = asText(value)?.match(/^(\d{2})[-/](\d{2})[-/](\d{4})$/);
  return match ? `${match[3]}-${match[2]}-${match[1]}` : null;
}

function searchUrl(text: string, first: number, last: number): string {
  const params = new URLSearchParams({
    offset: String(first),
    limit: String(last),
    texto: text,
    ano: "",
    tribunal: "",
    materia: "",
    servicio: "",
    procedimiento: "",
  });
  return `${TTA_API_BASE}/jurisprudenciales?${params}`;
}

type TtaCase = TtaDecisionHit & { caseId: string | null };

function parseRows(payload: unknown): { total: number; rows: TtaCase[] } {
  const root = asRecord(payload);
  const data = root?.data;
  // No match is `data: null`.
  if (!root || (data !== null && !Array.isArray(data))) {
    throw new ChileLegalSourceError(SOURCE, "bad_response", "The Tribunales Tributarios y Aduaneros sent search results in an unexpected shape.");
  }
  const rows: TtaCase[] = [];
  for (const item of Array.isArray(data) ? data : []) {
    const record = asRecord(item);
    const rit = record ? ttaRit(asText(record.RIT) ?? "") : null;
    if (!record || !rit) continue;
    const caseId = asText(record.ID_EXPEDIENTE);
    rows.push({
      rit,
      court: short(record.TRIBUNAL, 120),
      date: chileanDate(record.FECHA_SENTENCIA),
      agency: short(record.NOMBRE_SERVICIO, 120),
      procedure: short(record.NOMBRE_PROCESO, 200),
      subject: short(record.MATERIA_PRINCIPAL, 200),
      labels: short(record.ETIQUETAS, MAX_LABELS_CHARS),
      summary: short(record.EXTRACTO, MAX_SUMMARY_CHARS),
      caseId: caseId && CASE_ID.test(caseId) ? caseId : null,
    });
  }
  const total = Number(root.totalRow);
  return { total: Number.isSafeInteger(total) && total >= 0 ? total : rows.length, rows };
}

export function parseTtaSearch(payload: unknown, page: number): TtaSearchResult {
  const { total, rows } = parseRows(payload);
  return {
    total,
    page,
    lastPage: Math.max(1, Math.min(MAX_PAGE, Math.ceil(total / PAGE_SIZE))),
    hits: rows.map(({ caseId: _caseId, ...hit }) => hit),
  };
}

export async function searchTtaDecisions(
  args: { query: string; page?: number },
  options: DecisionPdfOptions = {},
): Promise<TtaSearchResult> {
  const query = cleanQuery(args.query);
  if (query.length < 2) {
    throw new ChileLegalSourceError(SOURCE, "not_found", "Give at least one word to search the Tribunales Tributarios y Aduaneros' decisions.");
  }
  const page = Math.min(Math.max(Math.trunc(args.page ?? 1), 1), MAX_PAGE);
  const first = (page - 1) * PAGE_SIZE + 1;
  const payload = await fetchSourceJson(SOURCE, searchUrl(query, first, first + PAGE_SIZE - 1), options);
  return parseTtaSearch(payload, page);
}

/** The case filed under a RIT; the search finds a RIT as its own phrase. */
async function findTtaCase(rit: string, options: DecisionPdfOptions): Promise<TtaCase | null> {
  const payload = await fetchSourceJson(SOURCE, searchUrl(rit, 1, PAGE_SIZE), options);
  return parseRows(payload).rows.find((row) => row.rit === rit) ?? null;
}

// Descriptions in a case file are free text, and notices, appeals and
// certificates name the judgment too ("Apelación contra sentencia definitiva",
// "Sentencia definitiva - notificación"). So a document is taken for the
// judgment only when its description opens as one and says nothing else is
// attached to it: a judgment left out is better than another document quoted
// as one. These read folded text.
const JUDGMENT =
  /^(?:\d+[^a-z]+)?(?:resolucion[^a-z]+)?(?:(?:copia(?: autorizada)?|texto)(?: de)?(?: la)? |(?:se )?dicta )?(?:sentencia|fallo)\b(?! interlocutoria)/;
const FINAL_JUDGMENT = /^[^.;:]*?\bsentencia definitiva\b/;
const ANOTHER_DOCUMENT = /\b(?:notificacion|notificada|apelacion|apelada|ejecutoriada|ejecutoria|certificado|certificacion|casacion|recurso|reposicion|reemplazo)\b/;
/** "Sentencia de 2° instancia", "Sentencia definitiva, Corte de Apelaciones": another court's, unless it is only cited. */
const HIGHER_COURT =
  /\b(?:segunda|2(?:da|a|[ªº°])?\.?) instancia\b|\bc\. ?a\. (?:de )?|^(?:(?!\b(?:doctrina|criterio|jurisprudencia|segun|conforme)\b).)*\bcorte\b/s;
/** A judgment described by what it decides: "SE RESUELVE: NO HA LUGAR al reclamo." */
const RULING =
  /^(?:vistos|(?:se )?resuelve|resuelvo)?[^a-z]*(?:se )?(?:(?:no )?ha lugar|acoge|rechaza)\b(?=.{0,60}\b(?:reclam|denuncia|accion|demanda))(?!.{0,80}\b(?:apelaci|recurso|reposicion|tramit|admisib))/s;

/**
 * The repository id of the case's decision. A case file lists the decision
 * first, then notices, appeals and certificates; the one described as the
 * final judgment wins when the order differs. A first document without a
 * description is read as the decision, and a file where nothing opens as one
 * gives null, so a notice or an appeal is never presented as the judgment.
 */
export function pickTtaDecisionDocument(payload: unknown): string | null {
  const data = asRecord(payload)?.data;
  if (!Array.isArray(data)) return null;
  const documents = data
    .map(asRecord)
    .filter((record): record is Record<string, unknown> => record !== null)
    .map((record) => ({
      id: asText(record.REPOSITORIOID),
      description: foldText(asText(record.DESCRIPCION_DOCUMENTO) ?? "").replace(/_/g, " ").replace(/^[^a-z0-9]+/, ""),
    }))
    .filter((document): document is { id: string; description: string } =>
      document.id !== null && REPOSITORY_ID.test(document.id));
  const judgments = documents.filter(({ description }) =>
    JUDGMENT.test(description) && !ANOTHER_DOCUMENT.test(description) && !HIGHER_COURT.test(description));
  const judgment =
    judgments.find(({ description }) => FINAL_JUDGMENT.test(description)) ??
    judgments[0] ??
    documents.find(({ description }) => RULING.test(description)) ??
    documents.slice(0, 1).find(({ description }) => description === "");
  return judgment?.id ?? null;
}

export function ttaDownloadUrl(repositoryId: string): string {
  return `${TTA_API_BASE}/download/${encodeURIComponent(repositoryId)}`;
}

/** A decision with its text, by the case's RIT; null when the TTA has no such case. */
export async function fetchTtaDecision(
  ritValue: string,
  options: DecisionPdfOptions = {},
): Promise<TtaDecision | null> {
  const rit = ttaRit(ritValue);
  if (!rit) {
    throw new ChileLegalSourceError(SOURCE, "not_found", "Give the case's RIT, such as GR-08-00084-2013.");
  }
  const found = await findTtaCase(rit, options);
  if (!found?.caseId) return null;
  const params = new URLSearchParams({ offset: "0", limit: String(MAX_DOCUMENTS), idExpediente: found.caseId });
  const documents = await fetchSourceJson(SOURCE, `${TTA_API_BASE}/documentos?${params}`, options);
  // A failure is answered with HTTP 200 and an error body instead of a list.
  if (!Array.isArray(asRecord(documents)?.data)) {
    throw new ChileLegalSourceError(SOURCE, "unavailable", "The Tribunales Tributarios y Aduaneros could not list the case's documents right now.");
  }
  const repositoryId = pickTtaDecisionDocument(documents);
  if (!repositoryId) {
    throw new ChileLegalSourceError(
      SOURCE,
      "not_found",
      `The case RIT ${rit} is published, but none of its documents is described as the judgment. Say so; do not say that the case does not exist.`,
    );
  }
  const url = ttaDownloadUrl(repositoryId);
  const text = await readDecisionPdf(SOURCE, url, options);
  const { caseId: _caseId, ...hit } = found;
  return { ...hit, text, url };
}
