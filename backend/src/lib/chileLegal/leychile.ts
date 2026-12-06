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
  const visit = (node: OrderedNode, kind: string | null, repealed: boolean) => {
    const tag = tagOf(node);
    if (!tag || tag === "Metadatos" || tag === "Identificador") return;
    const attrs = attrsOf(node);
    const nodeKind = attrText(attrs, "tipoParte") ?? kind;
    const nodeRepealed = repealed || isRepealed(attrs);
    const children = childrenOf(node);
    const ownText = find(children, "Texto");
    if (ownText) {
      const nameNode = find(
        childrenOf(find(children, "Metadatos") ?? ({} as OrderedNode)),
        "NombreParte",
      );
      const text = cleanText(textOf(ownText));
      if (text) {
        parts.push({
          kind: nodeKind,
          name: nameNode ? cleanText(textOf(nameNode)) || null : null,
          text,
          repealed: nodeRepealed,
        });
      }
    }
    for (const child of children) {
      if (child !== ownText) visit(child, nodeKind, nodeRepealed);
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

/** "1545", "Art. 1.545°", "artículo 2 bis" → "1545", "1545", "2 bis". */
export function articleKey(value: string): string {
  return foldText(value)
    .replace(/^(art(iculo|\.)?\s*)/, "")
    .replace(/[º°.]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function isArticle(part: ChileNormPart): boolean {
  return part.kind !== null && foldText(part.kind).startsWith("articulo");
}

/** The parts that are the requested article, by name or by the text's own heading. */
export function findArticle(norm: ChileNormText, article: string): ChileNormPart[] {
  const wanted = articleKey(article);
  if (!wanted) return [];
  const byName = norm.parts.filter(
    (part) => isArticle(part) && part.name !== null && articleKey(part.name) === wanted,
  );
  if (byName.length > 0) return byName;
  const escaped = wanted.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/ /g, "\\s+");
  const heading = new RegExp(`^art[ií]culo\\s+${escaped}\\s*[º°]?(?![\\p{L}\\p{N}])`, "iu");
  return norm.parts.filter((part) => heading.test(part.text.replace(/\./g, "")));
}

/** The norm as plain text, one part per paragraph. */
export function normPlainText(norm: ChileNormText): string {
  return norm.parts.map((part) => part.text).join("\n\n");
}
