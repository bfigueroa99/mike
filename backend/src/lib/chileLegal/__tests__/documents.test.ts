import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import {
  chileEnvironmentalSource,
  chileNormDocumentId,
  chileNormSource,
  chileTcSource,
  chileTtaSource,
  clearDecisionPdfCache,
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
    expect(parseChileSourceId("cltta:GR-08-00084-2013")).toEqual({ kind: "tta", rit: "GR-08-00084-2013" });
    expect(parseChileSourceId("clamb:100310")).toEqual({ kind: "environmental", id: "100310" });
  });

  it("owns both prefixes but refuses malformed ids", () => {
    expect(isChileSourceDocumentId("clnorma:x")).toBe(true);
    expect(isChileSourceDocumentId("case:1")).toBe(false);
    expect(isChileSourceDocumentId("cltta:x")).toBe(true);
    expect(isChileSourceDocumentId("clamb:x")).toBe(true);
    for (const id of [
      "clnorma:0", "clnorma:12:art:", "clnorma:12:art:1/../2", "clnorma:12:art:_1", "cltc:abc", "cltc:01", "clnorma:12 ",
      // One decision, one id: only the canonical spelling is accepted.
      "cltta:gr-08-00084-2013", "cltta:GR 08 00084 2013", "cltta:GR-08-00084-2013/x", "clamb:0100310", "clamb:R-484-2024", "clamb:",
    ]) {
      expect(parseChileSourceId(id)).toBeNull();
    }
  });
});

