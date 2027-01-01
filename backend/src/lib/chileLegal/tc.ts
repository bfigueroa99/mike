// Decisions of the Tribunal Constitucional de Chile, from the public backend
// of its official search page (https://buscador.tcchile.cl). That backend's
// robots.txt allows every agent, and both calls used here are the anonymous
// GET requests the search page itself makes: no key, no session.
//
// A search returns each matching decision with its full text, so results are
// cut down to the rol, the kind of proceeding and the matching paragraphs
// before the model sees them; the text is read again by rol when needed.

import {
  ChileLegalSourceError,
  asRecord,
  asText,
  fetchSourceJson,
  type ChileLegalFetch,
} from "./http";

export const TC_API_BASE = "https://buscador-backend.tcchile.cl/api";
const TC_SEARCH_URL = `${TC_API_BASE}/extended/sentencias`;
const TC_DECISION_URL = `${TC_API_BASE}/extended/sentenciaByID`;
const TC_RECORD_URL = `${TC_API_BASE}/buscadorexterno/ficha`;

/** The public search page, where a person can open the decision. */
export const TC_SEARCH_PAGE = "https://buscador.tcchile.cl/";

const MAX_QUERY_CHARS = 200;
const MAX_PAGE = 50;
const MAX_SNIPPETS = 3;
const MAX_SNIPPET_CHARS = 700;

export type TcDecisionHit = {
  /** The case number without its year, as the TC files it: "14217". */
  rol: string;
  /** "Inaplicabilidad de Precepto Legal (Art. 93 N° 6 - STC)". */
  proceeding: string | null;
  snippets: string[];
  textChars: number;
};

export type TcSearchResult = {
  total: number;
  page: number;
  lastPage: number;
  /** The search the TC ran instead, when it corrected the spelling. */
  correctedQuery: string | null;
  hits: TcDecisionHit[];
};

export type TcDecision = {
  rol: string;
  text: string;
  pageCount: number | null;
  fileName: string | null;
  /** From the decision's record: "2024-07-31". */
  date: string | null;
  proceeding: string | null;
  chamber: string | null;
  /** Whether the TC said if the decision is reserved; false when its record did not answer. */
  reserveChecked: boolean;
};

/**
 * "Rol 14.217-2023", "Rol N° 14.217-23 INA", "14217" → "14217"; null when it
 * is not a rol. The whole text has to be one: reading only its end would turn
 * a longer number, or the year of "14217 de 2023", into another decision's rol.
 */
export function tcRolNumber(value: string | number): string | null {
  const match = String(value)
    .replace(/\./g, "")
    .match(/^\D*(\d{1,6})(?:\s*(?:[-–—/]|de)\s*(?:19|20)?\d{2})?(?:[\s,\-–—]*[A-Z]{2,5})?\s*$/iu);
  return match ? String(Number(match[1])) : null;
}

// The heading of a decision is its first lines, before "VISTOS": past it, a
// rol is most often the case the decision is about, in another court.
const HEADING_CHARS = 1_500;
// A month, written out or in short ("julio", "jul"), as a date writes it.
const MONTH =
  "(?:ene(?:ro)?|feb(?:rero)?|mar(?:zo)?|abr(?:il)?|may(?:o)?|jun(?:io)?|jul(?:io)?|ago(?:sto)?|sep(?:t|tiembre)?|set(?:iembre)?|oct(?:ubre)?|nov(?:iembre)?|dic(?:iembre)?)(?!\\p{L})";
