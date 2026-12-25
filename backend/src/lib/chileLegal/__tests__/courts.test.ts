import { readFileSync } from "node:fs";
import { join } from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { runIsolatedExtraction } = vi.hoisted(() => ({ runIsolatedExtraction: vi.fn() }));
vi.mock("../../extraction/isolated", async (original) => ({
  ...(await original<typeof import("../../extraction/isolated")>()),
  runIsolatedExtraction,
}));

import {
  ChileLegalSourceError,
  clearDecisionPdfCache,
  fetchEnvironmentalDecision,
  fetchTtaDecision,
  searchEnvironmentalDecisions,
  searchTtaDecisions,
  ttaRit,
  type ChileLegalFetch,
  type DecisionPdfReader,
} from "..";
import { readDecisionPdf } from "../decisionPdf";
import { ExtractionBusyError } from "../../extraction/isolated";
import { extractPdfTextForModel, textLayerNotice } from "../../pdfText";
import { chileanDate, pickTtaDecisionDocument } from "../tta";

const fixture = (name: string) => readFileSync(join(__dirname, "fixtures", name), "utf8");
const json = (body: string, status = 200) =>
  new Response(body, { status, headers: { "content-type": "application/json" } });
const pdfResponse = (body: string | Uint8Array<ArrayBuffer> = "%PDF-1.4\n%fake decision\n") =>
  new Response(body, { status: 200, headers: { "content-type": "application/pdf" } });

type Call = { url: string; init?: RequestInit };

function fakeFetch(routes: Array<[RegExp, (call: Call) => Response]>) {
  const calls: Call[] = [];
  const fetcher: ChileLegalFetch = vi.fn(async (url: string, init?: RequestInit) => {
    const call = { url, init };
    calls.push(call);
    const route = routes.find(([pattern]) => pattern.test(url));
    if (!route) throw new Error(`unexpected request ${url}`);
    return route[1](call);
  });
  return { fetcher, calls };
}

/** Reads the downloaded bytes, then answers with fixed text. */
function textReader(text: string) {
  const loaded: ArrayBuffer[] = [];
  const reader: DecisionPdfReader = vi.fn(async (load) => {
    loaded.push(await load());
    return text;
  });
  return { reader, loaded };
}

