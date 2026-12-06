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
  });
});
