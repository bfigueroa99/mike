import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { ChileLegalSourceError } from "../http";
import {
  CHILE_SOURCE_SHAPES,
  chileCanaryFails,
  chileCanaryOutcome,
  chileErrorBody,
  missingChileSourceFields,
  type ChileShapeKind,
} from "../shape";

const fixture = (name: string) => readFileSync(join(__dirname, "fixtures", name), "utf8");
const json = (name: string) => JSON.parse(fixture(name)) as unknown;

const FIXTURES: Record<Exclude<ChileShapeKind, "leychile-norm">, string> = {
  "bcn-search": "bcn-search.json",
  "tc-search": "tc-search.json",
  "tc-decision": "tc-decision.json",
  "tc-record": "tc-record.json",
  "tta-search": "tta-search.json",
  "tta-documents": "tta-documents.json",
  "environmental-search": "ambiental-search.json",
  "environmental-decision": "ambiental-get.json",
};

type Json = Record<string, unknown>;

/** Walks a dotted path, "[]" meaning every element of a list. */
function holders(root: unknown, path: string[]): Json[] {
  let current: unknown[] = [root];
  for (const step of path) {
    const next: unknown[] = [];
    for (const value of current) {
      if (step === "[]") {
        if (Array.isArray(value)) next.push(...value);
      } else if (value && typeof value === "object" && !Array.isArray(value)) {
        next.push((value as Json)[step]);
      }
    }
    current = next;
  }
  return current.filter((value): value is Json => !!value && typeof value === "object" && !Array.isArray(value));
}

/** The fixture with `field` removed wherever the client would read it. */
function without(payload: unknown, field: string): unknown {
  const copy = structuredClone(payload);
  const [where, key] = field.includes(":") ? field.split(":") : [null, field];
  if (where !== null) {
    // "head.vars:l": a name in a list of names.
    const steps = where.split(".");
    const parent = holders(copy, steps.slice(0, -1))[0];
    const list = parent[steps[steps.length - 1]];
    parent[steps[steps.length - 1]] = (list as unknown[]).filter((item) => item !== key);
    return copy;
  }
  const steps = field.replace(/\[\]/g, ".[]").split(".");
  for (const holder of holders(copy, steps.slice(0, -1))) delete holder[steps[steps.length - 1]];
  return copy;
}

