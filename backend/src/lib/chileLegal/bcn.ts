// Chilean legislation search through the open data of the Biblioteca del
// Congreso Nacional (https://datos.bcn.cl), a public SPARQL endpoint meant for
// programmatic use. It holds every norm Ley Chile publishes, with its title,
// number, dates and Ley Chile id (idNorma), but not its text: that comes from
// Ley Chile itself (leychile.ts).
//
// Nothing the model sends is pasted into a query. Search words are reduced to
// letters and digits and quoted, a number to its digits, and a norm type is
// chosen from a fixed table, so a query cannot leave the place it was put in.

import {
  ChileLegalSourceError,
  asRecord,
  asText,
  fetchSourceJson,
  foldText,
  type ChileLegalFetch,
} from "./http";

export const BCN_SPARQL_ENDPOINT = "https://datos.bcn.cl/sparql";

/** The Ley Chile page a person opens to read a norm. */
export function leychileUrl(idNorma: number): string {
  return `https://www.bcn.cl/leychile/navegar?idNorma=${idNorma}`;
}

/**
 * The kinds of norm the search can be narrowed to, each the path segment BCN
 * uses in the norm's URI (http://datos.bcn.cl/recurso/cl/<segment>/…).
 */
export const CHILE_NORM_TYPES = {
  ley: { segment: "ley", label: "Ley" },
  decreto_ley: { segment: "dl", label: "Decreto Ley" },
  dfl: { segment: "dfl", label: "Decreto con Fuerza de Ley" },
  decreto: { segment: "dto", label: "Decreto" },
  codigo: { segment: "cod", label: "Código" },
  resolucion: { segment: "res", label: "Resolución" },
  circular: { segment: "cir", label: "Circular" },
} as const;

export type ChileNormType = keyof typeof CHILE_NORM_TYPES;

/**
 * The codes and the Constitution, by their Ley Chile id: the current
 * consolidated text a lawyer means by "el Código Civil", which a title search
 * ranks below the many laws that amend it. Each id was checked against BCN's
 * data, where the title of the norm is the one in the comment.
 */
export const WELL_KNOWN_CHILEAN_NORMS: ReadonlyArray<{
  idNorma: number;
  name: string;
  aliases: readonly string[];
}> = [
  // FIJA EL TEXTO REFUNDIDO … DE LA CONSTITUCION POLITICA DE LA REPUBLICA DE CHILE
  { idNorma: 242302, name: "Constitución Política de la República", aliases: ["constitucion", "constitucion politica", "cpr"] },
  // FIJA TEXTO REFUNDIDO, COORDINADO Y SISTEMATIZADO DEL CODIGO CIVIL …
  { idNorma: 172986, name: "Código Civil", aliases: ["codigo civil", "cc"] },
  // CODIGO DE COMERCIO
  { idNorma: 1974, name: "Código de Comercio", aliases: ["codigo de comercio"] },
  // FIJA EL TEXTO REFUNDIDO … DEL CODIGO DEL TRABAJO
  { idNorma: 207436, name: "Código del Trabajo", aliases: ["codigo del trabajo", "codigo laboral"] },
  // CODIGO DE PROCEDIMIENTO CIVIL
  { idNorma: 22740, name: "Código de Procedimiento Civil", aliases: ["codigo de procedimiento civil", "cpc"] },
  // CODIGO PENAL
  { idNorma: 1984, name: "Código Penal", aliases: ["codigo penal", "cp"] },
  // ESTABLECE CODIGO PROCESAL PENAL
  { idNorma: 176595, name: "Código Procesal Penal", aliases: ["codigo procesal penal", "cpp"] },
  // CODIGO TRIBUTARIO
  { idNorma: 6374, name: "Código Tributario", aliases: ["codigo tributario"] },
  // APRUEBA EL CODIGO ORGANICO DE TRIBUNALES
  { idNorma: 25563, name: "Código Orgánico de Tribunales", aliases: ["codigo organico de tribunales", "cot"] },
];

export type ChileNormSummary = {
  idNorma: number;
  /** "Ley N° 19.496", "Decreto 430"; null when BCN gives none. */
  label: string | null;
  title: string;
  type: string | null;
  number: string | null;
  publishDate: string | null;
  url: string;
};

