// Chilean sources as citable documents. The chat tools and the source panel
// both build a document here, so a quote verified against the text the model
// read is highlighted in exactly the same text when the panel reads the
// source again.
//
// Ids: `clnorma:<idNorma>` for a whole norm, `clnorma:<idNorma>:art:<key>`
// for one of its articles, `cltc:<rol>` for a Tribunal Constitucional
// decision, `cltta:<RIT>` for a Tribunal Tributario y Aduanero decision and
// `clamb:<id>` for a Tribunal Ambiental decision (the search's id: a rol
// repeats from one environmental court to the next). An article key is the
// folded article name with spaces written as underscores ("1545", "2_bis", "183_a").

import type { ExternalSource, SourceDocumentMetadata } from "../sourceDocuments";
import { chileThousands, leychileUrl, getChileanNormSummary, type ChileNormSummary } from "./bcn";
import type { ChileLegalFetch } from "./http";
import {
  articleKey,
  fetchChileanNormText,
  findArticle,
  normPlainText,
  type ChileNormPart,
  type ChileNormText,
} from "./leychile";
import { TC_SEARCH_PAGE, fetchTcDecision, tcRolNumber, tcRolYear, type TcDecision } from "./tc";
import { fetchTtaDecision, ttaRit, type TtaDecision } from "./tta";
import { environmentalDecisionId, fetchEnvironmentalDecision, type EnvironmentalDecision } from "./ambiental";
import type { DecisionPdfOptions } from "./decisionPdf";

export const CHILE_NORM_ID_PREFIX = "clnorma:";
export const CHILE_TC_ID_PREFIX = "cltc:";
export const CHILE_TTA_ID_PREFIX = "cltta:";
export const CHILE_ENVIRONMENTAL_ID_PREFIX = "clamb:";

const ID_PREFIXES = [CHILE_NORM_ID_PREFIX, CHILE_TC_ID_PREFIX, CHILE_TTA_ID_PREFIX, CHILE_ENVIRONMENTAL_ID_PREFIX];

export type ChileSourceId =
  | { kind: "norm"; idNorma: number; article: string | null }
  | { kind: "tc"; rol: string }
  | { kind: "tta"; rit: string }
  | { kind: "environmental"; id: string };

const ARTICLE_KEY = /^[a-z0-9]+(?: [a-z0-9]+){0,3}$/;

/** The article key used in ids, or null when the article name cannot be one. */
export function chileArticleIdKey(article: string): string | null {
  const key = articleKey(article);
  return key.length <= 40 && ARTICLE_KEY.test(key) ? key : null;
}

export function chileNormDocumentId(idNorma: number, article?: string | null): string {
  const key = article ? chileArticleIdKey(article) : null;
  return key
    ? `${CHILE_NORM_ID_PREFIX}${idNorma}:art:${key.replace(/ /g, "_")}`
    : `${CHILE_NORM_ID_PREFIX}${idNorma}`;
}

export function chileTcDocumentId(rol: string): string {
  return `${CHILE_TC_ID_PREFIX}${rol}`;
}

export function chileTtaDocumentId(rit: string): string {
  return `${CHILE_TTA_ID_PREFIX}${rit}`;
}

export function chileEnvironmentalDocumentId(id: string): string {
  return `${CHILE_ENVIRONMENTAL_ID_PREFIX}${id}`;
}

export function isChileSourceDocumentId(documentId: string): boolean {
  return ID_PREFIXES.some((prefix) => documentId.startsWith(prefix));
}

/** The source an id names, or null when it is not a well-formed Chilean source id. */
export function parseChileSourceId(documentId: string): ChileSourceId | null {
  const norm = documentId.match(/^clnorma:([1-9]\d{0,8})(?::art:([a-z0-9_]{1,40}))?$/);
  if (norm) {
    const article = norm[2] ? norm[2].replace(/_/g, " ") : null;
    if (article !== null && !ARTICLE_KEY.test(article)) return null;
    return { kind: "norm", idNorma: Number(norm[1]), article };
  }
  const tc = documentId.match(/^cltc:([1-9]\d{0,5})$/);
  if (tc) return { kind: "tc", rol: tc[1] };
  if (documentId.startsWith(CHILE_TTA_ID_PREFIX)) {
    const value = documentId.slice(CHILE_TTA_ID_PREFIX.length);
    // Only the canonical spelling: one decision, one id.
    return ttaRit(value) === value ? { kind: "tta", rit: value } : null;
  }
  if (documentId.startsWith(CHILE_ENVIRONMENTAL_ID_PREFIX)) {
    const value = documentId.slice(CHILE_ENVIRONMENTAL_ID_PREFIX.length);
    return environmentalDecisionId(value) === value ? { kind: "environmental", id: value } : null;
  }
  return null;
}