describe("missingChileSourceFields", () => {
  for (const [kind, name] of Object.entries(FIXTURES) as Array<[Exclude<ChileShapeKind, "leychile-norm">, string]>) {
    it(`finds nothing missing in ${name}`, () => {
      expect(missingChileSourceFields(kind, json(name))).toEqual([]);
    });

    for (const field of CHILE_SOURCE_SHAPES[kind]) {
      it(`reports ${field} when ${name} loses it`, () => {
        expect(missingChileSourceFields(kind, without(json(name), field))).toContain(field);
      });
    }
  }

  it("lists every field the clients read", () => {
    expect(CHILE_SOURCE_SHAPES["bcn-search"]).toEqual(
      expect.arrayContaining(["results.bindings", "head.vars:code", "head.vars:t", "head.vars:l", "head.vars:nu", "head.vars:d", "head.vars:score"]),
    );
    expect(CHILE_SOURCE_SHAPES["tc-search"]).toEqual(
      expect.arrayContaining(["data.results", "data.results[].rol", "data.results[].competencia", "data.results[].highlightParagraphs", "data.results[].highlightParagraphs[].full", "data.results[].content", "data.results[].es_reservada"]),
    );
    expect(CHILE_SOURCE_SHAPES["bcn-search"]).toEqual(
      expect.arrayContaining(["results.bindings[].code", "results.bindings[].uri", "results.bindings[].t", "results.bindings[].l", "results.bindings[].nu", "results.bindings[].d", "results.bindings[].score"]),
    );
    expect(CHILE_SOURCE_SHAPES["tc-record"]).toEqual(
      expect.arrayContaining(["data.detalle[].valor", "data.detalle[].parametro.nombre"]),
    );
    expect(CHILE_SOURCE_SHAPES["tta-search"]).toEqual(
      expect.arrayContaining(["data", "totalRow", "data[].RIT", "data[].ID_EXPEDIENTE", "data[].TRIBUNAL", "data[].FECHA_SENTENCIA", "data[].NOMBRE_SERVICIO", "data[].NOMBRE_PROCESO", "data[].MATERIA_PRINCIPAL", "data[].ETIQUETAS", "data[].EXTRACTO"]),
    );
    expect(CHILE_SOURCE_SHAPES["environmental-search"]).toEqual(
      expect.arrayContaining(["totalItems", "jurisprudencias", "jurisprudencias[].id", "jurisprudencias[].tribunal", "jurisprudencias[].rol", "jurisprudencias[].tipo", "jurisprudencias[].activo", "jurisprudencias[].urlSentencia", "jurisprudencias[].fechaSentencia", "jurisprudencias[].nombreProyecto", "jurisprudencias[].descriptores"]),
    );
  });

  it("reads a field as present when only some rows carry it", () => {
    const payload = json("tta-search.json") as { data: Json[] };
    payload.data.push({ ...payload.data[0] });
    delete payload.data[0].EXTRACTO;
    expect(missingChileSourceFields("tta-search", payload)).toEqual([]);
  });

  it("accepts the TTA's null for a search that matched nothing", () => {
    expect(missingChileSourceFields("tta-search", { data: null, totalRow: 0 })).toEqual([]);
  });

  it("does not ask an empty list for its rows' fields", () => {
    expect(missingChileSourceFields("tta-search", { data: [], totalRow: 0 })).toEqual([]);
    expect(missingChileSourceFields("environmental-search", { totalItems: 0, jurisprudencias: [] })).toEqual([]);
  });

  it("does not ask for the TC's paging meta, which the client can do without", () => {
    const payload = json("tc-search.json") as Json;
    delete payload.meta;
    expect(missingChileSourceFields("tc-search", payload)).toEqual([]);
  });

  it("reports a list that is not a list", () => {
    expect(missingChileSourceFields("tc-search", { data: { results: {} } })).toContain("data.results");
    expect(missingChileSourceFields("tc-search", { data: { results: null } })).toContain("data.results");
    expect(missingChileSourceFields("environmental-search", { totalItems: 0, jurisprudencias: null })).toContain("jurisprudencias");
    expect(missingChileSourceFields("bcn-search", "<html>")).toContain("results.bindings");
  });

  describe("leychile-norm", () => {
    const xml = fixture("leychile-norma.xml");

    it("finds nothing missing in leychile-norma.xml", () => {
      expect(missingChileSourceFields("leychile-norm", xml)).toEqual([]);
    });

    it("lists what the parser reads", () => {
      expect(CHILE_SOURCE_SHAPES["leychile-norm"]).toEqual(["Norma", "Norma@fechaVersion", "Metadatos.TituloNorma", "@tipoParte", "Texto"]);
    });

    const cuts: Array<[string, (text: string) => string]> = [
      ["Norma", (text) => text.replace(/<(\/?)Norma\b/g, "<$1Ley")],
      ["Norma@fechaVersion", (text) => text.replace(/ fechaVersion="[^"]*"/g, "")],
      ["Metadatos.TituloNorma", (text) => text.replace(/<TituloNorma>[\s\S]*?<\/TituloNorma>/g, "")],
      ["@tipoParte", (text) => text.replace(/ tipoParte="[^"]*"/g, "")],
      ["Texto", (text) => text.replace(/<(\/?)Texto>/g, "<$1Cuerpo>")],
    ];
    for (const [field, cut] of cuts) {
      it(`reports ${field} when the XML loses it`, () => {
        const changed = cut(xml);
        expect(changed).not.toBe(xml);
        expect(missingChileSourceFields("leychile-norm", changed)).toContain(field);
      });
    }

    it("reports an answer that is not XML", () => {
      expect(missingChileSourceFields("leychile-norm", "{}")).toContain("Norma");
      expect(missingChileSourceFields("leychile-norm", { not: "text" })).toContain("Norma");
    });
  });
});

describe("chileCanaryOutcome", () => {
  const error = (failure: ConstructorParameters<typeof ChileLegalSourceError>[1]) =>
    new ChileLegalSourceError("BCN", failure, "message");

  it("is ok with results and the expected shape", () => {
    expect(chileCanaryOutcome({ status: 200, error: null, missing: [], results: 3 })).toBe("ok");
  });

  it("calls a refusal blocked", () => {
    expect(chileCanaryOutcome({ status: 401, error: error("unavailable"), missing: [], results: 0 })).toBe("bloqueada");
    expect(chileCanaryOutcome({ status: 403, error: error("unavailable"), missing: [], results: 0 })).toBe("bloqueada");
    expect(chileCanaryOutcome({ status: 429, error: error("rate_limited"), missing: [], results: 0 })).toBe("bloqueada");
  });

  it("calls a missing field or an unreadable answer a change of shape", () => {
    expect(chileCanaryOutcome({ status: 200, error: null, missing: ["data[].RIT"], results: 3 })).toBe("cambió de forma");
    expect(chileCanaryOutcome({ status: 200, error: error("bad_response"), missing: [], results: 0 })).toBe("cambió de forma");
    expect(chileCanaryOutcome({ status: 200, error: new TypeError("x is undefined"), missing: [], results: 0 })).toBe("cambió de forma");
  });

  it("calls an empty answer no results", () => {
    expect(chileCanaryOutcome({ status: 200, error: null, missing: [], results: 0 })).toBe("sin resultados");
  });

  // A search endpoint that answers 404 is gone or down, not empty: on 2026-12-22 every
  // path of datos.bcn.cl, its root included, answered nginx's 404 page, and the canary
  // called it "sin resultados", a repair the loop could never make.
  it("calls a 5xx a server error", () => {
    expect(chileCanaryOutcome({ status: 500, error: error("unavailable"), missing: [], results: 0 })).toBe("error del servidor");
    expect(chileCanaryOutcome({ status: 503, error: error("unavailable"), missing: [], results: 0 })).toBe("error del servidor");
  });

  it("calls a 4xx a server error only when the host's root fails too, and a moved endpoint otherwise", () => {
    expect(chileCanaryOutcome({ status: 404, error: error("not_found"), missing: [], results: 0, hostDown: true })).toBe("error del servidor");
    expect(chileCanaryOutcome({ status: 404, error: error("not_found"), missing: [], results: 0, hostDown: false })).toBe("cambió de forma");
    expect(chileCanaryOutcome({ status: 410, error: error("unavailable"), missing: [], results: 0 })).toBe("cambió de forma");
    expect(chileCanaryOutcome({ status: 400, error: error("unavailable"), missing: [], results: 0 })).toBe("cambió de forma");
  });

  it("calls a 200 whose body is an error a server error, never ok, no results or a change of shape", () => {
    expect(chileCanaryOutcome({ status: 200, error: null, missing: ["data[].RIT"], results: 0, errorBody: true })).toBe("error del servidor");
    expect(chileCanaryOutcome({ status: 200, error: error("bad_response"), missing: [], results: 0, errorBody: true })).toBe("error del servidor");
    expect(chileCanaryOutcome({ status: 200, error: null, missing: [], results: 0, errorBody: true })).toBe("error del servidor");
    expect(chileCanaryOutcome({ status: 200, error: null, missing: [], results: 4, errorBody: true })).toBe("error del servidor");
  });

  it("calls a source that cannot be reached not answering", () => {
    expect(chileCanaryOutcome({ status: null, error: error("unavailable"), missing: [], results: 0 })).toBe("no responde");
    expect(chileCanaryOutcome({ status: null, error: error("timeout"), missing: [], results: 0 })).toBe("no responde");
  });

  it("fails the canary only on a change of shape or no results", () => {
    expect(["ok", "bloqueada", "no responde", "error del servidor", "cambió de forma", "sin resultados"].map((outcome) => chileCanaryFails(outcome))).toEqual([false, false, false, false, true, true]);
  });
});

describe("chileErrorBody", () => {
  it("sees an error object a server sends with a 200", () => {
    expect(chileErrorBody({ error: "Internal Server Error" })).toBe(true);
    expect(chileErrorBody({ error: { code: 500, message: "boom" } })).toBe(true);
    expect(chileErrorBody({ errors: [{ message: "boom" }] })).toBe(true);
  });

  it("does not see one in a real answer or an empty error list", () => {
    expect(chileErrorBody(json("tta-search.json"))).toBe(false);
    expect(chileErrorBody(json("bcn-search.json"))).toBe(false);
    expect(chileErrorBody({ errors: [], data: [] })).toBe(false);
    expect(chileErrorBody({ error: null, data: [] })).toBe(false);
    expect(chileErrorBody([{ error: "x" }])).toBe(false);
    expect(chileErrorBody("<html>")).toBe(false);
  });
});
