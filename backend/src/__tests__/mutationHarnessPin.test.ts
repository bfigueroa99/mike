import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";

// Stryker's vitest 5 support is measured, not declared: 10.0 and 10.1 read
// back no vitest 5 results and scored every mutant "survived" (0.00), and
// 10.2.0 still lists `vitest >=2` as its peer, exactly as 10.1.1 did. A
// caret range would let the next install move to a release nobody measured,
// so both packages stay pinned to one exact, identical version, in package.json
// and in bun.lock alike (see docs/test-depth.md, "Vitest 5").
const backendRoot = path.resolve(__dirname, "../..");
const PACKAGES = ["@stryker-mutator/core", "@stryker-mutator/vitest-runner"];
const EXACT = /^\d+\.\d+\.\d+$/;

function devSpecs(): Record<string, string> {
  const pkg = JSON.parse(readFileSync(path.join(backendRoot, "package.json"), "utf8"));
  return Object.fromEntries(PACKAGES.map((name) => [name, pkg.devDependencies?.[name]]));
}

describe("mutation harness pin", () => {
  it("pins both Stryker packages to one exact version", () => {
    const specs = devSpecs();
    for (const name of PACKAGES) expect(specs[name], name).toMatch(EXACT);
    expect(new Set(Object.values(specs)).size).toBe(1);
  });

  it("declares the same pins in bun.lock", () => {
    const specs = devSpecs();
    const lock = readFileSync(path.join(backendRoot, "bun.lock"), "utf8");
    for (const name of PACKAGES) {
      expect(lock, name).toContain(`"${name}": "${specs[name]}",`);
    }
  });
});
