import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import {
  chileNormDocumentId,
  chileNormSource,
  chileTcSource,
  fetchChileSource,
  isChileSourceDocumentId,
  parseChileSourceId,
  parseLeyChileXml,
  type ChileLegalFetch,
} from "..";

const fixture = (name: string) => readFileSync(join(__dirname, "fixtures", name), "utf8");

const norm = parseLeyChileXml(fixture("leychile-norma.xml"), 172986);
const summary = {
  idNorma: 172986,
  label: "Código Civil",
  title: "FIJA TEXTO REFUNDIDO, COORDINADO Y SISTEMATIZADO DEL CODIGO CIVIL",
  type: "Decreto con Fuerza de Ley",
  number: "1",
  publishDate: "2000-05-30",
  url: "https://www.bcn.cl/leychile/navegar?idNorma=172986",
};

describe("Chilean source ids", () => {
  it("writes and reads norm, article and decision ids", () => {
    expect(chileNormDocumentId(172986)).toBe("clnorma:172986");
    expect(chileNormDocumentId(172986, "Art. 1.545°")).toBe("clnorma:172986:art:1545");
    expect(chileNormDocumentId(172986, "artículo 2 bis")).toBe("clnorma:172986:art:2_bis");
    expect(parseChileSourceId("clnorma:172986")).toEqual({ kind: "norm", idNorma: 172986, article: null });
    expect(parseChileSourceId("clnorma:172986:art:2_bis")).toEqual({ kind: "norm", idNorma: 172986, article: "2 bis" });
    expect(parseChileSourceId("cltc:14217")).toEqual({ kind: "tc", rol: "14217" });
  });

  it("owns both prefixes but refuses malformed ids", () => {
    expect(isChileSourceDocumentId("clnorma:x")).toBe(true);
    expect(isChileSourceDocumentId("case:1")).toBe(false);
    for (const id of ["clnorma:0", "clnorma:12:art:", "clnorma:12:art:1/../2", "clnorma:12:art:_1", "cltc:abc", "cltc:01", "clnorma:12 "]) {
      expect(parseChileSourceId(id)).toBeNull();
    }
  });
});

describe("Chilean sources as documents", () => {
  it("builds an article source from its own text, with the norm's record", () => {
    const source = chileNormSource(norm, summary, "1545");
    expect(source?.text).toMatch(/^Art\. 1545\. Todo contrato legalmente celebrado/);
    expect(source?.document).toMatchObject({
      document_id: "clnorma:172986:art:1545",
      title: "Código Civil, artículo 1545",
      type: "legislation",
      actions: [{ type: "link", url: "https://www.bcn.cl/leychile/navegar?idNorma=172986" }],
      subdocuments: [{ document_id: "clnorma:172986:art:1545:text", type: "html" }],
    });
    expect(source?.document.metadata).toEqual(
      expect.arrayContaining([
        { label: "Type", value: "Decreto con Fuerza de Ley N° 1" },
        { label: "Published", value: "2000-05-30", format: "date" },
        { label: "Text in force from", value: "2024-03-01", format: "date" },
      ]),
    );
    expect(source?.document.subdocuments?.[0]).not.toHaveProperty("text");
  });

  it("marks a repealed article and names a norm without a BCN record by its common name", () => {
    const source = chileNormSource(norm, null, "2");
    expect(source?.document.title).toBe("CODIGO CIVIL, artículo 2");
    expect(source?.document.metadata).toContainEqual({ label: "Status", value: "Derogado" });
  });

  it("builds the whole norm, and nothing for a missing article", () => {
    const whole = chileNormSource(norm, summary, null);
    expect(whole?.document.document_id).toBe("clnorma:172986");
    expect(whole?.text).toContain("Art. 1545.");
    expect(whole?.text).toContain("Texto de prueba & entidad.");
    expect(chileNormSource(norm, summary, "999")).toBeNull();
  });

  it("builds a Tribunal Constitucional decision", () => {
    const source = chileTcSource({
      rol: "14217",
      text: "TRIBUNAL CONSTITUCIONAL…",
      pageCount: 36,
      fileName: "14217_STC_INA.pdf",
      date: "2024-07-31",
      proceeding: "Inaplicabilidad",
      chamber: "Segunda Sala",
    });
    expect(source.document).toMatchObject({
      document_id: "cltc:14217",
      title: "Tribunal Constitucional, Rol N° 14217",
      type: "case",
    });
    expect(source.document.metadata).toContainEqual({ label: "Date", value: "2024-07-31", format: "date" });
  });

  it("reads the same text again from an id", async () => {
    const fetcher: ChileLegalFetch = vi.fn(async (url: string) =>
      /leychile\.cl/.test(url)
        ? new Response(fixture("leychile-norma.xml"), { status: 200 })
        : new Response('{"results":{"bindings":[]}}', { status: 200 }),
    );
    const id = parseChileSourceId("clnorma:172986:art:1545");
    const source = id ? await fetchChileSource(id, { fetcher }) : null;
    expect(source?.text).toBe(chileNormSource(norm, null, "1545")?.text);
  });

  it("still reads a norm when BCN's record cannot be read", async () => {
    const fetcher: ChileLegalFetch = vi.fn(async (url: string) =>
      /leychile\.cl/.test(url)
        ? new Response(fixture("leychile-norma.xml"), { status: 200 })
        : new Response("", { status: 503 }),
    );
    const source = await fetchChileSource({ kind: "norm", idNorma: 172986, article: null }, { fetcher });
    expect(source?.document.title).toBe("CODIGO CIVIL");
  });
});
