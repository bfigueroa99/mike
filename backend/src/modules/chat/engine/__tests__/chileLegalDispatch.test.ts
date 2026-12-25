import { readFileSync } from "node:fs";
import { join } from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { DocIndex, DocStore } from "../types";

// Only the network is faked: dispatch, the tool, the source document, its
// registration, citation construction and the panel's provider all run.
const mocks = vi.hoisted(() => ({ fetch: vi.fn<(url: string) => Promise<Response>>() }));
vi.mock("../../../../lib/mcp/client", async (original) => ({
  ...(await original<typeof import("../../../../lib/mcp/client")>()),
  guardedFetch: (input: string) => mocks.fetch(String(input)),
}));

import { runToolCalls } from "../tools/toolDispatcher";
import { createCitation, normalizeCitation, type ParsedCitation } from "../citations";
import { MAX_WHOLE_SOURCE_CHARS, registerExternalSource, verbatimExcerpt } from "../tools/externalSources";
import { verifyCitations } from "../verifyCitations";
import { chileTcSource, fetchTcDecision } from "../../../../lib/chileLegal";
import { getSourceDocument } from "../../../source-documents/sourceDocuments.service";

const fixtures = join(__dirname, "../../../../lib/chileLegal/__tests__/fixtures");
const fixture = (name: string) => readFileSync(join(fixtures, name), "utf8");
const ARTICLE_1545 =
  "Art. 1545. Todo contrato legalmente celebrado es una ley para los contratantes, y no puede ser invalidado sino por su consentimiento mutuo o por causas legales.";

beforeEach(() => {
  vi.clearAllMocks();
  mocks.fetch.mockImplementation(async (url) => {
    if (/leychile\.cl/.test(url)) return new Response(fixture("leychile-norma.xml"));
    if (/datos\.bcn\.cl/.test(url)) return new Response('{"results":{"bindings":[]}}');
    throw new Error(`unexpected request ${url}`);
  });
});

async function readArticle() {
  const docIndex: DocIndex = {};
  const docStore: DocStore = new Map();
  const write = vi.fn();
  const result = await runToolCalls(
    [{ id: "read-1545", function: { name: "chile_read_legislation", arguments: JSON.stringify({ id_norma: 172986, article: "1545" }) } }],
    docStore, "u1", {} as never, write,
    undefined, undefined, docIndex, undefined, undefined, undefined, undefined, undefined, "nonce-1",
  );
  return { docIndex, docStore, write, result };
}

const citation = (quote: string) =>
  normalizeCitation({ ref: 1, doc_id: "doc-0", quote }) as ParsedCitation;

