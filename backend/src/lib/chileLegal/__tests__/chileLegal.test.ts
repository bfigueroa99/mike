import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import {
  ChileLegalSourceError,
  fetchChileanNormText,
  fetchTcDecision,
  citedArticle,
  findArticle,
  normPlainText,
  parseLeyChileXml,
  searchChileanNorms,
  searchTcDecisions,
  tcRolNumber,
  wellKnownNormsFor,
  type ChileLegalFetch,
} from "..";
import { bcnTextQuery, buildNormSearchQuery, chileNormLabel, normNumber } from "../bcn";
import { fetchSourceText } from "../http";
import { articleKey } from "../leychile";

const fixture = (name: string) =>
  readFileSync(join(__dirname, "fixtures", name), "utf8");

function fakeFetch(routes: Array<[RegExp, () => Response]>) {
  const calls: string[] = [];
  const fetcher: ChileLegalFetch = vi.fn(async (url: string) => {
    calls.push(url);
    const route = routes.find(([pattern]) => pattern.test(url));
    if (!route) throw new Error(`unexpected request ${url}`);
    return route[1]();
  });
  return { fetcher, calls };
}

const json = (body: string, status = 200) =>
  new Response(body, { status, headers: { "content-type": "application/json" } });

describe("citedArticle", () => {
  it("leaves alone what is only an article", () => {
    for (const article of ["1545", "2 bis", "183-A", "183 A", "19 ter", "primero transitorio", "décimo noveno", "único", "N° 3", ""]) {
      expect(citedArticle(article)).toBeNull();
    }
    expect(citedArticle("183-A bis, letra c)")).toBe("183-a bis");
    expect(citedArticle("segundo transitorio, inciso final")).toBe("segundo transitorio");
  });

  it("does not take a transitory or a bis article for the permanent one", () => {
    for (const article of ["1 de las disposiciones transitorias", "1, transitorio", "1 (transitorio)"]) {
      expect(citedArticle(article)).toBe("1 transitorio");
    }
    for (const article of ["2 (bis)", "2, bis"]) expect(citedArticle(article)).toBeNull();
  });
});