function normName(norm: ChileNormText, summary: ChileNormSummary | null): string {
  return summary?.label ?? norm.commonNames[0] ?? summary?.title ?? norm.title ?? `Norma ${norm.idNorma}`;
}

/** Whether the parts found for one article number belong to different laws inside the norm. */
export function isAmbiguousArticle(parts: ChileNormPart[]): boolean {
  return new Set(parts.map((part) => part.within ?? null)).size > 1;
}

/**
 * The article's text. DFL 1 of 2000 carries the Código Civil in its artículo 2
 * and other laws after it, each with its own artículo 1: when the number is
 * repeated that way, each one says where it sits, in the person's language
 * because the source panel shows this text.
 */
function articleText(parts: ChileNormPart[]): string {
  if (!isAmbiguousArticle(parts)) return parts.map((part) => part.text).join("\n\n");
  return parts
    .map((part) => `[${part.within ? `Dentro del artículo ${part.within} de esta norma` : "Artículo propio de esta norma"}]\n${part.text}`)
    .join("\n\n");
}

/** "183 a" → "183-A", as the law writes it; any other key as it is. */
export function chileArticleLabel(key: string): string {
  return key.replace(/^(\d+) ([a-z]{1,2})\b/, (_match, number: string, letter: string) => `${number}-${letter.toUpperCase()}`);
}

/**
 * A norm, or one of its articles, as a citable source. `article` is the
 * caller's article reference; null for the whole norm. Null when the norm
 * has no such article.
 */
export function chileNormSource(
  norm: ChileNormText,
  summary: ChileNormSummary | null,
  article: string | null,
): ExternalSource | null {
  const parts = article ? findArticle(norm, article) : null;
  if (parts && parts.length === 0) return null;
  const key = article ? chileArticleIdKey(article) : null;
  if (article && !key) return null;
  const name = normName(norm, summary);
  const documentId = chileNormDocumentId(norm.idNorma, key);
  const title = key ? `${name}, artículo ${chileArticleLabel(key)}` : name;
  const text = parts ? articleText(parts) : normPlainText(norm);
  const metadata: SourceDocumentMetadata[] = [];
  if (summary?.type) {
    metadata.push({ label: "Type", value: summary.number ? `${summary.type} N° ${summary.number}` : summary.type });
  }
  if (summary?.publishDate) metadata.push({ label: "Published", value: summary.publishDate, format: "date" });
  if (norm.versionDate) metadata.push({ label: "Text in force from", value: norm.versionDate, format: "date" });
  if (norm.repealed || (parts && parts.every((part) => part.repealed))) {
    metadata.push({ label: "Status", value: "Derogado" });
  }
  metadata.push({ label: "Source", value: "Ley Chile (BCN)" });
  return {
    text,
    document: {
      document_id: documentId,
      title,
      type: "legislation",
      metadata,
      actions: [{ type: "link", url: leychileUrl(norm.idNorma) }],
      subdocuments: [{ document_id: `${documentId}:text`, title, type: "html" }],
    },
  };
}

/** A Tribunal Constitucional decision as a citable source. */
export function chileTcSource(decision: TcDecision): ExternalSource {
  const documentId = chileTcDocumentId(decision.rol);
  // Cited as "Rol N° 14.217-2023": the year only when the decision's heading gives it.
  const year = tcRolYear(decision.text, decision.rol);
  const title = `Tribunal Constitucional, Rol N° ${chileThousands(decision.rol)}${year ? `-${year}` : ""}`;
  const metadata: SourceDocumentMetadata[] = [];
  if (decision.date) metadata.push({ label: "Date", value: decision.date, format: "date" });
  if (decision.proceeding) metadata.push({ label: "Proceeding", value: decision.proceeding });
  if (decision.chamber) metadata.push({ label: "Chamber", value: decision.chamber });
  metadata.push({ label: "Source", value: "Tribunal Constitucional" });
  return {
    text: decision.text,
    document: {
      document_id: documentId,
      title,
      type: "case",
      metadata,
      actions: [{ type: "link", url: TC_SEARCH_PAGE }],
      subdocuments: [{ document_id: `${documentId}:text`, title, type: "html" }],
    },
  };
}