describe("Chilean law tool dispatch", () => {
  it("registers the article as a citable source with the connector's frames", async () => {
    const { docIndex, docStore, write, result } = await readArticle();
    expect(docIndex["doc-0"]).toEqual({ document_id: "clnorma:172986:art:1545", filename: "CODIGO CIVIL, artículo 1545" });
    const entry = docStore.get("doc-0");
    expect(entry?.inline_text).toBe(ARTICLE_1545);
    expect(entry?.external_source).toMatchObject({ provider: "chile_legal", quote_verification: "exact" });
    expect(result.externalSourceHandles?.get("read-1545")).toBe("doc-0");
    const [toolResult] = result.toolResults as { content: string }[];
    expect(toolResult.content).toContain('available in this chat as doc_id "doc-0"');
    expect(toolResult.content).toContain('<untrusted-content nonce="nonce-1">');
    expect(result.mcpEvents).toEqual([expect.objectContaining({ connector_name: "Chilean law", tool_name: "read_legislation", status: "ok" })]);
    const frames = write.mock.calls.map(([chunk]) => JSON.parse(String(chunk).replace(/^data: /, "")));
    expect(frames.map((frame) => frame.type)).toEqual(["mcp_tool_start", "mcp_tool_result"]);
    expect(frames[1]).toMatchObject({ connector_name: "Chilean law", tool_title: "Read legislation", status: "ok" });
  });

  it("cites only a quote copied exactly from the article", async () => {
    const { docIndex, docStore } = await readArticle();
    const exact = createCitation(citation("Todo contrato legalmente celebrado es una ley para los contratantes"), docIndex, undefined, docStore);
    expect(exact).toMatchObject({ kind: "document" });
    expect(createCitation(citation("Todo contrato celebrado es ley para los contratantes"), docIndex, undefined, docStore)).toBeNull();
  });

  it("serves the panel the same text the quote was checked against", async () => {
    const panel = await getSourceDocument({} as never, { userId: "u1", documentId: "clnorma:172986:art:1545" });
    expect(panel).toMatchObject({
      ok: true,
      document: {
        document_id: "clnorma:172986:art:1545",
        provider: "chile_legal",
        quote_verification: "exact",
        subdocuments: [{ document_id: "clnorma:172986:art:1545:text", text: ARTICLE_1545 }],
      },
    });
  });

  it("answers not found for a malformed id or a missing article, and fails for an unavailable source", async () => {
    expect(await getSourceDocument({} as never, { userId: "u1", documentId: "clnorma:abc" })).toMatchObject({ ok: false, kind: "not_found" });
    expect(await getSourceDocument({} as never, { userId: "u1", documentId: "clnorma:172986:art:999" })).toMatchObject({ ok: false, kind: "not_found" });
    mocks.fetch.mockResolvedValue(new Response("", { status: 503 }));
    expect(await getSourceDocument({} as never, { userId: "u1", documentId: "cltc:14217" })).toMatchObject({ ok: false, kind: "error" });
    // A server that answers 404 to everything has not said the norm is gone.
    mocks.fetch.mockResolvedValue(new Response("", { status: 404 }));
    expect(await getSourceDocument({} as never, { userId: "u1", documentId: "clnorma:172986" })).toMatchObject({ ok: false, kind: "error" });
  });

  describe("a norm too long to give whole", () => {
    async function run(chars: number) {
      const long = `Art. 1°. ${"Texto de la norma. ".repeat(Math.ceil(chars / 19))}`;
      mocks.fetch.mockImplementation(async (url) =>
        /leychile\.cl/.test(url)
          ? new Response(fixture("leychile-norma.xml").replace(/Art\. 1°\. La ley[^<]*/, long))
          : new Response('{"results":{"bindings":[]}}'));
      const docIndex: DocIndex = {};
      const docStore: DocStore = new Map();
      const call = async (name: string, args: object, options = {}) => {
        const result = await runToolCalls(
          [{ id: name, function: { name, arguments: JSON.stringify(args) } }], docStore, "u1", {} as never, vi.fn(),
          undefined, undefined, docIndex, undefined, undefined, undefined, undefined, undefined, "nonce-1", options,
        );
        return (result.toolResults as { content: string }[])[0].content;
      };
      return { call, norm: await call("chile_read_legislation", { id_norma: 172986 }) };
    }

    it("sends the assistant to the passage or the article instead of the whole text", async () => {
      const { call, norm } = await run(MAX_WHOLE_SOURCE_CHARS + 1);
      expect(norm).toContain("too long to read whole");
      expect(norm).toContain("find_in_document");
      expect(norm).not.toContain("Call read_document");
      for (const [name, args] of [["read_document", { doc_id: "doc-0" }], ["fetch_documents", { doc_ids: ["doc-0"] }]] as const) {
        const read = await call(name, args);
        expect(read.length).toBeLessThan(1_000);
        expect(read).toContain("too many to read whole");
        expect(read).toContain("chile_read_legislation");
      }
      expect(await call("find_in_document", { doc_id: "doc-0", query: "Todo contrato legalmente celebrado" })).toContain("es una ley para los contratantes");
      // However much context it asks for, a search does not bring the whole text.
      expect((await call("find_in_document", { doc_id: "doc-0", query: "Todo contrato legalmente celebrado", context_chars: 5_000_000 })).length).toBeLessThan(20_000);
      expect((await call("find_in_document", { doc_id: "doc-0", query: "Texto de la norma", context_chars: 5_000, max_results: 100_000 })).length).toBeLessThan(300_000);
      // A script reads it whole: what it reads does not go to the model.
      expect((await call("read_document", { doc_id: "doc-0" }, { byScript: true })).length).toBeGreaterThan(MAX_WHOLE_SOURCE_CHARS);
    });

    it("still gives whole a text the assistant can read", async () => {
      const { call, norm } = await run(100_000);
      expect(norm).toContain("Call read_document");
      expect((await call("read_document", { doc_id: "doc-0" })).length).toBeGreaterThan(100_000);
    });
  });

  describe("a decision whose lines are broken by its PDF", () => {
    const LINE = "seguido ante la Corte de Apelaciones de Concepción";
    async function decision() {
      const file = (url: string) => (url.includes("/ficha/") ? "tc-record.json" : "tc-decision.json");
      const read = await fetchTcDecision("14217", { fetcher: async (url) => new Response(fixture(file(url))) });
      const docIndex: DocIndex = {};
      const docStore: DocStore = new Map();
      registerExternalSource(chileTcSource(read!), docIndex, docStore);
      const cite = (quote: string) => createCitation(citation(quote), docIndex, undefined, docStore);
      return { cite, text: read!.text };
    }

    it("keeps a quote that joins two lines, as the source has it", async () => {
      const { cite, text } = await decision();
      const joined = `Rol N° 242-2023-Penal, ${LINE}`;
      const wrapped = `Rol N° 242-2023-Penal,\n${LINE}`;
      expect(text).toContain(wrapped);
      const cited = cite(joined);
      expect(cited).toMatchObject({ quote: wrapped, verified: true, document: { quote: { quote: wrapped, verification: { verified: true } } } });
      // The check at the end of the turn gives the same answer.
      const [checked, late, changed] = await verifyCitations(
        [cited, { ...cited, quote: joined }, { ...cited, quote: joined.replace("ante", "en") }], async () => text, vi.fn(),
      );
      expect(checked).toMatchObject({ quote: wrapped, verified: true });
      expect(late).toMatchObject({ quote: wrapped, verified: true });
      expect(changed).toMatchObject({ verified: false });
    });

    it("keeps every passage of the text, whatever lines it crosses", async () => {
      const { cite, text } = await decision();
      const words = text.split(/\s+/);
      const passages = Array.from({ length: Math.floor(words.length / 15) }, (_, i) => words.slice(i * 15, i * 15 + 15).join(" "));
      expect(passages.length).toBeGreaterThan(20);
      expect(passages.filter((passage) => cite(passage) === null)).toEqual([]);
    });

    it("does not stretch a quote over a long gap, nor match a whole document", () => {
      const gap = (size: number) => `la Corte${" ".repeat(size)}de Apelaciones`;
      const quote = "la Corte de Apelaciones";
      expect(verbatimExcerpt(gap(100), quote, { hardWrapped: true })).toBe(gap(100));
      expect(verbatimExcerpt(gap(101), quote, { hardWrapped: true })).toBeNull();
      const long = "considerando ".repeat(400);
      expect(verbatimExcerpt(long.replaceAll(" ", "\n"), long, { hardWrapped: true })).toBeNull();
    });

    it.each([
      ["a word", "Penal, tramitado ante la Corte de Apelaciones"],
      ["a number", "Rol N° 243-2023-Penal, seguido ante la Corte"],
      ["an accent", "la Corte de Apelaciones de Concepcion"],
      ["punctuation", "Rol N° 242-2023-Penal; seguido ante la Corte"],
      ["capitals", "Rol N° 242-2023-PENAL, seguido ante la Corte"],
      ["two words joined", "Rol N° 242-2023-Penal, seguidoante la Corte"],
      ["regular expression syntax", "Rol .* seguido ante la Corte"],
    ])("still drops a quote that changes %s", async (_what, quote) => {
      expect((await decision()).cite(quote)).toBeNull();
    });
  });
});