describe("BCN legislation search", () => {
  it("quotes each search word and folds accents into an alternative", () => {
    expect(bcnTextQuery("Protección de los consumidores")).toBe(
      '("protección" OR "proteccion") AND "consumidores"',
    );
  });

  it("drops everything that could leave the quoted term", () => {
    const text = bcnTextQuery(`x' } ; DROP "graph" <http://evil> consumidor`);
    expect(text).toBe('"drop" AND "graph" AND "http" AND "evil" AND "consumidor"');
    const sparql = buildNormSearchQuery({ query: `a'b"c}{ consumidor`, number: `1'9}4` });
    expect(sparql).toContain(`bif:contains '"consumidor"'`);
    expect(sparql).toContain('FILTER(STR(?num) = "1")');
    expect(sparql).not.toMatch(/[}{]\s*;/);
  });

  it("normalizes a norm number and refuses an empty search", () => {
    expect(normNumber("N° 19.496")).toBe("19496");
    expect(normNumber("sin número")).toBeNull();
    expect(buildNormSearchQuery({ query: "de la" })).toBeNull();
  });

  it("does not read a norm's year as part of its number", () => {
    for (const written of ["430 de 1991", "430, de 1991", "430/1991", "N° 430 del año 1991"]) {
      expect(normNumber(written)).toBe("430");
    }
    expect(normNumber("1991")).toBe("1991");
  });

  it("searches by its number a law the words open by naming", () => {
    for (const query of ["Ley 19.496", "ley N° 19496", "Ley No. 19.496", "ley nro. 19.496", "Ley 19 496", "Ley 19,496", "la Ley Nº 19.496, de protección de los consumidores"]) {
      const sparql = buildNormSearchQuery({ query });
      expect(sparql).toContain('FILTER(STR(?num) = "19496")');
      expect(sparql).toContain("/recurso/cl/ley/");
      expect(sparql).not.toContain("bif:contains");
    }
    expect(buildNormSearchQuery({ query: "D.L. 824 de 1974" })).toContain("/recurso/cl/dl/");
    expect(buildNormSearchQuery({ query: "Ley 19.496", type: "ley" })).toContain('= "19496"');
    // The words of a norm that is about another one, and what the caller already narrowed.
    expect(buildNormSearchQuery({ query: "modifica la ley 19.496" })).toContain("bif:contains");
    expect(buildNormSearchQuery({ query: "ley 19496", type: "decreto" })).toContain("bif:contains");
    expect(buildNormSearchQuery({ query: "ley 19496", number: 20 })).toContain('= "20"');
  });

  it.each([
    ["DFL N° 1 de 2005", "1", "dfl", "2005"],
    ["D.F.L. 1 de 2005, del Ministerio de Salud", "1", "dfl", "2005"],
    ["decreto con fuerza de ley 1/2005", "1", "dfl", "2005"],
    ["Decreto Supremo N° 430 de 1991", "430", "dto", "1991"],
    ["D.S. 430 del año 1991", "430", "dto", "1991"],
    ["decreto 1.234 de 2010", "1234", "dto", "2010"],
    ["Resolución Exenta N° 74 de 2017", "74", "res", "2017"],
    ["Resolución Exenta SII N° 74 de 2017", "74", "res", "2017"],
    ["Res. Ex. N° 74 de 2017", "74", "res", "2017"],
    ["Resolución N° 74 exenta de 2017", "74", "res", "2017"],
    ["DFL-1 de 2005", "1", "dfl", "2005"],
    ["DFL 1 de 1° de septiembre de 2005", "1", "dfl", "2005"],
    ["Resolución N° 74 del 30 de junio de 2017", "74", "res", "2017"],
    ["Decreto 430 de fecha 28 de septiembre de 1991", "430", "dto", "1991"],
    ["DFL N° 1, del Ministerio de Salud, de 2005", "1", "dfl", "2005"],
    ["Decreto Supremo MOP N° 900 de 1996", "900", "dto", "1996"],
    ["DFL MOP N° 164 de 1991", "164", "dfl", "1991"],
    ["DFL 1-2005", "1", "dfl", "2005"],
    ["Decreto Supremo N° 430, de 28 de septiembre de 1991", "430", "dto", "1991"],
    ["Decreto N° 40 del 30.10.2012", "40", "dto", "2012"],
    ["Decreto N° 40, del 30/10/2012", "40", "dto", "2012"],
    ["Decreto Supremo N° 40 de fecha 30-10-2012, del Ministerio del Medio Ambiente", "40", "dto", "2012"],
    ["Resolución Exenta N° 74, 2017", "74", "res", "2017"],
    ["DFL N° 1 (D.O. 24.04.2006)", "1", "dfl", "2006"],
    ["Decreto N° 40, año 2012", "40", "dto", "2012"],
    ["DFL N° 1, publicado el 24.04.2006", "1", "dfl", "2006"],
    ["Resolución N° 74, 2017 que aprueba las bases", "74", "res", "2017"],
    ["Resolución N° 74, 2017 sobre plazos", "74", "res", "2017"],
    ["Decreto N° 40, 2012 del Ministerio del Medio Ambiente", "40", "dto", "2012"],
    ["Decreto N° 40 (2012)", "40", "dto", "2012"],
    ["Decreto N° 40 2012", "40", "dto", "2012"],
    ["Decreto N° 40 – 2012", "40", "dto", "2012"],
    ["Decreto N° 40 del 30 octubre 2012", "40", "dto", "2012"],
    ["Decreto N° 40 del 30. 10. 2012", "40", "dto", "2012"],
    ["Decreto N° 40 del 30.10.12", "40", "dto", "2012"],
    ["Decreto Supremo N° 594 del 15/09/99", "594", "dto", "1999"],
    ["D.S. (MMA) N° 40, 2012", "40", "dto", "2012"],
    ["Decreto Ex. N° 40, 2012", "40", "dto", "2012"],
    ["Decreto N° 40, vigente, de 2012", "40", "dto", "2012"],
    ["Decreto N° 40, 2012, modificado el 05.05.2015", "40", "dto", "2012"],
  ])("searches «%s» by its number, kind and year", (query, number, segment, year) => {
    const sparql = buildNormSearchQuery({ query });
    expect(sparql).toContain(`FILTER(STR(?num) = "${number}")`);
    expect(sparql).toContain(`/recurso/cl/${segment}/`);
    expect(sparql).toContain(`IN ("${year}", "${Number(year) + 1}")`);
    expect(sparql).not.toContain("bif:contains");
  });

  it("narrows by year only the norms whose number repeats", () => {
    expect(buildNormSearchQuery({ number: "1 de 2005", type: "dfl" })).toContain('IN ("2005", "2006")');
    expect(buildNormSearchQuery({ number: "430/1991" })).toContain('IN ("1991", "1992")');
    for (const args of [{ query: "Ley 19.496 de 1997" }, { query: "decreto ley 824 de 1974" }, { number: "19496 de 1997", type: "ley" as const }, { query: "DFL 1" }, { number: 1991 }]) {
      expect(buildNormSearchQuery(args)).not.toContain("SUBSTR");
    }
    // The year of another norm.
    expect(buildNormSearchQuery({ query: "decreto 430 que modifica el decreto 1 de 1990" })).not.toContain("SUBSTR");
    expect(buildNormSearchQuery({ query: "DFL 1, texto refundido del Código del Trabajo de 2003" })).not.toContain("SUBSTR");
    for (const other of ["y D.S. N° 5, 2015", "mod. por D.S. N° 5, 2015", "y los decretos N° 5, 2015", "Circular N° 5, 2015", "circular 5 de 2015", "D.S. N° 63 de 2014"]) {
      expect(buildNormSearchQuery({ query: `Decreto N° 40, ${other}` })).not.toContain("SUBSTR");
    }
    // The year in which it was changed.
    for (const change of ["modificado", "derogado", "abrogado", "reemplazado", "sustituido", "actualizado", "rectificado", "reformado", "enmendado", "complementado", "prorrogado", "dejado sin efecto", "mod.", "vigente desde"]) {
      for (const date of ["05.05.2015", "5/5/2015", "5 de mayo de 2015"]) {
        expect(buildNormSearchQuery({ query: `Decreto N° 40, ${change} el ${date}` })).not.toContain("SUBSTR");
      }
    }
    // An amount, an article, or the number itself.
    for (const query of ["Decreto N° 40, 2000 UTM", "Decreto N° 40, 2000 (UTM)", "Decreto N° 40, 2000,5 UTM", "Decreto N° 40, 2000-3000 UTM", "Decreto N° 40, 2000 y 3000 UTM", "Decreto N° 40, multa de 2000 UTM", "Decreto N° 40, 12 cuotas de 20 UTM", "Decreto N° 40, 30 días 2015", "Decreto N° 40 artículo 12", "Decreto N° 40 título 10", "Resolución Exenta N° 12005", "Decreto N° 40 deroga 95 de 2001"]) {
      expect(buildNormSearchQuery({ query })).not.toContain("SUBSTR");
    }
    expect(buildNormSearchQuery({ number: 12012 })).not.toContain("SUBSTR");
    // Words that only start like a kind of norm.
    expect(buildNormSearchQuery({ query: "decreto supremo que aprueba el reglamento 430" })).toContain("bif:contains");
  });

  it("reads the kind and the year wherever the search gives them", () => {
    for (const args of [
      { query: "DFL N° 1 de 2005", number: "1", type: "dfl" as const },
      { number: "DFL 1 de 2005" },
      { number: "1 de 2005, del Ministerio de Salud", type: "dfl" as const },
      { number: "1-2005", type: "dfl" as const },
      { number: "1 (2005)", type: "dfl" as const },
      // Where the two disagree, the number was given on purpose.
      { query: "DFL 1 de 1990", number: "1 de 2005", type: "dfl" as const },
    ]) {
      const sparql = buildNormSearchQuery(args);
      expect(sparql).toContain('FILTER(STR(?num) = "1")');
      expect(sparql).toContain("/recurso/cl/dfl/");
      expect(sparql).toContain('IN ("2005", "2006")');
      expect(sparql).not.toContain("bif:contains");
    }
    for (const number of ["Ley 19.496 de 1997", "Decreto Ley 824 de 1974"]) {
      expect(buildNormSearchQuery({ number })).not.toContain("SUBSTR");
    }
    // The query names another norm, or a kind that is not the one asked for.
    expect(buildNormSearchQuery({ query: "DFL 1 de 2005", number: 20 })).not.toContain("SUBSTR");
    expect(buildNormSearchQuery({ query: "DFL 1 de 2005", type: "ley" })).toContain("bif:contains");
    expect(buildNormSearchQuery({ query: "DFL 1 de 2005", type: "decreto" })).not.toContain("SUBSTR");
  });

  it("puts the year asked for ahead of the next one", async () => {
    const row = (code: number, date: string) => ({ code: { value: String(code) }, t: { value: "FIJA TEXTO" }, d: { value: date } });
    const fetcher = async () => json(JSON.stringify({ results: { bindings: [row(1, "2006-03-01"), row(2, "2005-02-01"), row(3, "2005-11-01")] } }));
    const found = await searchChileanNorms({ query: "DFL 1 de 2005" }, { fetcher });
    expect(found.map((norm) => norm.idNorma)).toEqual([3, 2, 1]);
    // Twelve of that year do not hide one published in the next.
    const many = async () => json(JSON.stringify({ results: { bindings: [...Array.from({ length: 12 }, (_, i) => row(i + 10, "2005-02-01")), row(1, "2006-04-24")] } }));
    expect((await searchChileanNorms({ query: "DFL 1 de 2005" }, { fetcher: many })).at(-1)?.idNorma).toBe(1);
    expect(await searchChileanNorms({ query: "DFL 1 de 2005", limit: 5 }, { fetcher: many })).toHaveLength(5);
  });

  it("looks again without the year when the year finds nothing", async () => {
    const asked: string[] = [];
    const answers = (rows: unknown[][]) => async (url: string) => {
      asked.push(new URL(url).searchParams.get("query") ?? "");
      return json(JSON.stringify({ results: { bindings: rows.shift() ?? [] } }));
    };
    const row = { code: { value: "99" }, t: { value: "FIJA TEXTO REFUNDIDO" } };
    await expect(searchChileanNorms({ query: "DFL 1 de 2005" }, { fetcher: answers([[], [row]]) })).resolves.toMatchObject([{ idNorma: 99 }]);
    expect(asked.map((query) => query.includes("SUBSTR"))).toEqual([true, false]);
    asked.length = 0;
    await searchChileanNorms({ query: "DFL 1 de 2005" }, { fetcher: answers([[row]]) });
    await searchChileanNorms({ query: "Ley 19.496" }, { fetcher: answers([[]]) });
    expect(asked).toHaveLength(2);
  });

  it("narrows by type with a fixed URI prefix", () => {
    expect(buildNormSearchQuery({ number: 19496, type: "ley" })).toContain(
      'STRSTARTS(STR(?s), "http://datos.bcn.cl/recurso/cl/ley/")',
    );
  });

  it("deduplicates norms, drops unusable rows and ranks an exact title first", async () => {
    const { fetcher, calls } = fakeFetch([[/datos\.bcn\.cl\/sparql/, () => json(fixture("bcn-search.json"))]]);
    const norms = await searchChileanNorms({ query: "codigo penal", type: "codigo" }, { fetcher });
    expect(calls[0]).toMatch(/^https:\/\/datos\.bcn\.cl\/sparql\?query=/);
    expect(norms.map((norm) => norm.idNorma)).toEqual([1984, 220055]);
    expect(norms[0]).toMatchObject({
      title: "CODIGO PENAL",
      label: null,
      type: "Código",
      publishDate: "1874-11-12",
      url: "https://www.bcn.cl/leychile/navegar?idNorma=1984",
    });
    expect(norms[1]).toMatchObject({ label: "Ley N° 19.927", type: "Ley", number: "19927" });
  });

  it("writes a ley and a decreto ley the way they are cited in Chile", () => {
    expect(chileNormLabel("Ley 19496")).toBe("Ley N° 19.496");
    expect(chileNormLabel("Ley 20393")).toBe("Ley N° 20.393");
    expect(chileNormLabel("Ley 18")).toBe("Ley N° 18");
    expect(chileNormLabel("Decreto Ley 3500")).toBe("Decreto Ley N° 3.500");
    expect(chileNormLabel("Ley N° 19.496")).toBe("Ley N° 19.496");
    // Other names stay as BCN writes them: their numbers repeat and are cited in several ways.
    expect(chileNormLabel("Decreto 430")).toBe("Decreto 430");
    expect(chileNormLabel("Código Penal")).toBe("Código Penal");
    expect(chileNormLabel("Ley de Presupuestos 2024")).toBe("Ley de Presupuestos 2024");
  });

  it("puts a named code first, labelled with its common name", async () => {
    const { fetcher, calls } = fakeFetch([[/datos\.bcn\.cl\/sparql/, () => json(fixture("bcn-search.json"))]]);
    const norms = await searchChileanNorms({ query: "Código Penal" }, { fetcher });
    expect(norms[0]).toMatchObject({ idNorma: 1984, label: "Código Penal" });
    expect(calls).toHaveLength(1);
  });

  it("recognizes the common names of the codes", () => {
    expect(wellKnownNormsFor("código civil").map((norm) => norm.idNorma)).toEqual([172986]);
    expect(wellKnownNormsFor("artículo 160 del Código del Trabajo").map((norm) => norm.idNorma)).toEqual([207436]);
    expect(wellKnownNormsFor("CPC").map((norm) => norm.idNorma)).toEqual([22740]);
    expect(wellKnownNormsFor("contrato de arriendo")).toEqual([]);
  });

  it("keeps naming a code when the words that follow start with de", () => {
    expect(wellKnownNormsFor("código del trabajo despido injustificado").map((norm) => norm.idNorma)).toEqual([207436]);
    expect(wellKnownNormsFor("código civil derecho de propiedad").map((norm) => norm.idNorma)).toEqual([172986]);
  });

  it("does not take the forming of a company for the Constitution", () => {
    const ids = (query: string) => wellKnownNormsFor(query).map((norm) => norm.idNorma);
    expect(ids("constitución de sociedades")).toEqual([]);
    expect(ids("escritura de constitución")).toEqual([]);
    for (const query of ["artículo 19 N° 21 constitución", "constitución del año 1980", "Constitución", "constitución de 1980", "Constitución de la República", "constitución artículo 19", "artículo 19 de la Constitución"]) {
      expect(ids(query)).toEqual([242302]);
    }
  });

  it("gives what the search found when the second query, for the code, fails", async () => {
    const answers = (rows: unknown[]) => {
      let calls = 0;
      return async () => (calls++ === 0 ? new Response(JSON.stringify({ results: { bindings: rows } })) : new Response("", { status: 503 }));
    };
    const row = { code: { value: "99" }, t: { value: "MODIFICA EL CODIGO CIVIL" } };
    await expect(searchChileanNorms({ query: "código civil" }, { fetcher: answers([row]) })).resolves.toMatchObject([{ idNorma: 99 }]);
    await expect(searchChileanNorms({ query: "código civil" }, { fetcher: answers([]) })).rejects.toMatchObject({ failure: "unavailable" });
  });
});

