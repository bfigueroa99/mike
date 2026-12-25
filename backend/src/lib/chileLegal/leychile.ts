// The text of a Chilean norm from Ley Chile, the Biblioteca del Congreso
// Nacional's official service. BCN's own open data names this XML address as
// each norm's machine-readable document (bcn-norms#hasXmlDocument).
//
// A norm's XML is a tree of parts (libros, títulos, párrafos, artículos), each
// with its text in a <Texto> element and its kind in the tipoParte attribute.
// The parser keeps them in document order and does not depend on the exact
// nesting, so a part it does not know still contributes its text.

import { XMLParser } from "fast-xml-parser";
import {
  ChileLegalSourceError,
  fetchSourceText,
  foldText,
  type ChileLegalFetch,
} from "./http";

export function leychileXmlUrl(idNorma: number): string {
  return `https://www.leychile.cl/Consulta/obtxml?opt=7&idNorma=${idNorma}`;
}

export type ChileNormPart = {
  /** tipoParte: "Artículo", "Título", "Libro"…; null for the header or closing. */
  kind: string | null;
  /** The part's own name as Ley Chile gives it: "1545", "1 bis", "Primero". */
  name: string | null;
  text: string;
  /** Whether Ley Chile marks the part as repealed (derogado). */
  repealed: boolean;
  /** The article this part sits inside, when the norm carries another law's text. */
  within?: string;
};

export type ChileNormText = {
  idNorma: number;
  title: string | null;
  /** The commonly used names (NombreUsoComun), such as "CODIGO CIVIL". */
  commonNames: string[];
  /** fechaVersion of the norm: the date of the consolidated text. */
  versionDate: string | null;
  repealed: boolean;
  parts: ChileNormPart[];
};

type OrderedNode = Record<string, unknown> & { ":@"?: Record<string, unknown> };

const parser = new XMLParser({
  preserveOrder: true,
  ignoreAttributes: false,
  attributeNamePrefix: "",
  removeNSPrefix: true,
  trimValues: false,
  parseTagValue: false,
  parseAttributeValue: false,
  processEntities: true,
  htmlEntities: true,
});

function tagOf(node: OrderedNode): string | null {
  return Object.keys(node).find((key) => key !== ":@") ?? null;
}

function childrenOf(node: OrderedNode): OrderedNode[] {
  const tag = tagOf(node);
  const children = tag ? node[tag] : null;
  return Array.isArray(children) ? (children as OrderedNode[]) : [];
}

function attrsOf(node: OrderedNode): Record<string, unknown> {
  return node[":@"] ?? {};
}

function textOf(node: OrderedNode): string {
  const parts: string[] = [];
  const visit = (current: OrderedNode) => {
    if (typeof current["#text"] === "string") parts.push(current["#text"]);
    for (const child of childrenOf(current)) visit(child);
  };
  visit(node);
  return parts.join("");
}

function find(nodes: OrderedNode[], tag: string): OrderedNode | null {
  for (const node of nodes) {
    if (tagOf(node) === tag) return node;
  }
  return null;
}

