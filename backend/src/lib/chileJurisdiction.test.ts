import { describe, expect, it } from "vitest";
import {
  anyChileanJurisdiction,
  chileanLegalContext,
  isChileanJurisdiction,
} from "./chileJurisdiction";

describe("isChileanJurisdiction", () => {
  it.each([
    "Chile",
    "chile",
    "CHILE",
    "Santiago, Chile",
    "Chile (Santiago)",
    "República de Chile",
    "Chilean law",
    "derecho chileno",
    "Legislación chilena",
  ])("recognises %j", (value) => {
    expect(isChileanJurisdiction(value)).toBe(true);
  });

  it.each([
    "Peru",
    "Chiles",
    "Chilecito",
    "Argentina",
    "",
    "General",
  ])("does not take %j for Chile", (value) => {
    expect(isChileanJurisdiction(value)).toBe(false);
  });

  it("rejects missing and oversized values", () => {
    expect(isChileanJurisdiction(null)).toBe(false);
    expect(isChileanJurisdiction(undefined)).toBe(false);
    expect(isChileanJurisdiction(`Chile ${"x".repeat(300)}`)).toBe(false);
  });

  it("finds Chile among several jurisdictions", () => {
    expect(anyChileanJurisdiction(["General", "Chile"])).toBe(true);
    expect(anyChileanJurisdiction(["General", "Peru"])).toBe(false);
    expect(anyChileanJurisdiction([])).toBe(false);
    expect(anyChileanJurisdiction(null)).toBe(false);
  });
});

describe("chileanLegalContext", () => {
  it("covers Chilean law and Chilean courts", () => {
    const context = chileanLegalContext("profile");
    expect(context).toMatch(/^CHILEAN LEGAL CONTEXT:\nThe user practises in Chile\./);
    expect(context).toContain("artículo 3 del Código Civil");
    expect(context).toContain("días corridos");
    expect(context).toContain("CHILEAN COURTS AND JURISDICTION:");
    expect(context).toContain("prórroga de competencia");
    expect(context).toContain("artículo 223 COT");
    expect(context).toContain("CAM Santiago");
    expect(context).toContain("acción de protección");
    expect(context).toContain("exequátur");
  });

  it("says why the context applies", () => {
    expect(chileanLegalContext("workflow")).toContain(
      "A workflow used in this conversation is marked for Chile",
    );
    expect(chileanLegalContext("playbook")).toContain(
      "This playbook is marked for Chile",
    );
  });
});