describe("Ley Chile norm text", () => {
  const norm = parseLeyChileXml(fixture("leychile-norma.xml"), 172986);

  it("reads the title, common names, version and parts in document order", () => {
    expect(norm.title).toBe("FIJA TEXTO REFUNDIDO, COORDINADO Y SISTEMATIZADO DEL CODIGO CIVIL");
    expect(norm.commonNames).toEqual(["CODIGO CIVIL"]);
    expect(norm.versionDate).toBe("2024-03-01");
    expect(norm.repealed).toBe(false);
    expect(norm.parts.map((part) => [part.kind, part.name])).toEqual([
      [null, null],
      ["Título", null],
      ["Artículo", "1"],
      ["Artículo", "2"],
      ["Artículo", "1545"],
      ["Artículo", null],
    ]);
    expect(norm.parts[3].repealed).toBe(true);
    expect(normPlainText(norm)).toContain("Texto de prueba & entidad.");
  });

  it("finds an article by its name or by its own heading", () => {
    expect(findArticle(norm, "1545")[0].text).toMatch(/^Art\. 1545\. Todo contrato/);
    expect(findArticle(norm, "artículo 1.545°")[0].name).toBe("1545");
    expect(findArticle(norm, "2 bis")[0].text).toMatch(/^Artículo 2 bis/);
    expect(findArticle(norm, "154")).toEqual([]);
    expect(articleKey("Art. 1°")).toBe("1");
  });

  describe("on a real response (Ley 20.393, idNorma 1008668)", () => {
    // Taken from www.leychile.cl/Consulta/obtxml?opt=7&idNorma=1008668 on
    // 2026-12-22, with only the spaces at line ends removed (git diff
    // --check); the parser drops those anyway. It nests artículos inside
    // párrafos inside títulos inside the "Doble Articulado" of Artículo
    // Primero, and its names come entity-encoded and padded ("11 BIS",
    // "&#160;").
    const real = parseLeyChileXml(fixture("leychile-ley-20393.xml"), 1008668);
    const outline = real.parts.map((part) => [part.kind, part.name]);
    // Ley Chile wraps lines inside sentences.
    const flat = (part: { text: string } | undefined) => part?.text.replace(/\s+/g, " ");

    it("reads the metadata", () => {
      expect(real.title).toBe("ESTABLECE LA RESPONSABILIDAD PENAL DE LAS PERSONAS JURÍDICAS EN LOS DELITOS QUE INDICA");
      expect(real.commonNames).toEqual([]);
      expect(real.versionDate).toBe("2023-08-17");
      expect(real.repealed).toBe(false);
      expect(real.parts.some((part) => part.repealed)).toBe(false);
    });

    it("keeps títulos, párrafos and artículos in document order whatever the nesting", () => {
      const kinds = new Set(real.parts.map((part) => part.kind));
      expect(kinds).toEqual(new Set([null, "Artículo", "Título", "Párrafo"]));
      expect(outline.slice(0, 8)).toEqual([
        [null, null],
        ["Artículo", "PRIMERO"],
        ["Artículo", "1"],
        ["Artículo", "2"],
        ["Título", null],
        ["Párrafo", null],
        ["Artículo", "3"],
        ["Artículo", "4"],
      ]);
      expect(real.parts[4].text).toMatch(/^TÍTULO I\s+Responsabilidad Penal de las Personas Jurídicas$/);
      expect(flat(real.parts[5])).toMatch(/^1\.- De la atribución de responsabilidad penal/);
      expect(real.parts.filter((part) => part.kind === "Título").map((part) => part.text.split(/\s+/).slice(0, 2).join(" "))).toEqual([
        "TÍTULO I",
        "TÍTULO II",
        "TÍTULO III",
      ]);
      expect(real.parts.filter((part) => part.kind === "Párrafo")).toHaveLength(8);
      expect(outline.slice(-3)).toEqual([
        ["Artículo", "SEGUNDO"],
        ["Artículo", "TERCERO"],
        [null, null],
      ]);
      expect(flat(real.parts.at(-1))).toMatch(/Subsecretaria de Hacienda\.$/);
      expect(real.parts.every((part) => part.text === part.text.trim() && part.text !== "")).toBe(true);
    });

    it("finds an article nested in a párrafo of a título", () => {
      const found = findArticle(real, "3");
      expect(found).toHaveLength(1);
      expect(flat(found[0])).toMatch(/^Artículo 3°\.- Presupuestos de la responsabilidad penal\./);
      expect(flat(findArticle(real, "Art. 19°")[0])).toMatch(/^Artículo 19\.- Extinción de la responsabilidad penal\./);
      expect(flat(findArticle(real, "1")[0])).toMatch(/^"Artículo 1°\.- Contenido de la ley\./);
    });

    it("finds articles whose names carry bis, quáter or an ordinal", () => {
      expect(flat(findArticle(real, "11 bis")[0])).toMatch(/^Artículo 11 bis\.- Supervisión de la persona jurídica\./);
      expect(flat(findArticle(real, "artículo 17 quáter")[0])).toMatch(/^Artículo 17 quáter\.- Ejecución de la supervisión/);
      expect(findArticle(real, "17 quater")[0].name).toBe("17 QUÁTER");
      expect(flat(findArticle(real, "primero")[0])).toMatch(/^Artículo Primero\.- Apruébase la siguiente ley/);
      expect(findArticle(real, "17")).toHaveLength(1);
      expect(findArticle(real, "30")).toEqual([]);
    });
  });

  // The part's name is what Ley Chile gives; an empty one leaves only the heading.
  const article = (name: string, text: string, inner = "") =>
    `<EstructuraFuncional tipoParte="Artículo"><Texto>${text}</Texto><Metadatos><NombreParte presente="si">${name}</NombreParte></Metadatos><EstructurasFuncionales>${inner}</EstructurasFuncionales></EstructuraFuncional>`;
  const normOf = (body: string) =>
    parseLeyChileXml(`<Norma derogado="no derogado"><EstructurasFuncionales>${body}</EstructurasFuncionales></Norma>`, 207436);

  it("finds an article whose number carries a letter, however it is written", () => {
    const labour = normOf(article("183", "Artículo 183.- Uno.") + article("183-A", "Artículo 183-A.- Es trabajo en régimen de subcontratación."));
    for (const written of ["183-A", "183 a", "Art. 183–A", "artículo 183-a"]) {
      expect(findArticle(labour, written).map((part) => part.name)).toEqual(["183-A"]);
    }
    expect(findArticle(labour, "183").map((part) => part.name)).toEqual(["183"]);
  });

  it("does not take a longer number for the one asked when only the heading names it", () => {
    const unnamed = normOf(article("", "Artículo 1 bis.- Otro.") + article("", "Artículo 183-A.- Otro.") + article("", "Artículo 1.545.- Todo contrato."));
    expect(findArticle(unnamed, "1")).toEqual([]);
    expect(findArticle(unnamed, "183")).toEqual([]);
    expect(findArticle(unnamed, "1 bis")).toHaveLength(1);
    expect(findArticle(unnamed, "183-A")).toHaveLength(1);
    expect(findArticle(unnamed, "1545")).toHaveLength(1);
    const headed = normOf(article("", "Artículo 5°.-A todo evento.") + article("", "ARTÍCULO ÚNICO.- Texto."));
    expect(findArticle(headed, "5")).toHaveLength(1);
    expect(findArticle(headed, "único")).toHaveLength(1);
  });

  it.each([
    ["Artículo 1° bis.- x", "1 bis", "1"],
    ["Artículo 1° transitorio.- x", "1 transitorio", "1"],
    ["Artículo 183 A.- x", "183-A", "183"],
    ["Artículo 183–A bis.- x", "183-A bis", "183-A"],
    ["Artículo 5 undecies.- x", "5 undecies", "5"],
    ["Artículo 152 quáter O bis.- x", "152 quáter O bis", "152 quáter"],
    ["Artículo 5-El que x", "5", "5 el"],
    ["Artículo segundo transitorio.- x", "segundo transitorio", "segundo"],
    ["Artículo décimo tercero.- x", "décimo tercero", "décimo"],
  ])("reads the heading %s as %s and not as %s", (text, is, isNot) => {
    const headed = normOf(article("", text));
    expect(findArticle(headed, is)).toHaveLength(1);
    expect(findArticle(headed, isNot)).toEqual([]);
  });

  it("does not answer with an article the norm quotes from another law", () => {
    expect(findArticle(normOf(article("", "“Artículo 5°.- insertado.")), "5")).toEqual([]);
  });

  it("says inside which article a law carried by the norm sits", () => {
    expect(normOf(article("1", "Artículo 1.- Déjase.") + article("2", "Artículo 2.- Fíjase.", article("1", "Art. 1. La ley."))).parts).toEqual([
      expect.not.objectContaining({ within: expect.anything() }),
      expect.not.objectContaining({ within: expect.anything() }),
      expect.objectContaining({ name: "1", within: "2" }),
    ]);
    // The nearest one: the article of the carried law, not of the norm.
    const deep = normOf(article("2", "Dos.", article("5", "Cinco.", article("1", "Uno."))));
    expect(findArticle(deep, "1")[0].within).toBe("5");
  });

  it("finds only artículos when a título or libro carries the same name", () => {
    // Ley 20.393 leaves its títulos and párrafos unnamed; other norms name a
    // Libro or Título "PRIMERO" or "I", which must not answer for an article.
    const named = {
      ...norm,
      parts: [
        { kind: "Libro", name: "PRIMERO", text: "LIBRO PRIMERO De las personas", repealed: false },
        { kind: "Título", name: "I", text: "TÍTULO I De las personas", repealed: false },
        { kind: "Artículo", name: "PRIMERO", text: "Artículo primero.- Texto.", repealed: false },
        { kind: "Artículo", name: "1", text: "Artículo 1°.- Texto.", repealed: false },
      ],
    };
    expect(findArticle(named, "primero").map((part) => part.kind)).toEqual(["Artículo"]);
    expect(findArticle(named, "I")).toEqual([]);
  });

  it("refuses a document that is not a norm", () => {
    expect(() => parseLeyChileXml("<html><body>Error</body></html>", 1)).toThrow(ChileLegalSourceError);
  });

  it("reports a refusal without passing on the source's own page", async () => {
    const { fetcher } = fakeFetch([[/leychile\.cl/, () => new Response("<html>CloudFront secret page</html>", { status: 401 })]]);
    const error = await fetchChileanNormText(172986, { fetcher }).catch((caught: unknown) => caught);
    expect(error).toBeInstanceOf(ChileLegalSourceError);
    expect(error).toMatchObject({ source: "Ley Chile", failure: "unavailable" });
    expect((error as Error).message).not.toContain("CloudFront");
  });

  it("reports rate limiting and a missing norm id distinctly", async () => {
    const { fetcher } = fakeFetch([[/leychile\.cl/, () => new Response("", { status: 429 })]]);
    await expect(fetchChileanNormText(1, { fetcher })).rejects.toMatchObject({ failure: "rate_limited" });
    await expect(fetchChileanNormText(0, { fetcher })).rejects.toMatchObject({ failure: "not_found" });
  });

  it("refuses a response larger than the cap", async () => {
    const { fetcher } = fakeFetch([[/leychile\.cl/, () => new Response("x".repeat(64), { status: 200 })]]);
    await expect(
      fetchSourceText("Ley Chile", "https://www.leychile.cl/x", { fetcher, maxBytes: 16 }),
    ).rejects.toMatchObject({ failure: "bad_response" });
  });
});

describe("Tribunal Constitucional decisions", () => {
  it("parses a rol from its usual spellings", () => {
    expect(tcRolNumber("Rol N° 14.217-2023")).toBe("14217");
    expect(tcRolNumber("14217")).toBe("14217");
    expect(tcRolNumber(" 943 ")).toBe("943");
    expect(tcRolNumber("sin rol")).toBeNull();
  });

  it("reads a rol the way the court's decisions are cited", () => {
    for (const written of ["Rol N° 14.217-23 INA", "14.217-23-INA", "14.217-23, INA", "STC Rol 14217–23 INA", "14217 de 2023", "14217/2023", "14217-23."]) {
      expect(tcRolNumber(written)).toBe("14217");
    }
    expect(tcRolNumber("681-2006")).toBe("681");
  });

  it("refuses a number it would have to cut", () => {
    for (const written of ["1234567", "14217-14218", "14217-218", "14217, 14860", "artículo 19 de la Constitución"]) {
      expect(tcRolNumber(written)).toBeNull();
    }
  });

  it("keeps the rol, proceeding and matching paragraphs, and skips reserved decisions", async () => {
    const { fetcher, calls } = fakeFetch([[/extended\/sentencias/, () => json(fixture("tc-search.json"))]]);
    const result = await searchTcDecisions({ query: "libertad de expresión" }, { fetcher });
    const url = new URL(calls[0]);
    expect(url.searchParams.get("page")).toBe("1");
    expect(JSON.parse(url.searchParams.get("filter") ?? "{}")).toMatchObject({ search: "libertad de expresión", folio: "" });
    expect(result.total).toBe(4607);
    expect(result.hits.map((hit) => hit.rol)).toEqual(["14217", "14860"]);
    expect(result.hits[0].proceeding).toBe("Inaplicabilidad de Precepto Legal (Art. 93 N° 6 - STC)");
    expect(result.hits[0].snippets.length).toBeGreaterThan(0);
    expect(result.hits[0].snippets[0]).not.toContain("\n");
    expect(result.hits[0]).not.toHaveProperty("content");
  });

  it("reads a decision by rol with its date and chamber", async () => {
    const { fetcher, calls } = fakeFetch([
      [/sentenciaByID/, () => json(fixture("tc-decision.json"))],
      [/ficha\/14217$/, () => json(fixture("tc-record.json"))],
    ]);
    const decision = await fetchTcDecision("14.217-2023", { fetcher });
    expect(JSON.parse(new URL(calls.find((call) => call.includes("sentenciaByID")) ?? "").searchParams.get("filter") ?? "{}")).toEqual({ id: 14217, search: "sentencia" });
    expect(decision).toMatchObject({
      rol: "14217",
      date: "2024-07-31",
      chamber: "Segunda Sala",
      pageCount: 36,
      fileName: "14217_STC_INA.pdf",
    });
    expect(decision?.text).toContain("TRIBUNAL CONSTITUCIONAL");
  });

  it("leaves out the folio of each page, so a sentence that runs over the break is whole", async () => {
    const { fetcher } = fakeFetch([[/sentenciaByID/, () => json(fixture("tc-decision.json"))], [/ficha\//, () => json(fixture("tc-record.json"))]]);
    const text = (await fetchTcDecision(14217, { fetcher }))?.text ?? "";
    expect(text).toMatch(/^2024\n/);
    expect(text).toContain("suspensión de cargo u oficio público\ndurante el tiempo de la condena");
    expect(text).toContain("Son injurias graves:\n\n1.° La imputación");
    expect(text).not.toMatch(/0{3}42\d|CUATROCIENTOS/);
  });

  it.each([
    // The folio without its words, before a heading of the decision.
    ["0000422\nresuelve\n1\n0000423\n\nVISTOS\nQue", "resuelve\n\nVISTOS\nQue"],
    ["0000422\nresuelve\n1\n0000423\nUNDÉCIMO QUE\nel", "resuelve\n\nUNDÉCIMO QUE\nel"],
    ["primero\n0001001\nMIL UNO\nsegundo", "primero\nsegundo"],
    // A page without text, and one without its number.
    ["0000420\nCUATROCIENTOS VEINTE\na\n1\n0000421\nCUATROCIENTOS VEINTIUNO\n\n2\n0000422\nCUATROCIENTOS VEINTIDÓS\nb", "a\nb"],
    ["0000421\nel 14 de abril de\n2023\n\n0000422\nCUATROCIENTOS VEINTIDOS\nse dictó", "el 14 de abril de\n2023\nse dictó"],
    // Figures of the decision itself.
    ["monto\n1500000\n2500000\nfin", "monto\n1500000\n2500000\nfin"],
    ["tabla\n2000000\nMIL PESOS\nfin", "tabla\n2000000\nMIL PESOS\nfin"],
    ["la causa\n014217\nCIENTO", "la causa\n014217\nCIENTO"],
    ["RUC 0200123\nUNO", "RUC 0200123\nUNO"],
  ])("tells the folio from the decision in %j", async (content, expected) => {
    const payload = JSON.parse(fixture("tc-decision.json"));
    payload.data.results[0].content = content;
    const { fetcher } = fakeFetch([[/sentenciaByID/, () => json(JSON.stringify(payload))], [/ficha\//, () => json(fixture("tc-record.json"))]]);
    expect((await fetchTcDecision(14217, { fetcher }))?.text).toBe(expected);
  });

  it("still returns the decision when its record cannot be read", async () => {
    const { fetcher } = fakeFetch([
      [/sentenciaByID/, () => json(fixture("tc-decision.json"))],
      [/ficha\//, () => new Response("", { status: 500 })],
    ]);
    const decision = await fetchTcDecision(14217, { fetcher });
    expect(decision).toMatchObject({ rol: "14217", date: null, chamber: null, reserveChecked: false });
  });

  it.each(["1", 1, true])("does not read a decision marked as reserved (%j), in its record or in itself", async (mark) => {
    const record = JSON.parse(fixture("tc-record.json"));
    const decision = JSON.parse(fixture("tc-decision.json"));
    const read = (recordBody: unknown, decisionBody: unknown) =>
      fetchTcDecision(14217, { fetcher: fakeFetch([
        [/sentenciaByID/, () => json(JSON.stringify(decisionBody))],
        [/ficha\//, () => json(JSON.stringify(recordBody))],
      ]).fetcher });
    const results = [{ ...decision.data.results[0], es_reservada: mark }];
    await expect(read({ data: { ...record.data, es_reservada: mark } }, decision)).resolves.toBeNull();
    await expect(read(record, { data: { ...decision.data, results } })).resolves.toBeNull();
    // Its own mark is enough when the record does not answer.
    await expect(read({ data: null }, { data: { ...decision.data, results } })).resolves.toBeNull();
    await expect(read(record, decision)).resolves.toMatchObject({ rol: "14217", reserveChecked: true });
    // A record without the mark has not said that the decision is public.
    await expect(read({ data: { fecha_sentencia: "2024-07-31" } }, decision)).resolves.toMatchObject({ date: "2024-07-31", reserveChecked: false });
  });

  it("returns null for a rol the TC does not have", async () => {
    const { fetcher } = fakeFetch([
      [/sentenciaByID/, () => json('{"data":{"count":0,"results":[]}}')],
      [/ficha\//, () => json('{"data":null}')],
    ]);
    await expect(fetchTcDecision(1, { fetcher })).resolves.toBeNull();
  });

  it("refuses a search without words before calling the TC", async () => {
    const { fetcher, calls } = fakeFetch([]);
    await expect(searchTcDecisions({ query: " " }, { fetcher })).rejects.toMatchObject({ failure: "not_found" });
    expect(calls).toEqual([]);
  });
});