const MAX_TERMS = 8;
const MAX_LIMIT = 20;
// Words that carry no meaning in a title; Virtuoso's text index also rejects
// very short words, so they are dropped rather than sent.
const STOPWORDS = new Set([
  "de", "del", "la", "las", "el", "los", "y", "o", "en", "por", "para", "con",
  "sobre", "que", "un", "una", "al", "a", "ley", "articulo", "art", "n", "no",
]);

/**
 * The words of a search, each as `"word"` or `("palabra" OR "palabra")` when
 * folding accents changes it, joined with AND; null when nothing searchable
 * is left.
 */
export function bcnTextQuery(query: string): string | null {
  const words = query
    .normalize("NFC")
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter((word) => word.length >= 3 && !STOPWORDS.has(foldText(word)));
  const unique = [...new Set(words)].slice(0, MAX_TERMS);
  if (unique.length === 0) return null;
  return unique
    .map((word) => {
      const folded = foldText(word);
      return folded === word ? `"${word}"` : `("${word}" OR "${folded}")`;
    })
    .join(" AND ");
}

/** "19.496", "N° 19496", "430 de 1991" → "19496", "19496", "430"; null when there are no digits. */
export function normNumber(value: string | number): string | null {
  const digits = String(value).match(/\d{1,3}(?:[.,\s]\d{3})+(?!\d)|\d+/)?.[0].replace(/[^\d]/g, "");
  return digits && digits.length <= 9 ? String(Number(digits)) : null;
}

const MONTH = "(?:enero|febrero|marzo|abril|mayo|junio|julio|agosto|sep?tiembre|octubre|noviembre|diciembre)";
const DATE = String.raw`\d{1,2}°?(?:\s?[./-]\s?\d{1,2}\s?[./-]\s?| (?:de )?${MONTH},? (?:del? )?)`;

/** A date or a year right after the number: "40 del 30.10.2012", "40, 2012", "1 (D.O. 24.04.2006)", "40, año 2012". */
const YEAR_NEXT = new RegExp(
  String.raw`^\D*\d[\d.]*(?!\d)\s*[,(–-]*\s*(?:(?:del?|el|fecha|ano|d\. ?o\.|publicado)\s+)*(?:${DATE}((?:1[89]|20)?\d{2})(?!\d)|((?:1[89]|20)\d{2})(?=\s*(?:$|[).;:]|,(?!\d)|del\b|que\b|sobre\b)))`,
);