describe("Chilean sources as documents", () => {
  it("reads an article whose number carries a letter, and reads it again by its id", () => {
    const part = { kind: "Artículo", name: "183-A", text: "Artículo 183-A.- Es trabajo en régimen de subcontratación.", repealed: false };
    const source = chileNormSource({ ...norm, idNorma: 207436, parts: [part] }, null, "183-A");
    expect(source?.text).toBe(part.text);
    expect(source?.document.title).toMatch(/artículo 183-A$/);
    const id = parseChileSourceId(source!.document.document_id);
    expect(id).toEqual({ kind: "norm", idNorma: 207436, article: "183 a" });
    expect(chileNormSource({ ...norm, parts: [part] }, null, "183 a")?.text).toBe(part.text);
  });

  it("says where each one sits when the norm carries several laws with that article", () => {
    // DFL 1 of 2000: its own artículo 1, and the Código Civil inside its artículo 2.
    const part = (text: string, within?: string) => ({ kind: "Artículo", name: "1", text, repealed: false, ...(within ? { within } : {}) });
    const several = { ...norm, parts: [part("Déjase sin efecto."), part("La ley es una declaración.", "2"), part("Las inscripciones.", "3")] };
    expect(chileNormSource(several, summary, "1")?.text).toBe(
      "[Artículo propio de esta norma]\nDéjase sin efecto.\n\n" +
        "[Dentro del artículo 2 de esta norma]\nLa ley es una declaración.\n\n" +
        "[Dentro del artículo 3 de esta norma]\nLas inscripciones.",
    );
    const one = { ...norm, parts: [part("La ley es una declaración.", "2")] };
    expect(chileNormSource(one, summary, "1")?.text).toBe("La ley es una declaración.");
  });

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
      reserveChecked: true,
    });
    expect(source.document).toMatchObject({
      document_id: "cltc:14217",
      title: "Tribunal Constitucional, Rol N° 14.217",
      type: "case",
    });
    expect(source.document.metadata).toContainEqual({ label: "Date", value: "2024-07-31", format: "date" });
  });

  describe("titles a Tribunal Constitucional decision with the year of its rol", () => {
    const decision = (text: string) => ({
      rol: "14217",
      text,
      pageCount: 36,
      fileName: "14217_STC_INA.pdf",
      date: "2024-07-31",
      proceeding: null,
      chamber: null,
      reserveChecked: true,
    });
    const real = JSON.parse(fixture("tc-decision.json")).data.results[0].content as string;

    it("takes the year from the decision's own heading, not from its date", () => {
      expect(chileTcSource(decision(real)).document.title).toBe("Tribunal Constitucional, Rol N° 14.217-2023");
    });

    it.each([
      ["a full stop and N°", "SENTENCIA\nRol N° 14.217-2023\n[31 de julio de 2024]", "Rol N° 14.217-2023"],
      ["no full stop", "Rol 14217-2023", "Rol N° 14.217-2023"],
      ["a two-digit year and the proceeding", "Rol N° 14.217-23 INA\nVISTOS:", "Rol N° 14.217-2023"],
      ["an en dash", "Rol 14.217–2023", "Rol N° 14.217-2023"],
      ["a plain dash before VISTOS", "Rol 14.217-2023\nVISTOS:", "Rol N° 14.217-2023"],
      ["a full stop after the year", "Rol N° 14.217-2023.\nVISTOS:", "Rol N° 14.217-2023"],
      ["a comma after the year", "Rol N° 14.217-2023, sentencia\nVISTOS:", "Rol N° 14.217-2023"],
      ["a semicolon after the year", "Rol N° 14.217-2023;\nVISTOS:", "Rol N° 14.217-2023"],
      ["the proceeding after a dash", "ROL N° 14.217-2023-INA\nVISTOS:", "Rol N° 14.217-2023"],
      ["the proceeding after a slash", "Rol N° 14.217-2023/INA\nVISTOS:", "Rol N° 14.217-2023"],
      ["parentheses", "(Rol N° 14.217-2023)\nVISTOS:", "Rol N° 14.217-2023"],
    ])("reads a heading with %s", (_case, text, title) => {
      expect(chileTcSource(decision(`TRIBUNAL CONSTITUCIONAL\n${text}`)).document.title).toBe(`Tribunal Constitucional, ${title}`);
    });

    it.each([
      ["no year in the heading", "TRIBUNAL CONSTITUCIONAL\nSentencia\nRol 14.217\n[31 de julio de 2024]"],
      ["only the lower court's rol", "TRIBUNAL CONSTITUCIONAL\nEN EL PROCESO ROL N° 242-2023 (PENAL)"],
      ["another decision's rol", "TRIBUNAL CONSTITUCIONAL\nRol 4.217-2018"],
      ["a longer number", "TRIBUNAL CONSTITUCIONAL\nRol 114.217-2023"],
      ["the rol only far down the text", `TRIBUNAL CONSTITUCIONAL\nVISTOS:\n${"considerando ".repeat(400)}\nRol 14.217-2023`],
      ["the rol only after VISTOS", "TRIBUNAL CONSTITUCIONAL\nSentencia\nVISTOS: en el Rol 14.217-2023 del tribunal"],
      ["the date after a dash", "TRIBUNAL CONSTITUCIONAL\nRol 14.217 - 31 de julio de 2024"],
      ["the date after N° and a dash", "TRIBUNAL CONSTITUCIONAL\nRol N° 14.217 - 31 de julio de 2024\nVISTOS:"],
      ["another rol after the dash", "TRIBUNAL CONSTITUCIONAL\nRol 14.217-20.720\nVISTOS:"],
      ["another rol without its full stop", "TRIBUNAL CONSTITUCIONAL\nRol 14.217-20720\nVISTOS:"],
      ["another rol after the dash and a comma", "TRIBUNAL CONSTITUCIONAL\nRol 14.217-20,720\nVISTOS:"],
      ["a date with slashes after the dash", "TRIBUNAL CONSTITUCIONAL\nRol N° 14.217-23/07/2024\nVISTOS:"],
      ["two years after the dash", "TRIBUNAL CONSTITUCIONAL\nRol 14.217-2023/2024\nVISTOS:"],
      ["a time after the dash", "TRIBUNAL CONSTITUCIONAL\nRol 14.217-20:30\nVISTOS:"],
      ["another rol after a semicolon", "TRIBUNAL CONSTITUCIONAL\nRol 14.217-20;720\nVISTOS:"],
      ["another rol after a full stop and a space", "TRIBUNAL CONSTITUCIONAL\nRol 14.217-20. 720\nVISTOS:"],
      ["another rol after a comma and a line break", "TRIBUNAL CONSTITUCIONAL\nRol 14.217-20,\n720\nVISTOS:"],
      ["a letter joined to the year", "TRIBUNAL CONSTITUCIONAL\nRol 14.217-20h\nVISTOS:"],
      ["a dated line below", "TRIBUNAL CONSTITUCIONAL\nRol N° 14.217\n– 31.07.2024"],
      ["a page number below", "TRIBUNAL CONSTITUCIONAL\nRol 14.217\n-\n12 -"],
      ["a two-digit year still to come", "TRIBUNAL CONSTITUCIONAL\nRol 14.217-99 INA"],
      ["a year before the court", "TRIBUNAL CONSTITUCIONAL\nRol 14.217-1931"],
      ["the same number with two years", "Corte Suprema Rol 14.217-2021\nTRIBUNAL CONSTITUCIONAL Rol 14.217-2023"],
      ["another rol after a space", "TRIBUNAL CONSTITUCIONAL\nRol 14.217-20 720\nVISTOS:"],
      ["another rol on the next line", "TRIBUNAL CONSTITUCIONAL\nRol 14.217-20\n720\nVISTOS:"],
      ["the day of a written date", "TRIBUNAL CONSTITUCIONAL\nRol 14.217-24 de julio de 2024\nVISTOS:"],
      ["the day of a date without «de»", "TRIBUNAL CONSTITUCIONAL\nRol 14.217-24 julio 2024\nVISTOS:"],
      ["an hour", "TRIBUNAL CONSTITUCIONAL\nRol 14.217-20 horas\nVISTOS:"],
      ["an hour in short", "TRIBUNAL CONSTITUCIONAL\nRol 14.217-20 hrs.\nVISTOS:"],
      ["an hour in a letter", "TRIBUNAL CONSTITUCIONAL\nRol 14.217-20 h\nVISTOS:"],
      ["an hour as «hs»", "TRIBUNAL CONSTITUCIONAL\nRol 14.217-20 hs.\nVISTOS:"],
      ["the day of a date with «sept»", "TRIBUNAL CONSTITUCIONAL\nRol 14.217-24-sept-2024\nVISTOS:"],
      ["a written date cut by a line break", "TRIBUNAL CONSTITUCIONAL\nRol 14.217-24\nde julio de 2024\nVISTOS:"],
      ["an hour cut by a line break", "TRIBUNAL CONSTITUCIONAL\nRol 14.217-20 \nhoras\nVISTOS:"],
      ["the day of a date with dashes", "TRIBUNAL CONSTITUCIONAL\nRol 14.217-24-jul-2024\nVISTOS:"],
      ["the day of a date with a month in capitals", "TRIBUNAL CONSTITUCIONAL\nRol 14.217-24-JULIO-2024\nVISTOS:"],
      ["a date without «de» cut by a line break", "TRIBUNAL CONSTITUCIONAL\nRol N° 14.217-24\njulio de 2024\nVISTOS:"],
      ["the day of a date after a comma", "TRIBUNAL CONSTITUCIONAL\nRol N° 14.217-24, julio 2024\nVISTOS:"],
      ["the day of a date with «del mes de»", "TRIBUNAL CONSTITUCIONAL\nRol N° 14.217-24 del mes de julio\nVISTOS:"],
      ["the day of a date with «del»", "TRIBUNAL CONSTITUCIONAL\nRol N° 14.217-24 del julio\nVISTOS:"],
      ["a year after a spaced dash", "TRIBUNAL CONSTITUCIONAL\nRol N° 14.217-24 - 2024\nVISTOS:"],
      ["a year after a spaced slash", "TRIBUNAL CONSTITUCIONAL\nRol N° 14.217-24 / 2024\nVISTOS:"],
      ["another rol after «y»", "TRIBUNAL CONSTITUCIONAL\nRol N° 14.217-20 y 720\nVISTOS:"],
      ["another rol after «a»", "TRIBUNAL CONSTITUCIONAL\nRol N° 14.217-20 a 720\nVISTOS:"],
      ["the day of a date after a comma and a written day", "TRIBUNAL CONSTITUCIONAL\nRol N° 14.217-24, 24 de julio de 2024\nVISTOS:"],
      ["another rol after «al»", "TRIBUNAL CONSTITUCIONAL\nRol N° 14.217-20 al 720\nVISTOS:"],
      ["another rol after «e»", "TRIBUNAL CONSTITUCIONAL\nRol N° 14.217-20 e 720\nVISTOS:"],
      ["another rol after «y» and a line break", "TRIBUNAL CONSTITUCIONAL\nRol N° 14.217-20 y\n720\nVISTOS:"],
      ["a year after a spaced dash and a line break", "TRIBUNAL CONSTITUCIONAL\nRol N° 14.217-24 -\n2024\nVISTOS:"],
      ["the day of a date after a spaced comma", "TRIBUNAL CONSTITUCIONAL\nRol N° 14.217-24 , julio 2024\nVISTOS:"],
      ["the day of a date after a comma and a line break", "TRIBUNAL CONSTITUCIONAL\nRol N° 14.217-24,\njulio de 2024\nVISTOS:"],
      ["a written date after a comma and a line break", "TRIBUNAL CONSTITUCIONAL\nRol N° 14.217-24,\nde julio de 2024\nVISTOS:"],
      ["a written date after a full stop and a line break", "TRIBUNAL CONSTITUCIONAL\nRol N° 14.217-24.\nDe Julio de 2024\nVISTOS:"],
      ["a month after a spaced dash", "TRIBUNAL CONSTITUCIONAL\nRol N° 14.217-24 - julio 2024\nVISTOS:"],
      ["a month between slashes after a space", "TRIBUNAL CONSTITUCIONAL\nRol N° 14.217-24 /julio/2024\nVISTOS:"],
      ["a date in parentheses", "TRIBUNAL CONSTITUCIONAL\nRol N° 14.217-24 (julio de 2024)\nVISTOS:"],
      ["a written date in parentheses", "TRIBUNAL CONSTITUCIONAL\nRol N° 14.217-24 (de julio de 2024)\nVISTOS:"],
      ["a date in square brackets", "TRIBUNAL CONSTITUCIONAL\nRol N° 14.217-24 [julio 2024]\nVISTOS:"],
      ["a date with dashes after «y»", "TRIBUNAL CONSTITUCIONAL\nRol N° 14.217-24 y 25-jul-2024\nVISTOS:"],
      ["a lower-case month below and a year long after", "TRIBUNAL CONSTITUCIONAL\nRol N° 14.217-05\njulio de 2024\nVISTOS:"],
      ["a lower-case month below and an earlier year", "TRIBUNAL CONSTITUCIONAL\nRol N° 14.217-25\njulio de 2024\nVISTOS:"],
      ["a lower-case month below two years later", "TRIBUNAL CONSTITUCIONAL\nRol N° 14.217-22\njulio de 2024\nVISTOS:"],
      ["the first day of a date after a comma and a line break", "TRIBUNAL CONSTITUCIONAL\nRol N° 14.217-24,\n1° de julio de 2024\nVISTOS:"],
      ["a date in figures after a comma", "TRIBUNAL CONSTITUCIONAL\nRol N° 14.217-24, 24.07.2024\nVISTOS:"],
    ])("does not invent a year with %s", (_case, text) => {
      expect(chileTcSource(decision(text)).document.title).toBe("Tribunal Constitucional, Rol N° 14.217");
    });

    it("does not read a year cut short where the heading ends", () => {
      // No VISTOS: the heading is the first 1,500 characters, and they end inside "2023".
      const before = "TRIBUNAL CONSTITUCIONAL\n";
      const rol = "Rol 14.217-20";
      const text = `${before}${"x".repeat(1_500 - before.length - rol.length - 1)}\n${rol}23\nSentencia`;
      expect(text.slice(0, 1_500).endsWith(rol)).toBe(true);
      expect(chileTcSource(decision(text)).document.title).toBe("Tribunal Constitucional, Rol N° 14.217");
    });

    it("still reads a year that ends right where the heading ends", () => {
      const before = "TRIBUNAL CONSTITUCIONAL\n";
      const rol = "Rol 14.217-2023";
      const text = `${before}${"x".repeat(1_500 - before.length - rol.length - 1)}\n${rol}\nSentencia`;
      expect(text.slice(0, 1_500).endsWith(rol)).toBe(true);
      expect(chileTcSource(decision(text)).document.title).toBe("Tribunal Constitucional, Rol N° 14.217-2023");
    });

    it.each([
      ["a two-digit year, a space and the proceeding", "Rol N° 14.217-23 INA\nVISTOS:"],
      ["the proceeding after a dash", "Rol N° 14.217-2023-INA\nVISTOS:"],
      ["a comma and a word", "Rol N° 14.217-2023, sentencia\nVISTOS:"],
      ["a four-digit year and a date below", "Rol N° 14.217-2023\n24 de julio de 2024\nVISTOS:"],
      ["a two-digit year and the city below", "Rol N° 14.217-23 INA\nSantiago, 24 de julio de 2024\nVISTOS:"],
      ["a two-digit year and a date below", "Rol N° 14.217-23\n24 de julio de 2024\nVISTOS:"],
      ["a two-digit year and a month below", "Rol N° 14.217-23\nMayo de 2024\nVISTOS:"],
      ["a two-digit year and a page number below", "Rol N° 14.217-23\n1\nSentencia\nVISTOS:"],
      ["a two-digit year and a four-figure line below", "Rol N° 14.217-23\n2024\nVISTOS:"],
      ["a comma and the judgment's date", "Rol N° 14.217-2023, 24 de julio de 2024\nVISTOS:"],
      ["a comma and a short judgment's date", "Rol N° 14.217-2023, 4 jul. 2024\nVISTOS:"],
      ["a two-digit year and a capitalised month below", "Rol N° 14.217-23\nJulio de 2024\nVISTOS:"],
      ["a two-digit year, a space and a lower-case word", "Rol N° 14.217-23 inaplicabilidad\nVISTOS:"],
      ["another whole rol after «y»", "Rol N° 14.217-23 y 14.218-23\nVISTOS:"],
      ["a comma and the first day of the month", "Rol N° 14.217-2023, 1° de julio de 2024\nVISTOS:"],
      ["a semicolon and the judgment's date", "Rol N° 14.217-2023; 24 de julio de 2024\nVISTOS:"],
      ["a semicolon and the first day of the month with «º»", "Rol N° 14.217-2023; 1º de julio de 2024\nVISTOS:"],
      ["a comma and the first day of the month with «o»", "Rol N° 14.217-2023, 1o de julio de 2024\nVISTOS:"],
      ["another whole rol with an en dash after «y»", "Rol N° 14.217-23 y 14.218–23\nVISTOS:"],
      ["a full stop and a capitalised month below", "Rol N° 14.217-23.\nJulio de 2024\nVISTOS:"],
      ["a comma and a capitalised month below", "Rol N° 14.217-23,\nJulio de 2024\nVISTOS:"],
      ["a comma, a line break and the first day of the month", "Rol N° 14.217-2023,\n1° de julio de 2024\nVISTOS:"],
      ["a full stop and the judgment's date", "Rol N° 14.217-2023. 24 de julio de 2024\nVISTOS:"],
      ["a comma and the judgment's date in figures", "Rol N° 14.217-2023, 24.07.2024\nVISTOS:"],
      ["a two-digit year and a lower-case month below", "Rol N° 14.217-23\nmayo de 2024\nVISTOS:"],
      ["a figure in brackets", "Rol N° 14.217-23 (1)\nVISTOS:"],
      ["another whole rol in brackets", "Rol N° 14.217-23 (14.218-23 acumulado)\nVISTOS:"],
    ])("keeps the year with %s", (_case, text) => {
      expect(chileTcSource(decision(`TRIBUNAL CONSTITUCIONAL\n${text}`)).document.title).toBe("Tribunal Constitucional, Rol N° 14.217-2023");
    });

    it("keeps the id without the year", () => {
      expect(chileTcSource(decision(real)).document.document_id).toBe("cltc:14217");
    });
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

describe("court decisions as documents", () => {
  it("builds tax, customs and environmental decisions as cases linked to their PDFs", () => {
    const tta = chileTtaSource({
      rit: "GR-08-00084-2013",
      court: "Tribunal de la Araucanía",
      date: "2014-11-25",
      agency: "Servicio de Impuestos Internos",
      procedure: "Procedimiento General de Reclamaciones",
      subject: null,
      labels: null,
      summary: null,
      text: "SENTENCIA DEFINITIVA.",
      url: "https://ojv.tta.cl/api/sentencias/download/ekHABfe0yR4%3D",
    });
    expect(tta).toEqual({
      text: "SENTENCIA DEFINITIVA.",
      document: {
        document_id: "cltta:GR-08-00084-2013",
        title: "Tribunal Tributario y Aduanero, RIT GR-08-00084-2013",
        type: "case",
        metadata: [
          { label: "Court", value: "Tribunal de la Araucanía" },
          { label: "Date", value: "2014-11-25", format: "date" },
          { label: "Agency", value: "Servicio de Impuestos Internos" },
          { label: "Proceeding", value: "Procedimiento General de Reclamaciones" },
          { label: "Source", value: "Tribunales Tributarios y Aduaneros" },
        ],
        actions: [{ type: "link", url: "https://ojv.tta.cl/api/sentencias/download/ekHABfe0yR4%3D" }],
        subdocuments: [{ document_id: "cltta:GR-08-00084-2013:text", title: "Tribunal Tributario y Aduanero, RIT GR-08-00084-2013", type: "html" }],
      },
    });
    const environmental = chileEnvironmentalSource({
      id: "100310",
      court: "2TA",
      courtName: "Segundo Tribunal Ambiental",
      rol: "R-484-2024",
      date: "2026-09-28",
      project: "Proyecto de ejemplo",
      descriptors: null,
      text: "VISTOS:",
      url: "https://www.buscadorambiental.cl/buscador-api/file/view/jurisprudencia/S2TA%20Rol%20N%C2%B0%20R-484-2024?id=100310",
    });
    expect(environmental.document).toMatchObject({
      document_id: "clamb:100310",
      title: "Segundo Tribunal Ambiental, Rol N° R-484-2024",
      type: "case",
      subdocuments: [{ document_id: "clamb:100310:text" }],
    });
  });

  it("reads an environmental decision again by its id, for the panel", async () => {
    clearDecisionPdfCache();
    const fetcher: ChileLegalFetch = vi.fn(async (url: string) => {
      if (url.includes("/jurisprudencias/get?id=100310")) return new Response(fixture("ambiental-get.json"));
      if (url.includes("/file/view/jurisprudencia/")) return new Response("%PDF-1.4\n");
      throw new Error(`unexpected request ${url}`);
    });
    const source = await fetchChileSource(
      { kind: "environmental", id: "100310" },
      { fetcher, pdfReader: async (load) => { await load(); return "VISTOS: el reclamo."; } },
    );
    expect(source?.text).toBe("VISTOS: el reclamo.");
    expect(source?.document.document_id).toBe("clamb:100310");
  });
});