/** A one-page PDF whose page shows `text` in Helvetica. */
function tinyPdf(text: string): Uint8Array<ArrayBuffer> {
  const stream = `BT /F1 12 Tf 72 720 Td (${text}) Tj ET`;
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>",
    `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
  ];
  let body = "%PDF-1.4\n";
  const offsets: number[] = [];
  objects.forEach((object, index) => {
    offsets.push(body.length);
    body += `${index + 1} 0 obj\n${object}\nendobj\n`;
  });
  const xref = body.length;
  body += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  body += offsets.map((offset) => `${String(offset).padStart(10, "0")} 00000 n \n`).join("");
  body += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return new TextEncoder().encode(body);
}

beforeEach(() => {
  vi.clearAllMocks();
  clearDecisionPdfCache();
});

describe("Tribunales Tributarios y Aduaneros", () => {
  it("recognises a RIT however it was typed", () => {
    expect(ttaRit("gr-08-00084-2013")).toBe("GR-08-00084-2013");
    expect(ttaRit(" GR 08 00084 2013 ")).toBe("GR-08-00084-2013");
    expect(ttaRit("84-2013")).toBeNull();
    expect(ttaRit("GR-08-00084-2013/../x")).toBeNull();
    expect(chileanDate("25-11-2014")).toBe("2014-11-25");
    expect(chileanDate("25/11/2014")).toBe("2014-11-25");
    expect(chileanDate("2014-11-25")).toBeNull();
  });

  it("searches upper-case phrases by row number and trims the court's own texts", async () => {
    const { fetcher, calls } = fakeFetch([[/\/jurisprudenciales\?/, () => json(fixture("tta-search.json"))]]);
    const result = await searchTtaDecisions({ query: "gastos  rechazados", page: 2 }, { fetcher });
    const url = new URL(calls[0].url);
    expect(url.origin + url.pathname).toBe("https://ojv.tta.cl/api/sentencias/jurisprudenciales");
    // The source only matches upper-case text, and returns rows offset..limit.
    expect(url.searchParams.get("texto")).toBe("GASTOS RECHAZADOS");
    expect(url.searchParams.get("offset")).toBe("11");
    expect(url.searchParams.get("limit")).toBe("20");
    expect(calls[0].init?.method).toBe("GET");
    expect(result).toMatchObject({ total: 131, page: 2, lastPage: 14 });
    expect(result.hits.map((hit) => hit.rit)).toEqual(["GR-08-00084-2013", "GR-18-00027-2016"]);
    expect(result.hits[0]).toMatchObject({
      court: "Tribunal de la Araucanía",
      date: "2014-11-25",
      agency: "Servicio de Impuestos Internos",
      procedure: "Procedimiento General de Reclamaciones",
      labels: "Gastos rechazados. Artículo 21 de la Ley sobre Impuesto a la Renta. Reclamo acogido parcialmente.",
    });
    expect(result.hits[1].summary).toHaveLength(701);
    // The case's internal id and its parties' names stay out of the results.
    expect(JSON.stringify(result)).not.toMatch(/ID_EXPEDIENTE|0000000041d9|CONTRIBUYENTE/);
  });

  it("reads no match as an empty result and an error body as a bad response", async () => {
    const empty = fakeFetch([[/jurisprudenciales/, () => json('{"data":null,"totalRow":0}')]]);
    expect(await searchTtaDecisions({ query: "xyz" }, { fetcher: empty.fetcher })).toMatchObject({ total: 0, hits: [] });
    const broken = fakeFetch([[/jurisprudenciales/, () => json('{"error":"Se produjo un error","date":"x"}')]]);
    await expect(searchTtaDecisions({ query: "xyz" }, { fetcher: broken.fetcher })).rejects.toMatchObject({ failure: "bad_response" });
    await expect(searchTtaDecisions({ query: " " }, { fetcher: broken.fetcher })).rejects.toBeInstanceOf(ChileLegalSourceError);
    expect(broken.fetcher).toHaveBeenCalledTimes(1);
  });

  it("reads the case's final judgment, whatever its place in the case file", async () => {
    const { fetcher, calls } = fakeFetch([
      [/jurisprudenciales/, () => json(fixture("tta-search.json"))],
      [/\/documentos\?/, () => json(fixture("tta-documents.json"))],
      [/\/download\//, () => pdfResponse()],
    ]);
    const { reader, loaded } = textReader("SENTENCIA DEFINITIVA. Se acoge parcialmente el reclamo.");
    const decision = await fetchTtaDecision("gr-08-00084-2013", { fetcher, pdfReader: reader });
    expect(new URL(calls[0].url).searchParams.get("texto")).toBe("GR-08-00084-2013");
    const documents = new URL(calls[1].url);
    expect(documents.searchParams.get("idExpediente")).toBe("0000000041d9d13b0141dba83cb50b5f");
    expect(documents.searchParams.get("offset")).toBe("0");
    expect(calls[2].url).toBe("https://ojv.tta.cl/api/sentencias/download/ekHABfe0yR4%3D");
    // The TTA answers 406 unless octet-stream is acceptable.
    expect((calls[2].init?.headers as Record<string, string>).Accept).toMatch(/application\/octet-stream/);
    expect(loaded).toHaveLength(1);
    expect(decision).toMatchObject({
      rit: "GR-08-00084-2013",
      court: "Tribunal de la Araucanía",
      date: "2014-11-25",
      text: "SENTENCIA DEFINITIVA. Se acoge parcialmente el reclamo.",
      url: "https://ojv.tta.cl/api/sentencias/download/ekHABfe0yR4%3D",
    });
  });

  it("falls back to the first document when none is described as the judgment", () => {
    const payload = { data: [
      { DESCRIPCION_DOCUMENTO: "SE RESUELVE: NO HA LUGAR al reclamo.", REPOSITORIOID: "first0==" },
      { DESCRIPCION_DOCUMENTO: "Apela.", REPOSITORIOID: "second==" },
      { DESCRIPCION_DOCUMENTO: "Sentencia Definitiva", REPOSITORIOID: "../../x" },
    ] };
    expect(pickTtaDecisionDocument(payload)).toBe("first0==");
    expect(pickTtaDecisionDocument({ data: [] })).toBeNull();
  });

  const caseFile = (...descriptions: string[]) => ({
    data: descriptions.map((description, i) => ({ DESCRIPCION_DOCUMENTO: description, REPOSITORIOID: `document${i}` })),
  });

  const NOT_THE_JUDGMENT = [
    "Notificación sentencia definitiva", "Se notifica sentencia definitiva.", "Aviso de sentencia definitiva", "Acta de notificación",
    "Certificado de ejecutoria de sentencia definitiva", "Estado diario sentencia definitiva", "Citación a oír sentencia definitiva",
    "Apelación contra sentencia definitiva", "Deduce apelación", "SII apela", "Reclamante apela sentencia", "Concédese apelación",
    "Por interpuesto recurso de apelación contra la sentencia definitiva", "Reposición con apelación en subsidio",
    "Resolución que tiene por interpuesto recurso de apelación", "Rectifica sentencia definitiva", "Traslado", "Reclamo",
    "Sentencia definitiva de segunda instancia, Corte de Apelaciones", "Sentencia Corte de Apelaciones de Santiago", "Fallo de la Excma. Corte Suprema",
    "Sentencia interlocutoria", "Ha lugar a la reposición", "Sentencia definitiva - notificación", "Sentencia definitiva: apelación",
    "Sentencia definitiva ejecutoriada, certificado", "Sentencia de 2° instancia", "Sentencia dictada en segunda instancia",
    "Sentencia de la Ilma. Corte de Apelaciones", "Sentencia C.A. de Santiago", "Sentencia definitiva confirmatoria Corte de Apelaciones",
    "Se resuelve: traslado", "No ha lugar a la medida cautelar", "Vistos: autos para fallo", "Se acoge a tramitación el reclamo",
  ];

  it.each(NOT_THE_JUDGMENT)("reads the judgment and not «%s», which is never taken for it", (other) => {
    for (const judgment of ["Sentencia Definitiva", "SENTENCIA", "Fallo", "SE RESUELVE: NO HA LUGAR al reclamo."]) {
      expect(pickTtaDecisionDocument(caseFile(other, judgment))).toBe("document1");
    }
    expect(pickTtaDecisionDocument(caseFile(other))).toBeNull();
  });

  it.each([
    "Sentencia definitiva de primera instancia",
    "Dicta sentencia definitiva",
    "Copia autorizada de sentencia definitiva",
    "«Sentencia definitiva»",
    "1. Sentencia definitiva",
    "Sentencia_definitiva.pdf",
    "Resolución: Sentencia definitiva",
    "Rechaza la reclamación, sin costas",
    "SENTENCIA DEFINITIVA. SE RESUELVE: no ha lugar. Notifíquese por carta certificada.",
    "Sentencia definitiva que acoge el reclamo según doctrina de la Corte Suprema",
    "SE RESUELVE: HA LUGAR al reclamo. Notifíquese por carta certificada.",
    "",
  ])("reads «%s» as the judgment", (description) => {
    expect(pickTtaDecisionDocument(caseFile(description, "Apela."))).toBe("document0");
  });

  it("prefers the final judgment to another one", () => {
    expect(pickTtaDecisionDocument(caseFile("Sentencia", "Sentencia definitiva"))).toBe("document1");
  });

  it("answers null for a RIT the TTA does not list, and unavailable when the case file fails", async () => {
    const noList = fakeFetch([
      [/jurisprudenciales/, () => json(fixture("tta-search.json"))],
      [/\/documentos\?/, () => json("{}", 404)],
    ]);
    await expect(fetchTtaDecision("GR-08-00084-2013", { fetcher: noList.fetcher })).rejects.toMatchObject({ failure: "unavailable" });
    const missing = fakeFetch([[/jurisprudenciales/, () => json('{"data":null,"totalRow":0}')]]);
    expect(await fetchTtaDecision("GR-01-00001-2020", { fetcher: missing.fetcher })).toBeNull();
    const failing = fakeFetch([
      [/jurisprudenciales/, () => json(fixture("tta-search.json"))],
      [/documentos/, () => json('{"error":"Se produjo un error al momento de obtener los documentos de la sentencia."}')],
    ]);
    await expect(fetchTtaDecision("GR-08-00084-2013", { fetcher: failing.fetcher })).rejects.toMatchObject({ failure: "unavailable" });
    const onlyNotice = fakeFetch([
      [/\/documentos\?/, () => json(JSON.stringify({ data: [{ REPOSITORIOID: "a1b2c3d4-0000-4000-8000-000000000001", DESCRIPCION_DOCUMENTO: "Notificación sentencia definitiva" }] }))],
      [/sentencias/, () => json(fixture("tta-search.json"))],
    ]);
    await expect(fetchTtaDecision("GR-08-00084-2013", { fetcher: onlyNotice.fetcher })).rejects.toMatchObject({
      failure: "not_found",
      message: expect.stringContaining("none of its documents is described as the judgment"),
    });
    await expect(fetchTtaDecision("rol 84", { fetcher: failing.fetcher })).rejects.toMatchObject({ failure: "not_found" });
  });
});

describe("Tribunales Ambientales", () => {
  it("searches the three courts' own judgments and drops every other entry", async () => {
    const { fetcher, calls } = fakeFetch([[/\/jurisprudencias\/list$/, () => json(fixture("ambiental-search.json"))]]);
    const result = await searchEnvironmentalDecisions({ query: " ruido ", page: 3 }, { fetcher });
    expect(calls[0].url).toBe("https://www.buscadorambiental.cl/buscador-api/jurisprudencias/list");
    expect(calls[0].init?.method).toBe("POST");
    expect((calls[0].init?.headers as Record<string, string>)["Content-Type"]).toBe("application/json");
    expect(JSON.parse(String(calls[0].init?.body))).toEqual({
      search: "ruido",
      orden: "nuevo",
      checkbox: "",
      page: 3,
      pageSize: 10,
      tribunales: ["1TA", "2TA", "3TA"],
    });
    // The Supreme Court ruling, the Tribunal Constitucional entry and the
    // record whose link names another decision are not the courts' judgments.
    expect(result.hits.map((hit) => [hit.id, hit.courtName, hit.rol])).toEqual([
      ["100310", "Segundo Tribunal Ambiental", "R-484-2024"],
      ["100300", "Tercer Tribunal Ambiental", "R-18-2024"],
    ]);
    expect(result.hits[0]).toMatchObject({ date: "2026-09-28", project: "Proyecto de ejemplo" });
    expect(result).toMatchObject({ total: 232, page: 3, lastPage: 24 });
    expect(JSON.stringify(result.hits)).not.toContain("Empresa reclamante");
  });

  it("reads a judgment by id from the link its record gives", async () => {
    const { fetcher, calls } = fakeFetch([
      [/\/jurisprudencias\/get\?id=100310$/, () => json(fixture("ambiental-get.json"))],
      [/\/file\/view\/jurisprudencia\//, () => pdfResponse()],
    ]);
    const { reader } = textReader("Santiago, veintiocho de septiembre. VISTOS:");
    const decision = await fetchEnvironmentalDecision("100310", { fetcher, pdfReader: reader });
    expect(calls[1].url).toBe(
      "https://www.buscadorambiental.cl/buscador-api/file/view/jurisprudencia/S2TA%20Rol%20N%C2%B0%20R-484-2024?id=100310",
    );
    expect(decision).toMatchObject({
      id: "100310",
      court: "2TA",
      courtName: "Segundo Tribunal Ambiental",
      rol: "R-484-2024",
      text: "Santiago, veintiocho de septiembre. VISTOS:",
    });
  });

  it("refuses a record whose link is not the court's judgment, and reports an unknown id", async () => {
    const other = JSON.parse(fixture("ambiental-get.json"));
    other.urlSentencia = "/buscador-api/file/view/jurisprudencia/../../admin?id=100310";
    const wrong = fakeFetch([[/get\?id=/, () => json(JSON.stringify(other))]]);
    expect(await fetchEnvironmentalDecision("100310", { fetcher: wrong.fetcher })).toBeNull();
    expect(wrong.calls).toHaveLength(1);
    const missing = fakeFetch([[/get\?id=/, () => json('{"status":404,"error":"Not Found"}', 404)]]);
    await expect(fetchEnvironmentalDecision("999999999", { fetcher: missing.fetcher })).rejects.toMatchObject({ failure: "not_found" });
    await expect(fetchEnvironmentalDecision("R-484-2024", { fetcher: missing.fetcher })).rejects.toMatchObject({ failure: "not_found" });
    expect(missing.calls).toHaveLength(1);
  });
});

describe("decision PDFs", () => {
  const url = "https://ojv.tta.cl/api/sentencias/download/abc%3D";

  it("parses the PDF in the isolated extraction process by default", async () => {
    runIsolatedExtraction.mockImplementation(async (_op: string, load: () => Promise<ArrayBuffer>) => {
      await load();
      return "Texto de la sentencia.";
    });
    const { fetcher } = fakeFetch([[/download/, () => pdfResponse()]]);
    expect(await readDecisionPdf("Tribunales Tributarios y Aduaneros", url, { fetcher })).toBe("Texto de la sentencia.");
    expect(runIsolatedExtraction).toHaveBeenCalledWith("pdfForModel", expect.any(Function));
  });

  it("keeps a recent text, so reading it again does not download it again", async () => {
    const { fetcher } = fakeFetch([[/download/, () => pdfResponse()]]);
    const { reader } = textReader("Texto.");
    await readDecisionPdf("Tribunales Tributarios y Aduaneros", url, { fetcher, pdfReader: reader });
    await readDecisionPdf("Tribunales Tributarios y Aduaneros", url, { fetcher, pdfReader: reader });
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  it("reports a file that is not a PDF, a scan and a busy parser in its own words", async () => {
    const html = fakeFetch([[/download/, () => pdfResponse("<html>Error page from the source</html>")]]);
    const error = await readDecisionPdf("Tribunales Tributarios y Aduaneros", url, { fetcher: html.fetcher, pdfReader: textReader("x").reader })
      .catch((caught: unknown) => caught);
    expect(error).toMatchObject({ failure: "bad_response" });
    expect((error as Error).message).not.toContain("Error page");

    const scanned = fakeFetch([[/download/, () => pdfResponse()]]);
    await expect(readDecisionPdf("Tribunales Ambientales", url, {
      fetcher: scanned.fetcher,
      pdfReader: textReader(textLayerNotice([1, 2], 2) ?? "").reader,
    })).rejects.toThrow(/scan without a text layer/);

    const busy = fakeFetch([[/download/, () => pdfResponse()]]);
    await expect(readDecisionPdf("Tribunales Ambientales", url, {
      fetcher: busy.fetcher,
      pdfReader: async () => { throw new ExtractionBusyError(); },
    })).rejects.toMatchObject({ failure: "unavailable" });
  });

  it("refuses a PDF larger than the cap before reading it", async () => {
    const { fetcher } = fakeFetch([[/download/, () => new Response("%PDF-", { headers: { "content-length": String(64 * 1024 * 1024) } })]]);
    await expect(readDecisionPdf("Tribunales Ambientales", url, { fetcher, pdfReader: textReader("x").reader }))
      .rejects.toMatchObject({ failure: "bad_response" });
  });

  it("gets the text read_document would give from a real PDF", async () => {
    const { fetcher } = fakeFetch([[/download/, () => pdfResponse(tinyPdf("SE ACOGE EL RECLAMO"))]]);
    const text = await readDecisionPdf("Tribunales Tributarios y Aduaneros", url, {
      fetcher,
      pdfReader: async (load) => extractPdfTextForModel(await load()),
    });
    expect(text).toContain("SE ACOGE EL RECLAMO");
  });
});