// The year is joined to the number by a dash, as the TC writes it ("14.217-2023",
// "14.217-23 INA"): a dash with spaces or a line break around it is followed
// by something else, such as the judgment's date or a page number. What may
// close the year is named, not guessed: a space, a bracket, the proceeding
// ("-INA", "/INA"), a full stop or a comma that ends the line or comes before
// words ("14.217-2023, sentencia"), or a comma, a semicolon or a full stop
// before the judgment's date, on the same line or the next, written out or in
// figures ("14.217-2023, 24 de julio de 2024", "14.217-2023; 1° de julio",
// "14.217-2023,\n1° de julio", "14.217-2023. 24 de julio", "14.217-2023,
// 24.07.2024"). A figure after it ("14.217-20.720",
// "23/07/2024", "20:30") means the dash joins something else, and so does a
// month after another dash ("14.217-24-jul-2024").
const HEADING_ROL = new RegExp(
  String.raw`\bRol\s*(?:N[°ºo]\.?\s*)?(\d{1,3}(?:\.\d{3})+|\d{1,6})[-–—](\d{4}|\d{2})(?=$|\s|[)\]]|[.,;:](?:\s*$|\s+[^\d\s])|[.,;]\s+(?:\d{1,2}[°ºo]?[^\S\n]+(?:de[^\S\n]+)?${MONTH}|\d{1,2}([./-])\d{1,2}\3(?:\d{4}|\d{2})(?!\d))|[-–—/](?!${MONTH})\p{L})`,
  "giu",
);
// Two figures may also be the day of a date or an hour, and a space does not
// close them: "14.217-24 de julio de 2024", "14.217-24 del mes de julio",
// "14.217-20 horas", a year after a spaced dash ("14.217-24 - 2024"), or the
// rest of another rol, "14.217-20 720" or "14.217-20 y 720" (but not another
// whole rol: "14.217-23 y 14.218-23", while "14.217-24 y 25-jul-2024" is a
// date), a month after a spaced dash or slash ("14.217-24 - julio 2024",
// "14.217-24 /julio/2024") or a date in brackets that starts with its
// month ("14.217-24 (julio de 2024)"; a figure in brackets is a note or
// another rol, "14.217-23 (1)"). Nor does a comma before a date
// ("14.217-24, julio 2024", "14.217-24, 24 de julio"), on this line or the
// next ("14.217-24,\n1° de julio"). On the next line, only the rest of a rol ("14.217-20\n720"), or a date or an hour
// that the line break cut ("14.217-24\nde julio", "14.217-20\nhoras"), does: a
// date or a page number below the heading starts a line of its own
// ("14.217-23\n24 de julio de 2024"). Four figures are a year already.
const NOT_TWO_DIGIT_YEAR = new RegExp(
  String.raw`^(?:[^\S\n]+(?:\d|(?:del?\s+)?(?:mes\s+de\s+)?${MONTH}|(?:horas?|hrs?|hs|h)(?!\p{L})|[-–—/]\s*(?:\d|${MONTH})|[(\[]\s*(?:del?\s+)?${MONTH}|(?:y|e|a|al)\s+\d+(?![\d.]*[-–—]\d))|[^\S\n]*[.,;:][^\S\n]*(?:\d|(?:del?\s+)?${MONTH}|\n\s*\d)|[^\S\n]*(?:[.,;:][^\S\n]*)?\n\s*(?:\d{3}(?!\d)|de\s+${MONTH}|(?:horas?|hrs?|hs)(?!\p{L})))`,
  "iu",
);
// A month in lower case on the next line goes on from the day the line break
// cut ("14.217-24\njulio de 2024", "14.217-24,\njulio"); one with a capital
// starts a line of its own, as a date below the heading does ("14.217-23\nMayo
// de 2024", "14.217-23.\nJulio de 2024"). Matched
// without ignoring case, since the case is what tells them apart. A lower-case
// month still leaves the year when the date's own year is the next one
// ("14.217-23\nmayo de 2024"): a rol is filed before its judgment, and
// "-24\njulio de 2024" stays a cut date. Only the next year: further apart,
// the figures are as likely to be the day, and a year is never guessed.
const CUT_MONTH = new RegExp(
  String.raw`^[^\S\n]*(?:[.,;:][^\S\n]*)?\n\s*${MONTH}(?:\.?[^\S\n]+(?:de[^\S\n]+)?(\d{4})(?!\d))?`,
  "u",
);
// The Tribunal Constitucional was created in 1971.
const FIRST_TC_YEAR = 1971;

/**
 * The year of a decision's rol as its own heading writes it ("Rol
 * 14.217-2023" → "2023"), or null when the heading does not give it. The
 * TC files a decision by number alone, and the only date it sends is the
 * judgment's, often a year after the rol's: that year is never guessed.
 */
export function tcRolYear(text: string, rol: string): string | null {
  const start = text.slice(0, HEADING_CHARS);
  const vistos = start.search(/\bVISTOS\b/iu);
  const headingEnd = vistos >= 0 ? vistos : start.length;
  const current = new Date().getUTCFullYear();
  const years = new Set<string>();
  // Read in the whole text, so that what closes a year is what follows it and
  // not the end of the heading: cut there, "14.217-20|23" would read as 2020.
  for (const match of text.matchAll(HEADING_ROL)) {
    if (match.index >= headingEnd) break;
    const end = match.index + match[0].length;
    if (end > headingEnd) continue;
    if (match[2].length === 2) {
      const after = text.slice(end, end + 40);
      if (NOT_TWO_DIGIT_YEAR.test(after)) continue;
      const cut = CUT_MONTH.exec(after);
      if (cut) {
        const gap = cut[1] ? Number(cut[1]) - (2000 + Number(match[2])) : 0;
        if (gap !== 1) continue;
      }
    }
    if (String(Number(match[1].replace(/\./g, ""))) !== rol) continue;
    // A two-digit year is this century's, unless that is still to come.
    const year = match[2].length === 4 ? Number(match[2]) : 2000 + Number(match[2]);
    years.add(year >= FIRST_TC_YEAR && year <= current ? String(year) : "");
  }
  // The same number with two years, or a year that cannot be, gives none.
  if (years.size === 1) {
    const [year] = years;
    if (year) return year;
  }
  return null;
}

