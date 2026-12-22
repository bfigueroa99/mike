import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { CANARY_DEFAULT_FETCH, runChileCanaryCheck, type ChileCanaryCheck } from "../canary";
import { guardedChileFetch, type ChileLegalFetch } from "../http";
import { searchChileanNorms } from "../bcn";
import { searchTtaDecisions } from "../tta";

const fixture = (name: string) => readFileSync(join(__dirname, "fixtures", name), "utf8");

const BCN: ChileCanaryCheck = {
  kind: "bcn-search",
  run: (fetcher) => searchChileanNorms({ query: "protección derechos consumidores" }, { fetcher }),
  count: (result) => (result as unknown[]).length,
};
const TTA: ChileCanaryCheck = {
  kind: "tta-search",
  run: (fetcher) => searchTtaDecisions({ query: "liquidación" }, { fetcher }),
  count: (result) => (result as { hits: unknown[] }).hits.length,
};

/** A fetch that answers the search with `search` and the host's root with `root`. */
function fakeFetch(search: () => Response, root: () => Response = () => new Response("ok")) {
  const urls: string[] = [];
  const fetcher: ChileLegalFetch = async (url) => {
    urls.push(url);
    return new URL(url).pathname === "/" ? root() : search();
  };
  return { fetcher, urls };
}

const html404 = () => new Response(fixture("nginx-404.html"), { status: 404, headers: { "content-type": "text/html" } });
const jsonOf = (name: string, status = 200) => () =>
  new Response(fixture(name), { status, headers: { "content-type": "application/json" } });

describe("runChileCanaryCheck", () => {
  it("goes through the clients' guarded fetch by default", () => {
    expect(CANARY_DEFAULT_FETCH).toBe(guardedChileFetch);
  });

  it("reads a whole host answering nginx's 404 as a server error (datos.bcn.cl, 2026-12-22)", async () => {
    const { fetcher, urls } = fakeFetch(html404, html404);
    const result = await runChileCanaryCheck(BCN, fetcher);
    expect(result).toEqual({ outcome: "error del servidor", detail: "HTTP 404, también la raíz", checked: false });
    expect(urls.at(-1)).toBe("https://datos.bcn.cl/");
  });

  it("reads a 404 on the search while the root answers as a moved endpoint, which the loop repairs", async () => {
    const { fetcher } = fakeFetch(html404);
    expect(await runChileCanaryCheck(BCN, fetcher)).toEqual({
      outcome: "cambió de forma",
      detail: "HTTP 404; la raíz responde",
      checked: true,
    });
  });

  it("reads a 5xx as a server error without probing the root", async () => {
    const { fetcher, urls } = fakeFetch(() => new Response("busy", { status: 503 }));
    expect(await runChileCanaryCheck(TTA, fetcher)).toEqual({ outcome: "error del servidor", detail: "HTTP 503", checked: false });
    expect(urls.every((url) => new URL(url).pathname !== "/")).toBe(true);
  });

  it("reads a 200 whose body is an error as a server error", async () => {
    const { fetcher } = fakeFetch(jsonOf("tta-error-body.json"));
    expect(await runChileCanaryCheck(TTA, fetcher)).toEqual({ outcome: "error del servidor", detail: "cuerpo de error", checked: false });
  });

  it("reads a real answer as ok, with its count", async () => {
    const { fetcher } = fakeFetch(jsonOf("tta-search.json"));
    const result = await runChileCanaryCheck(TTA, fetcher);
    expect(result.outcome).toBe("ok");
    expect(result.checked).toBe(true);
    expect(Number(result.detail)).toBeGreaterThan(0);
  });
});