/** A Tribunal Tributario y Aduanero decision as a citable source. */
export function chileTtaSource(decision: TtaDecision): ExternalSource {
  const documentId = chileTtaDocumentId(decision.rit);
  const title = `Tribunal Tributario y Aduanero, RIT ${decision.rit}`;
  const metadata: SourceDocumentMetadata[] = [];
  if (decision.court) metadata.push({ label: "Court", value: decision.court });
  if (decision.date) metadata.push({ label: "Date", value: decision.date, format: "date" });
  if (decision.agency) metadata.push({ label: "Agency", value: decision.agency });
  if (decision.procedure) metadata.push({ label: "Proceeding", value: decision.procedure });
  metadata.push({ label: "Source", value: "Tribunales Tributarios y Aduaneros" });
  return {
    text: decision.text,
    document: {
      document_id: documentId,
      title,
      type: "case",
      metadata,
      actions: [{ type: "link", url: decision.url }],
      subdocuments: [{ document_id: `${documentId}:text`, title, type: "html" }],
    },
  };
}

/** A Tribunal Ambiental decision as a citable source. */
export function chileEnvironmentalSource(decision: EnvironmentalDecision): ExternalSource {
  const documentId = chileEnvironmentalDocumentId(decision.id);
  const title = `${decision.courtName}, Rol N° ${decision.rol}`;
  const metadata: SourceDocumentMetadata[] = [];
  if (decision.date) metadata.push({ label: "Date", value: decision.date, format: "date" });
  if (decision.project) metadata.push({ label: "Project", value: decision.project });
  metadata.push({ label: "Source", value: "Tribunales Ambientales" });
  return {
    text: decision.text,
    document: {
      document_id: documentId,
      title,
      type: "case",
      metadata,
      actions: [{ type: "link", url: decision.url }],
      subdocuments: [{ document_id: `${documentId}:text`, title, type: "html" }],
    },
  };
}

/** BCN's record of the norm, when it answers; the text alone is still a source. */
async function normSummaryOrNull(
  idNorma: number,
  options: { fetcher?: ChileLegalFetch; signal?: AbortSignal },
): Promise<ChileNormSummary | null> {
  try {
    return await getChileanNormSummary(idNorma, options);
  } catch (error) {
    if (options.signal?.aborted) throw error;
    return null;
  }
}

/** Reads a norm with its BCN record, for a source document. */
export async function fetchChileanNorm(
  idNorma: number,
  options: { fetcher?: ChileLegalFetch; signal?: AbortSignal } = {},
): Promise<{ norm: ChileNormText; summary: ChileNormSummary | null }> {
  const [norm, summary] = await Promise.all([
    fetchChileanNormText(idNorma, options),
    normSummaryOrNull(idNorma, options),
  ]);
  return { norm, summary };
}

/**
 * Reads the source an id names again, as the panel needs it. Null when the
 * source no longer has it (an article that was renumbered, a rol the TC does
 * not serve, a case whose decision the court no longer lists). Source failures are thrown as ChileLegalSourceError.
 */
export async function fetchChileSource(
  id: ChileSourceId,
  options: DecisionPdfOptions = {},
): Promise<ExternalSource | null> {
  if (id.kind === "tta") {
    const decision = await fetchTtaDecision(id.rit, options);
    return decision ? chileTtaSource(decision) : null;
  }
  if (id.kind === "environmental") {
    const decision = await fetchEnvironmentalDecision(id.id, options);
    return decision ? chileEnvironmentalSource(decision) : null;
  }
  if (id.kind === "tc") {
    const rol = tcRolNumber(id.rol);
    const decision = rol ? await fetchTcDecision(rol, options) : null;
    return decision ? chileTcSource(decision) : null;
  }
  const { norm, summary } = await fetchChileanNorm(id.idNorma, options);
  return chileNormSource(norm, summary, id.article);
}