/** The folio stamped on every page, in figures: "0000422". */
const FOLIO = /^\s*0\d{6}\s*$/;
/** The same folio in words, on the next line: "CUATROCIENTOS VEINTIDOS". */
const FOLIO_WORDS =
  /^\s*(?:(?:UN[OA]?|D[OÓ]S|TR[EÉ]S|CUATRO|CINCO|S[EÉ]IS|SIETE|OCHO|NUEVE|DIEZ|ONCE|DOCE|TRECE|CATORCE|QUINCE|DIECI\p{Lu}+|VEINTE|VEINTI\p{Lu}+|TREINTA|CUARENTA|CINCUENTA|SESENTA|SETENTA|OCHENTA|NOVENTA|Y|CIEN|CIENTO|\p{Lu}+CIENT[OA]S|QUINIENT[OA]S|MIL)(?:\s+|$))+$/u;

/**
 * The decision without what each page adds: its number at the foot of one and
 * the folio at the head of the next. It is not part of the decision, and where
 * a sentence runs on to the next page it would split it: a passage quoted
 * across the break could never be found in the text.
 */
function withoutFolios(text: string): string {
  const lines = text.split("\n");
  const kept: string[] = [];
  const dropBlankEnd = () => {
    while (kept.length > 0 && kept[kept.length - 1].trim() === "") kept.pop();
  };
  let pages = 0;
  for (let i = 0; i < lines.length; i += 1) {
    if (!FOLIO.test(lines[i])) {
      kept.push(lines[i]);
      continue;
    }
    dropBlankEnd();
    // Only the number that page has: any other figure is the decision's.
    if (pages > 0 && kept[kept.length - 1]?.trim() === String(pages)) {
      kept.pop();
      dropBlankEnd();
    }
    pages += 1;
    if (FOLIO_WORDS.test(lines[i + 1] ?? "")) i += 1;
    while (i + 1 < lines.length && lines[i + 1].trim() === "") i += 1;
    // A sentence that goes on from the page before starts in lower case.
    if (kept.length > 0 && !/^\s*\p{Ll}/u.test(lines[i + 1] ?? "")) kept.push("");
  }
  return kept.join("\n").trim();
}

function cleanQuery(query: string): string {
  return query.replace(/[\u0000-\u001f]/g, " ").replace(/\s+/g, " ").trim().slice(0, MAX_QUERY_CHARS);
}

function searchFilter(query: string): string {
  return JSON.stringify({
    folio: "",
    fecha_sentencia: null,
    search: query,
    tipo_resolucion: null,
    resultado: null,
    competencia: null,
    articulo_constitucion: null,
    ministro: null,
    cuerpo_legal: null,
    palabra_clave: null,
  });
}

function snippetsOf(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => asText(asRecord(item)?.full))
    .filter((text): text is string => text !== null)
    .slice(0, MAX_SNIPPETS)
    .map((text) => {
      const flat = text.replace(/\s*\n\s*/g, " ");
      return flat.length > MAX_SNIPPET_CHARS ? `${flat.slice(0, MAX_SNIPPET_CHARS)}…` : flat;
    });
}

/** A reserved decision is not public, though the backend may still send its text. */
function isReserved(record: Record<string, unknown> | null | undefined): boolean {
  return record?.es_reservada === true || asText(record?.es_reservada) === "1";
}

function positiveInt(value: unknown, fallback: number): number {
  const number = Number(value);
  return Number.isSafeInteger(number) && number >= 0 ? number : fallback;
}

export function parseTcSearch(payload: unknown, page: number): TcSearchResult {
  const root = asRecord(payload);
  const data = asRecord(root?.data);
  const results = data?.results;
  if (!data || !Array.isArray(results)) {
    throw new ChileLegalSourceError("Tribunal Constitucional", "bad_response", "The Tribunal Constitucional sent search results in an unexpected shape.");
  }
  const meta = asRecord(root?.meta);
  const hits: TcDecisionHit[] = [];
  for (const item of results) {
    const record = asRecord(item);
    const rol = record ? tcRolNumber(asText(record.rol) ?? "") : null;
    if (!record || !rol || isReserved(record)) continue;
    hits.push({
      rol,
      proceeding: asText(record.competencia),
      snippets: snippetsOf(record.highlightParagraphs),
      textChars: typeof record.content === "string" ? record.content.length : 0,
    });
  }
  return {
    total: positiveInt(meta?.total ?? data.count, hits.length),
    page,
    lastPage: Math.min(MAX_PAGE, Math.max(1, positiveInt(meta?.last_page, page))),
    correctedQuery: asText(data.corrected_query),
    hits,
  };
}