function attrText(attrs: Record<string, unknown>, key: string): string | null {
  const value = attrs[key];
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

function isRepealed(attrs: Record<string, unknown>): boolean {
  const value = attrText(attrs, "derogado");
  return value !== null && foldText(value) === "derogado";
}

function cleanText(value: string): string {
  return value
    .replace(/\r\n?/g, "\n")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function parseLeyChileXml(xml: string, idNorma: number): ChileNormText {
  let document: OrderedNode[];
  try {
    document = parser.parse(xml) as OrderedNode[];
  } catch (error) {
    throw new ChileLegalSourceError("Ley Chile", "bad_response", "Ley Chile sent a document that could not be read.", { cause: error });
  }
  const norma = Array.isArray(document) ? find(document, "Norma") : null;
  if (!norma) {
    throw new ChileLegalSourceError("Ley Chile", "bad_response", "Ley Chile sent a document that is not a norm.");
  }
  const top = childrenOf(norma);
  const metadata = find(top, "Metadatos");
  const metadataChildren = metadata ? childrenOf(metadata) : [];
  const titleNode = find(metadataChildren, "TituloNorma");
  const commonNamesNode = find(metadataChildren, "NombresUsoComun");
  const commonNames = commonNamesNode
    ? childrenOf(commonNamesNode)
        .filter((node) => tagOf(node) === "NombreUsoComun")
        .map((node) => cleanText(textOf(node)))
        .filter(Boolean)
    : [];

  const parts: ChileNormPart[] = [];
  const visit = (node: OrderedNode, kind: string | null, repealed: boolean, within?: string) => {
    const tag = tagOf(node);
    if (!tag || tag === "Metadatos" || tag === "Identificador") return;
    const attrs = attrsOf(node);
    const nodeKind = attrText(attrs, "tipoParte") ?? kind;
    const nodeRepealed = repealed || isRepealed(attrs);
    const children = childrenOf(node);
    const ownText = find(children, "Texto");
    const nameNode = find(
      childrenOf(find(children, "Metadatos") ?? ({} as OrderedNode)),
      "NombreParte",
    );
    const name = nameNode ? cleanText(textOf(nameNode)) || null : null;
    if (ownText) {
      const text = cleanText(textOf(ownText));
      if (text) {
        parts.push({
          kind: nodeKind,
          name,
          text,
          repealed: nodeRepealed,
          ...(within ? { within } : {}),
        });
      }
    }
    const inside = isArticleKind(nodeKind) && name ? name : within;
    for (const child of children) {
      if (child !== ownText) visit(child, nodeKind, nodeRepealed, inside);
    }
  };
  for (const node of top) visit(node, null, false);

  const attrs = attrsOf(norma);
  return {
    idNorma,
    title: titleNode ? cleanText(textOf(titleNode)) || null : null,
    commonNames,
    versionDate: attrText(attrs, "fechaVersion"),
    repealed: isRepealed(attrs),
    parts,
  };
}

export async function fetchChileanNormText(
  idNorma: number,
  options: { fetcher?: ChileLegalFetch; signal?: AbortSignal } = {},
): Promise<ChileNormText> {
  if (!Number.isSafeInteger(idNorma) || idNorma <= 0) {
    throw new ChileLegalSourceError("Ley Chile", "not_found", "That is not a Ley Chile norm id.");
  }
  const xml = await fetchSourceText("Ley Chile", leychileXmlUrl(idNorma), {
    ...options,
    accept: "application/xml, text/xml",
    timeoutMs: 30_000,
  });
  return parseLeyChileXml(xml, idNorma);
}

/** "1545", "Art. 1.545°", "artículo 2 bis", "183-A" → "1545", "1545", "2 bis", "183 a". */
export function articleKey(value: string): string {
  return foldText(value)
    .replace(/^(art(iculo|\.)?\s*)/, "")
    .replace(/[º°.]/g, "")
    .replace(/[\s\-–—]+/g, " ")
    .trim();
}

function isArticleKind(kind: string | null): boolean {
  return kind !== null && foldText(kind).startsWith("articulo");
}

const LATIN = "bis|ter|quater|quinquies|sexies|septies|octies|nonies|novies|decies|undecies|duodecies|terdecies";
const ORDINALS = "primero|segundo|tercero|cuarto|quinto|sexto|septimo|octavo|noveno";
/** What a heading adds to the number: "bis", the letter of "183-A" or "183 A.-", "transitorio". */
const HEADING_SUFFIX = new RegExp(
  `^(?:\\s*[-–—]?\\s*(${LATIN}|transitorio)\\b|\\s*[-–—]?\\s*([a-z]{1,2})(?=\\s*(?:[.:]|$)|\\s+(?:${LATIN})\\b)|[-–—]([a-z])(?=\\s))`,
);

/** The key of the number a text's own heading gives: "Artículo 1° bis.- …" → "1 bis". */
function numberedHeading(folded: string): string | null {
  const start = folded.match(/^articulo\s+(\d{1,3}(?:\.\d{3})+|\d+)\s*[º°]?/);
  if (!start) return null;
  const words = [start[1].replace(/\./g, "")];
  let rest = folded.slice(start[0].length);
  for (let suffix = rest.match(HEADING_SUFFIX); suffix && words.length < 4; suffix = rest.match(HEADING_SUFFIX)) {
    words.push(suffix[1] ?? suffix[2] ?? suffix[3]);
    rest = rest.slice(suffix[0].length);
  }
  return words.join(" ");
}

/** Whether a text opens as the article asked for; a quoted heading is another law's. */
function headingNames(text: string, wanted: string): boolean {
  const folded = foldText(text.slice(0, 200));
  if (/^\d/.test(wanted)) return numberedHeading(folded) === wanted;
  const rest = folded.match(/^articulo\s+(.*)$/)?.[1] ?? "";
  return (
    rest.startsWith(wanted) &&
    !new RegExp(`^(?:[a-z0-9]|\\s+(?:${ORDINALS}|transitorio)\\b)`).test(rest.slice(wanted.length))
  );
}

/** The parts that are the requested article, by name or by the text's own heading. */
export function findArticle(norm: ChileNormText, article: string): ChileNormPart[] {
  const wanted = articleKey(article);
  if (!wanted) return [];
  const byName = norm.parts.filter(
    (part) => isArticleKind(part.kind) && part.name !== null && articleKey(part.name) === wanted,
  );
  return byName.length > 0 ? byName : norm.parts.filter((part) => headingNames(part.text, wanted));
}

/** Where a citation goes on after the article: "19 N° 3", "1545, inciso 2", "160 letra a)", "7 del Código del Trabajo". */
const AFTER_ARTICLE =
  /\s*(?:[,;(]|\s(?=n\.?\s*[º°]|n(?:ros?|os?|um|umeros?)?\b\.?\s*\d|numerale?s?\b|inc(?:isos?)?\b|letras?\b|let\.|literal(?:es)?\b|[a-z]\)|parrafo\b|del?\b|in fine\b|codigo\b|constitucion\b|ley\b)).*$/;

/**
 * The article a citation names, without the part of it: norms are published
 * by article, so "19 N° 3" and "N° 3 del artículo 19" are read as the whole
 * article 19. Null when the text gives nothing more than an article, or when
 * what follows makes it another one ("2 (bis)").
 */
export function citedArticle(article: string): string | null {
  const folded = foldText(article);
  // "N° 3 del artículo 19": the article is what comes last.
  const named = folded.replace(/^(?!art).*\bart(?:iculo|\.)?\s+(?=\d)/, "");
  const base = named.replace(AFTER_ARTICLE, "").trim();
  if (base === folded || !/^(?:art(?:iculo|\.)?\s*)?(?:\d|[a-z]{4,})/.test(base)) return null;
  const rest = named.slice(base.length);
  if (new RegExp(`^\\W*(?:${LATIN})\\b`).test(rest)) return null;
  return /\btransitori[oa]s?\b/.test(rest) && !/transitori/.test(base) ? `${base} transitorio` : base;
}

/** An article's own number, or the ordinal or "único" that stands for one. */
const NUMBERED_KEY =
  /^(?:\d|(?:primer|segund|tercer|cuart|quint|sext|septim|octav|noven|decim|undecim|duodecim|vigesim|trigesim|cuadragesim|quincuagesim|unic|transitori)[oa]?\b)/;

export type RepealedArticle = {
  /** Null when neither the part's name nor its heading gives a number. */
  key: string | null;
  /** The article it sits inside, when the norm carries another law there. */
  within: string | null;
  /** The same place of the norm also has an article in force with this number, such as a transitory one. */
  sharedNumber: boolean;
};

/** The norm's articles that Ley Chile marks as repealed. */
export function repealedArticles(norm: ChileNormText): RepealedArticle[] {
  const articles = norm.parts.flatMap((part) => {
    if (!isArticleKind(part.kind)) return [];
    const name = part.name === null ? null : articleKey(part.name);
    const key = name !== null && NUMBERED_KEY.test(name) ? name : numberedHeading(foldText(part.text.slice(0, 200)));
    // Text without a name or a number inside an article is that article's own.
    if (key === null && part.name === null && part.within !== undefined) return [];
    return [{ key, within: part.within === undefined ? null : articleKey(part.within), repealed: part.repealed }];
  });
  const place = (article: { key: string | null; within: string | null }) => `${article.within ?? ""}/${article.key}`;
  const inForce = new Set(articles.filter((article) => !article.repealed).map(place));
  return articles
    .filter((article) => article.repealed)
    .map((article) => ({ key: article.key, within: article.within, sharedNumber: article.key !== null && inForce.has(place(article)) }));
}

/** The norm as plain text, one part per paragraph. */
export function normPlainText(norm: ChileNormText): string {
  return norm.parts.map((part) => part.text).join("\n\n");
}