/** The year after some words, which must not name another norm, whose year it would be, nor say when this one was changed. */
const YEAR_LATER =
  /^\D*\d[\d.]*(?!\d)(?:(?!\b(?:que|ley|decreto|dfl|dl|ds|resolucion|codigo|articulo|art|circular|multa|vigente desde)\b|\bd\. ?[sfl]\.|\b(?:mod\.|modific|derog|abrog|reemplaz|sustitu|actualiz|rectific|reform|enmend|complement|prorrog|sin efecto)).){0,80}?(?:[/(-]|\bdel?(?: ano)?\b)\s*((?:1[89]|20)\d{2})(?!\d)/;

/**
 * The year written after a number: "430 de 1991", "1/2005", "1 del año 2005",
 * "430, de 28 de septiembre de 1991", "1, del Ministerio de Salud, de 2005".
 */
function normYear(value: string | number): string | null {
  const text = foldText(String(value));
  const next = text.match(YEAR_NEXT);
  const year = next?.[1] ?? next?.[2] ?? text.match(YEAR_LATER)?.[1];
  if (year?.length !== 2) return year ?? null;
  // "30.10.12": a norm is not from the future.
  return `${Number(year) > new Date().getUTCFullYear() % 100 ? "19" : "20"}${year}`;
}

/** The kind, the body that issued it ("Decreto Supremo MOP", "Resolución Exenta SII"), the number and what follows. */
const NAMED_NORM =
  /^(?:la |el )?(?:(ley|decreto ley|d\.? ?l\.?)|(decreto con fuerza de ley|d\.? ?f\.? ?l\.?|decreto(?: supremo| exento| ex\.)?|d\.? ?s\.?|(?:resolucion|res\.?)(?: exenta| ex\.?)?)(?: (?:[a-z]{2,8}|\([a-z]{2,8}\))(?= n))?)[ -](?:n(?:ro|o|um(?:ero)?)?[°º.]* ?)?(\d{1,3}(?:[., ]\d{3})+|\d{1,6})(?![\d.,]*\d)(.*)$/;

function namedType(name: string): ChileNormType {
  const letters = name.replace(/[^a-z]/g, "");
  if (letters === "ley") return "ley";
  if (letters === "dfl" || letters === "decretoconfuerzadeley") return "dfl";
  if (letters === "dl" || letters === "decretoley") return "decreto_ley";
  return letters.startsWith("res") ? "resolucion" : "decreto";
}

/**
 * The norm a text opens by naming ("Ley 19.496", "DFL N° 1 de 2005"): the
 * titles hold the numbers of the norms it amends, not its own. The numbers of
 * leyes and decretos ley do not repeat; the others start again every year and
 * in every ministry, so their year narrows the search when it is given.
 */
export function namedNorm(text: string): { number: string; type: ChileNormType; year: string | null } | null {
  const match = foldText(text).match(NAMED_NORM);
  if (!match) return null;
  const type = namedType(match[1] ?? match[2]);
  return { number: match[3], type, year: repeatsEveryYear(type) ? normYear(`${match[3]}${match[4]}`) : null };
}

function repeatsEveryYear(type: ChileNormType | undefined): boolean {
  return type !== "ley" && type !== "decreto_ley";
}

type NormSearch = { query?: string; number?: string | number; type?: ChileNormType };

/**
 * What a search asks for: the norm it names by number, in `number` or at the
 * start of the query, with its type and year; otherwise words of the title.
 */
function readSearch(args: NormSearch): { text: string | null; number: string | null; type?: ChileNormType; year: string | null } {
  const given = args.number === undefined ? null : normNumber(args.number);
  const inNumber = typeof args.number === "string" ? namedNorm(args.number) : null;
  const inQuery = args.query ? namedNorm(args.query) : null;
  const opening =
    inQuery &&
    (args.type ?? inQuery.type) === inQuery.type &&
    (args.number === undefined || normNumber(inQuery.number) === given)
      ? inQuery
      : null;
  const type = args.type ?? inNumber?.type ?? opening?.type;
  const year = args.number === undefined ? null : normYear(args.number);
  return {
    text: args.query && !opening ? bcnTextQuery(args.query) : null,
    number: given ?? (opening ? normNumber(opening.number) : null),
    type,
    year: repeatsEveryYear(type) ? (year ?? opening?.year ?? null) : null,
  };
}

const PREFIXES = `PREFIX n: <http://datos.bcn.cl/ontologies/bcn-norms#>
PREFIX dc: <http://purl.org/dc/elements/1.1/>
PREFIX skos: <http://www.w3.org/2004/02/skos/core#>`;

const NORM_URI_PREFIX = "http://datos.bcn.cl/recurso/cl/";

/** Every ministry has its own DFL 1 of a year: without a limit of its own, such a search lists as many as it can. */
function searchLimit(limit: number | undefined, year: string | null): number {
  return Math.min(Math.max(Math.trunc(limit ?? (year ? MAX_LIMIT : 10)), 1), MAX_LIMIT);
}

export function buildNormSearchQuery(
  args: NormSearch & {
    limit?: number;
    /** Leaves out the year a number was given with. */
    anyYear?: boolean;
  },
): string | null {
  const search = readSearch(args);
  const { text, number } = search;
  if (!text && !number) return null;
  const limit = searchLimit(args.limit, search.year);
  const type = search.type ? CHILE_NORM_TYPES[search.type] : null;
  const year = args.anyYear ? null : search.year;
  const filters = [
    text ? `?title bif:contains '${text}' OPTION (score ?sc) .` : "BIND(0 AS ?sc)",
    number ? `?s n:hasNumber ?num . FILTER(STR(?num) = "${number}")` : "",
    type ? `FILTER(STRSTARTS(STR(?s), "${NORM_URI_PREFIX}${type.segment}/"))` : "",
    // A norm is cited by the year it was signed and may be published in the next one.
    year ? `FILTER(SUBSTR(STR(?date), 1, 4) IN ("${year}", "${Number(year) + 1}"))` : "",
  ].filter(Boolean);
  return `${PREFIXES}
SELECT ?code (SAMPLE(?s) AS ?uri) (SAMPLE(?title) AS ?t) (SAMPLE(?label) AS ?l) (SAMPLE(?num) AS ?nu) (MAX(?date) AS ?d) (MAX(?sc) AS ?score) WHERE {
  ?s a n:RootNorm ; n:leychileCode ?code ; dc:title ?title .
  OPTIONAL { ?s n:publishDate ?date }
  OPTIONAL { ?s skos:prefLabel ?label }
  OPTIONAL { ?s n:hasNumber ?num }
  ${filters.join("\n  ")}
} GROUP BY ?code ORDER BY DESC(?score) ${year ? "?d" : "DESC(?d)"} LIMIT ${limit * 2}`;
}

function normTypeFromUri(uri: string | null): string | null {
  if (!uri?.startsWith(NORM_URI_PREFIX)) return null;
  const segment = uri.slice(NORM_URI_PREFIX.length).split("/")[0];
  const match = Object.values(CHILE_NORM_TYPES).find((type) => type.segment === segment);
  return match?.label ?? null;
}

type Binding = Record<string, { value?: unknown } | undefined>;

function bindingsOf(payload: unknown): Binding[] {
  const results = asRecord(asRecord(payload)?.results);
  const bindings = results?.bindings;
  if (!Array.isArray(bindings)) {
    throw new ChileLegalSourceError("BCN", "bad_response", "BCN sent search results in an unexpected shape.");
  }
  return bindings.filter((binding): binding is Binding => asRecord(binding) !== null);
}

function value(binding: Binding, key: string): string | null {
  return asText(binding[key]?.value);
}

/** "19496" → "19.496", as Chile writes the number of a law or a rol. */
export function chileThousands(digits: string): string {
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

const CITED_NORM = /^(ley|decreto ley)\s+(?:n[°º]\s*)?(\d{1,3}(?:\.\d{3})+|\d{1,6})$/iu;

/**
 * "Ley 19496" → "Ley N° 19.496" and "Decreto Ley 3500" → "Decreto Ley N°
 * 3.500", as they are cited in Chile. Other names are kept as BCN writes
 * them: a decreto's number repeats across ministries and is cited in more
 * than one way.
 */
export function chileNormLabel(label: string): string {
  const match = label.trim().match(CITED_NORM);
  if (!match) return label;
  const kind = match[1].toLowerCase() === "ley" ? "Ley" : "Decreto Ley";
  const number = chileThousands(String(Number(match[2].replace(/\./g, ""))));
  return `${kind} N° ${number}`;
}

/** A label that only repeats the title says nothing more. */
function usefulLabel(label: string | null, title: string): string | null {
  return label && foldText(label) !== foldText(title) ? chileNormLabel(label) : null;
}

export function normSummariesFromBindings(bindings: Binding[], query?: string): ChileNormSummary[] {
  const seen = new Set<number>();
  const folded = query ? foldText(query) : null;
  const rows: Array<ChileNormSummary & { score: number }> = [];
  for (const binding of bindings) {
    const idNorma = Number(value(binding, "code"));
    const title = value(binding, "t");
    if (!Number.isSafeInteger(idNorma) || idNorma <= 0 || !title || seen.has(idNorma)) continue;
    seen.add(idNorma);
    const date = value(binding, "d");
    rows.push({
      idNorma,
      label: usefulLabel(value(binding, "l"), title),
      title,
      type: normTypeFromUri(value(binding, "uri")),
      number: value(binding, "nu"),
      publishDate: date && /^\d{4}-\d{2}-\d{2}/.test(date) ? date.slice(0, 10) : null,
      url: leychileUrl(idNorma),
      // A title that is exactly the search ("CODIGO PENAL") outranks the
      // laws that only mention it.
      score: (folded && foldText(title) === folded ? 1_000 : 0) + Number(value(binding, "score") ?? 0),
    });
  }
  return rows
    .sort((a, b) => b.score - a.score || (b.publishDate ?? "").localeCompare(a.publishDate ?? ""))
    .map(({ score: _score, ...row }) => row);
}

/**
 * Whether a query names a norm by one of its aliases: alone, at the start
 * ("código civil artículo 1545") or at the end ("artículo 160 del código del
 * trabajo"). "Constitución" is also the act of forming a company or a
 * mortgage, so on its own it needs words that are about the Constitution.
 */
function namesNorm(folded: string, alias: string): boolean {
  if (folded === alias) return true;
  if (alias === "constitucion") {
    return /^constitucion (?!del?\b(?! chile\b| la republica\b| (?:ano )?\d{4}\b))|(?:\bla|\d) constitucion$/.test(folded);
  }
  return folded.startsWith(`${alias} `) || folded.endsWith(` ${alias}`);
}

/** The well-known norms a query names outright ("código civil", "CPC"). */
export function wellKnownNormsFor(query: string | undefined): typeof WELL_KNOWN_CHILEAN_NORMS[number][] {
  if (!query) return [];
  const folded = foldText(query).replace(/[^\p{L}\p{N} ]/gu, "").trim();
  return WELL_KNOWN_CHILEAN_NORMS.filter((norm) =>
    norm.aliases.some((alias) => namesNorm(folded, alias)),
  );
}

export async function searchChileanNorms(
  args: { query?: string; number?: string | number; type?: ChileNormType; limit?: number },
  options: { fetcher?: ChileLegalFetch; signal?: AbortSignal } = {},
): Promise<ChileNormSummary[]> {
  const sparql = buildNormSearchQuery(args);
  if (!sparql) {
    throw new ChileLegalSourceError("BCN", "not_found", "Give words from the norm's title or its number to search Chilean legislation.");
  }
  const search = async (query: string) => {
    const url = `${BCN_SPARQL_ENDPOINT}?${new URLSearchParams({ query })}`;
    const payload = await fetchSourceJson("BCN", url, { ...options, accept: "application/sparql-results+json" });
    return normSummariesFromBindings(bindingsOf(payload), args.query);
  };
  const { year } = readSearch(args);
  const limit = searchLimit(args.limit, year);
  let found = await search(sparql);
  // The year asked for goes ahead of the next one, let in for norms published late.
  if (year) found.sort((a, b) => Number(b.publishDate?.startsWith(year)) - Number(a.publishDate?.startsWith(year)));
  // A year remembered wrong, or a norm published much later, must not hide it.
  const anyYear = found.length === 0 && year ? buildNormSearchQuery({ ...args, anyYear: true }) : null;
  if (anyYear) found = await search(anyYear);
  // A query that names a code ("código penal", "CPC") gets that code's
  // current consolidated text first, ahead of the laws that amend it. Only
  // when no number or type narrows the search to something else.
  const named = args.number === undefined && args.type === undefined ? wellKnownNormsFor(args.query) : [];
  const first: ChileNormSummary[] = [];
  for (const norm of named) {
    const known =
      found.find((row) => row.idNorma === norm.idNorma) ??
      (await getChileanNormSummary(norm.idNorma, options).catch((error: unknown) => {
        // The search itself answered: its results are worth more than an error.
        if (options.signal?.aborted || found.length === 0) throw error;
        return null;
      }));
    if (known) first.push({ ...known, label: norm.name });
  }
  const firstIds = new Set(first.map((row) => row.idNorma));
  return [...first, ...found.filter((row) => !firstIds.has(row.idNorma))].slice(0, limit);
}

/** A norm's title, number and dates by its Ley Chile id, or null if BCN has none. */
export async function getChileanNormSummary(
  idNorma: number,
  options: { fetcher?: ChileLegalFetch; signal?: AbortSignal } = {},
): Promise<ChileNormSummary | null> {
  if (!Number.isSafeInteger(idNorma) || idNorma <= 0) return null;
  const sparql = `${PREFIXES}
SELECT ?code (SAMPLE(?s) AS ?uri) (SAMPLE(?title) AS ?t) (SAMPLE(?label) AS ?l) (SAMPLE(?num) AS ?nu) (MAX(?date) AS ?d) WHERE {
  VALUES ?code { ${idNorma} }
  ?s a n:RootNorm ; n:leychileCode ?code ; dc:title ?title .
  OPTIONAL { ?s n:publishDate ?date }
  OPTIONAL { ?s skos:prefLabel ?label }
  OPTIONAL { ?s n:hasNumber ?num }
} GROUP BY ?code LIMIT 1`;
  const url = `${BCN_SPARQL_ENDPOINT}?${new URLSearchParams({ query: sparql })}`;
  const payload = await fetchSourceJson("BCN", url, {
    ...options,
    accept: "application/sparql-results+json",
  });
  return normSummariesFromBindings(bindingsOf(payload))[0] ?? null;
}