export async function searchTcDecisions(
  args: { query: string; page?: number },
  options: { fetcher?: ChileLegalFetch; signal?: AbortSignal } = {},
): Promise<TcSearchResult> {
  const query = cleanQuery(args.query);
  if (query.length < 2) {
    throw new ChileLegalSourceError("Tribunal Constitucional", "not_found", "Give at least one word to search the Tribunal Constitucional's decisions.");
  }
  const page = Math.min(Math.max(Math.trunc(args.page ?? 1), 1), MAX_PAGE);
  const url = `${TC_SEARCH_URL}?${new URLSearchParams({ page: String(page), filter: searchFilter(query) })}`;
  return parseTcSearch(await fetchSourceJson("Tribunal Constitucional", url, options), page);
}

function dateOnly(value: string | null): string | null {
  const match = value?.match(/^(\d{4}-\d{2}-\d{2})/);
  return match ? match[1] : null;
}

/** The decision's record: its date, its chamber and whether it is reserved, null if it does not say. Best effort; null on any failure. */
async function fetchTcRecord(
  rol: string,
  options: { fetcher?: ChileLegalFetch; signal?: AbortSignal },
): Promise<{ date: string | null; proceeding: string | null; chamber: string | null; reserved: boolean | null } | null> {
  try {
    const payload = await fetchSourceJson("Tribunal Constitucional", `${TC_RECORD_URL}/${encodeURIComponent(rol)}`, options);
    const data = asRecord(asRecord(payload)?.data);
    if (!data) return null;
    let chamber: string | null = null;
    const details = Array.isArray(data.detalle) ? data.detalle : [];
    for (const detail of details) {
      const entry = asRecord(detail);
      const parameter = asRecord(entry?.parametro);
      if (asText(parameter?.nombre) === "Sala") chamber = asText(entry?.valor);
    }
    return { date: dateOnly(asText(data.fecha_sentencia)), proceeding: asText(data.nombre), chamber, reserved: "es_reservada" in data ? isReserved(data) : null };
  } catch (error) {
    if (options.signal?.aborted) throw error;
    return null;
  }
}

/**
 * A decision's full text by its rol. The backend only answers this call when
 * it is given a search term, so a word every decision contains is sent when
 * the caller has none. Null when the TC has no such decision or marks it as
 * reserved, in the decision or in its record. When the record does not answer
 * the text is still given, and `reserveChecked` says the mark was not seen.
 */
export async function fetchTcDecision(
  rolValue: string | number,
  options: { fetcher?: ChileLegalFetch; signal?: AbortSignal } = {},
): Promise<TcDecision | null> {
  const rol = tcRolNumber(rolValue);
  if (!rol) {
    throw new ChileLegalSourceError("Tribunal Constitucional", "not_found", "Give the decision's rol, such as 14217 or 14.217-23 INA.");
  }
  const filter = JSON.stringify({ id: Number(rol), search: "sentencia" });
  const url = `${TC_DECISION_URL}?${new URLSearchParams({ filter })}`;
  const [payload, record] = await Promise.all([
    fetchSourceJson("Tribunal Constitucional", url, options),
    fetchTcRecord(rol, options),
  ]);
  const results = asRecord(asRecord(payload)?.data)?.results;
  if (!Array.isArray(results)) {
    throw new ChileLegalSourceError("Tribunal Constitucional", "bad_response", "The Tribunal Constitucional sent a decision in an unexpected shape.");
  }
  const match = results
    .map(asRecord)
    .find((item) => item && tcRolNumber(asText(item.rol) ?? asText(item.title) ?? "") === rol);
  const text = typeof match?.content === "string" ? withoutFolios(match.content.trim()) : "";
  if (!match || !text || isReserved(match) || record?.reserved) return null;
  const pages = Number(match.page_count);
  return {
    rol,
    text,
    pageCount: Number.isSafeInteger(pages) && pages > 0 ? pages : null,
    fileName: asText(match.original_file_name),
    date: record?.date ?? null,
    proceeding: asText(match.competencia) ?? record?.proceeding ?? null,
    chamber: record?.chamber ?? null,
    reserveChecked: typeof record?.reserved === "boolean" || "es_reservada" in match,
  };
}
