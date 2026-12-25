import JSZip from "jszip";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { uploadFileMock } = vi.hoisted(() => ({
  uploadFileMock: vi.fn(),
}));

vi.mock("../../../../lib/storage", () => ({
  downloadFile: vi.fn(),
  generatedDocKey: (userId: string, docId: string, filename: string) =>
    `generated/${userId}/${docId}/${filename}`,
  uploadFile: (...args: unknown[]) => uploadFileMock(...args),
}));

vi.mock("../../../../lib/downloadTokens", () => ({
  buildDownloadUrl: () => "/download/test-token",
}));

import { generateDocx, generatePpt } from "../tools/documentOps";

function fakeDb() {
  return {
    rpc: vi.fn(async () => ({ data: { id: "version-1", version_number: 1 }, error: null })),
    from(table: string) {
      const result = { data: null, error: null };
      const query: Record<string, unknown> = {};
      query.insert = vi.fn(() => query);
      query.select = vi.fn(() => query);
      query.update = vi.fn(() => query);
      query.eq = vi.fn(() => query);
      query.single = vi.fn(async () => ({
        data: { id: table === "documents" ? "doc-1" : "version-1" },
        error: null,
      }));
      query.then = (
        resolve: (value: typeof result) => unknown,
        reject?: (error: unknown) => unknown,
      ) => Promise.resolve(result).then(resolve, reject);
      return query;
    },
  };
}

async function generatedXml(options: {
  sections: unknown[];
  numberSections?: boolean;
  title?: string;
}): Promise<{ documentXml: string; numberingXml: string }> {
  let bytes: ArrayBuffer | undefined;
  uploadFileMock.mockImplementationOnce(
    async (_key: string, uploaded: ArrayBuffer) => {
      bytes = uploaded;
    },
  );

  const result = await generateDocx(
    options.title ?? "Generated document",
    options.sections,
    "test-user",
    fakeDb() as never,
    options.numberSections === undefined
      ? undefined
      : { numberSections: options.numberSections },
  );

  expect(result).not.toHaveProperty("error");
  expect(bytes).toBeDefined();
  const archive = await JSZip.loadAsync(bytes!);
  const documentXml = await archive.file("word/document.xml")!.async("string");
  const numberingXml = await archive.file("word/numbering.xml")!.async("string");
  return { documentXml, numberingXml };
}

function paragraphContaining(xml: string, text: string): string {
  return (
    xml
      .match(/<w:p(?:\s[^>]*)?>[\s\S]*?<\/w:p>/g)
      ?.find((paragraph) => paragraph.includes(text)) ?? ""
  );
}

beforeEach(() => {
  uploadFileMock.mockReset();
});

describe("generateDocx numbering", () => {
  it("leaves demand-letter headings and prose unnumbered by default", async () => {
    const { documentXml } = await generatedXml({
      sections: [
        {
          heading: "Demand for Payment",
          content:
            "We represent the claimant.\nPayment is required within ten days.",
        },
      ],
    });

    expect(paragraphContaining(documentXml, "DEMAND FOR PAYMENT")).not.toContain(
      "<w:numPr>",
    );
    expect(
      paragraphContaining(documentXml, "We represent the claimant."),
    ).not.toContain("<w:numPr>");
    expect(
      paragraphContaining(documentXml, "Payment is required within ten days."),
    ).not.toContain("<w:numPr>");
  });

  it("numbers only headings when legal section numbering is requested", async () => {
    const { documentXml } = await generatedXml({
      numberSections: true,
      sections: [
        {
          heading: "Payment Terms",
          content: "Payment is due monthly.\nInvoices are payable in ten days.",
        },
      ],
    });

    expect(paragraphContaining(documentXml, "PAYMENT TERMS")).toContain(
      "<w:numPr>",
    );
    expect(paragraphContaining(documentXml, "Payment is due monthly.")).not.toContain(
      "<w:numPr>",
    );
    expect(
      paragraphContaining(documentXml, "Invoices are payable in ten days."),
    ).not.toContain("<w:numPr>");
  });

  it.each([
    "30 días corridos contados desde la notificación.",
    "1.500 unidades se entregarán en Antofagasta.",
    "2.5 UF por mes será la renta.",
    "15 de marzo de 2024 es la fecha de inicio.",
    "Sr. Pedro Soto actuará como administrador.",
    "Art. 1545 del Código Civil rige este contrato.",
    "D. Pedro Soto comparece por el arrendador.",
    "No. 5 Bridge Street is the property.",
    "2.5 Unidades de Fomento por mes será la renta.",
    "2.1 Millones de pesos es el tope.",
    "2.1 U.F. por mes será la renta.",
    "2.1 US Dollars per unit is the price.",
    "12.30 Horas es el cierre.",
    "15.03.24 Firma del contrato.",
    "I. Municipalidad de Santiago comparece.",
    "A. García Pérez comparece por sí.",
    "EE. UU. será el foro.",
    "IV. Región de Coquimbo es el domicilio.",
    "p. ej. el arriendo de un local.",
    "v. Smith is the leading case.",
    "2.1 Toneladas métricas es el tope.",
    "1.1 Veces la renta es la multa.",
    "a. m. es la hora de entrega.",
    "2.1 (dos coma uno) UF por mes será la renta.",
    "1.1 (Uno coma uno) por ciento mensual.",
    "1 al 5 de cada mes se paga la renta.",
  ])("does not take the start of a clause for its number: «%s»", async (content) => {
    const { documentXml } = await generatedXml({ numberSections: true, sections: [{ heading: "Plazo", content }] });
    const paragraph = paragraphContaining(documentXml, content);
    expect(paragraph).toContain(content);
    expect(paragraph).not.toContain("<w:numPr>");
  });

  it.each([
    ["2.1 El precio es de $1.500.000.", "El precio es de $1.500.000."],
    ["2. El precio se paga al contado.", "El precio se paga al contado."],
    ["(a) El arrendador entrega la propiedad.", "El arrendador entrega la propiedad."],
    ["b) la renta;", "la renta;"],
    ["1.- El objeto es un arriendo.", "El objeto es un arriendo."],
    ["2.1 USD 500 is due.", "USD 500 is due."],
    ["2.1 the tenant pays.", "the tenant pays."],
    ["2.1 (a) la renta y (b) la garantía.", "(a) la renta y (b) la garantía."],
    ["2.1 [Tenant] pays.", "[Tenant] pays."],
    ["1 The Landlord delivers.", "The Landlord delivers."],
  ])("lets Word number what was numbered by hand: «%s»", async (content, text) => {
    const { documentXml } = await generatedXml({ numberSections: true, sections: [{ heading: "Precio", content }] });
    const paragraph = paragraphContaining(documentXml, text);
    expect(paragraph).toContain(`>${text}<`);
    expect(paragraph).toContain("<w:numPr>");
  });

  it("reads a list of capital letters or numerals in its order", async () => {
    const lines = ["A. Primera", "B. Segunda", "D. Pedro Soto", "I. Uno", "II. Dos", "III. Tres", "IV. Cuatro", "V. Cinco"];
    const { documentXml } = await generatedXml({ numberSections: true, sections: [{ heading: "Lista", content: lines.join("\n") }] });
    for (const line of lines) {
      const kept = line.startsWith("D.") ? line : line.replace(/^\w+\. /, "");
      expect(paragraphContaining(documentXml, kept)).toContain(`>${kept}<`);
    }
  });

  it.each([
    [["a. la renta", "b. la garantía", "i. una", "ii. dos", "iii. tres", "iv. cuatro", "v. cinco", "c. el plazo"], []],
    [["1.1 Primero", "1.2 Segundo", "1.5 Zonas", "1.3 Tercero", "2.1 Cuarto"], ["1.5 Zonas"]],
    [["3.1 El arrendador debe:", "1) pagar;", "2) cuidar.", "3.2 El arrendatario usa.", "3.3 Las partes firman.", "4.2 Zonas quedan"], ["4.2 Zonas quedan"]],
    [["1.1 Definiciones", "1.2 UF significa la unidad", "1.3 Plazo", "1.4 either party may end it", "1.5 $500.000 se pagan"], ["1.2 UF significa la unidad"]],
    [["A. Uno", "a. dos", "b. tres", "B. Cuatro", "C. Cinco"], []],
    [["2.1 Uno", "3.2 Zonas"], ["3.2 Zonas"]],
    [["1.4 Zonas quedan fuera"], ["1.4 Zonas quedan fuera"]],
  ])("follows the run of %j", async (lines, whole) => {
    const { documentXml } = await generatedXml({ numberSections: true, sections: [{ heading: "Lista", content: lines.join("\n") }] });
    for (const line of lines) {
      const kept = whole.includes(line) ? line : line.replace(/^\S+ /, "");
      expect(paragraphContaining(documentXml, kept)).toContain(`>${kept}<`);
    }
  });

  it("starts each section's list again", async () => {
    const { documentXml } = await generatedXml({
      numberSections: true,
      sections: [{ heading: "Lista", content: "A. Uno\nB. Dos\nC. Tres" }, { heading: "Partes", content: "D. Pedro Soto comparece." }],
    });
    expect(documentXml).toContain(">D. Pedro Soto comparece.<");
  });

  it("keeps the figure of a heading and drops its number", async () => {
    const headings = ["1.0 Purpose", "2 Price", "24 Hour Support", "90 Day Notice", "12 Meses de garantía", "3 Term"];
    const { documentXml } = await generatedXml({ numberSections: true, sections: headings.map((heading) => ({ heading })) });
    for (const text of ["PURPOSE", "PRICE", "24 HOUR SUPPORT", "90 DAY NOTICE", "12 MESES DE GARANTÍA", "TERM"]) {
      expect(documentXml).toContain(`>${text}<`);
    }
  });

  it("does not number twice the clauses of a contract that names them", async () => {
    // Without a number of Word's: what is not the clause that comes next.
    const headings: [string, string, boolean][] = [
      ["Comparecencia", "Comparecencia", false],
      ["PRIMERO: Objeto", "OBJETO", true],
      ["CLÁUSULA SEGUNDA.- Precio", "PRECIO", true],
      ["Tercera - Plazo", "PLAZO", true],
      ["4. Cuarto) 2 Estacionamientos", "2 ESTACIONAMIENTOS", true],
      ["Séptimo: Multas", "Séptimo: Multas", false],
      ["Primera etapa: Obras", "Primera etapa: Obras", false],
      ["Quinto: Firmas", "FIRMAS", true],
      ["Sexta-Séptima Cuota", "Sexta-Séptima Cuota", false],
      ["Primero: Anexo", "Primero: Anexo", false],
    ];
    const { documentXml } = await generatedXml({ numberSections: true, sections: headings.map(([heading]) => ({ heading })) });
    for (const [, text, numbered] of headings) {
      expect(documentXml).toContain(`>${text}<`);
      expect(paragraphContaining(documentXml, `>${text}<`).includes("<w:numPr>")).toBe(numbered);
    }
  });

  it("keeps the ordinals of a section's own parts and of a heading on its own", async () => {
    const sections = [{ heading: "Primero: Objeto" }, { heading: "Segundo: Bienes", level: 2 }, { heading: "Precio" }];
    const { documentXml } = await generatedXml({ numberSections: true, sections });
    for (const text of ["PRIMERO: OBJETO", "Segundo: Bienes", "PRECIO"]) {
      expect(paragraphContaining(documentXml, `>${text}<`)).toContain("<w:numPr>");
    }
  });

  it("lists the parts of a clause without pushing the number of the next one", async () => {
    const { documentXml } = await generatedXml({
      title: "Contrato de asesoría",
      numberSections: true,
      sections: [
        { heading: "PRIMERO: Contrato", content: "1. Asesoría legal.\n2. Redacción.\n1.1 El asesor debe:\n1) informar;" },
        { heading: "1. Reajuste", level: 2 },
        { heading: "SEGUNDO: Precio" },
      ],
    });
    const level = (text: string) => paragraphContaining(documentXml, `>${text}<`).match(/<w:ilvl w:val="(\d)"/)?.[1];
    expect(["CONTRATO", "Asesoría legal.", "Redacción.", "El asesor debe:", "informar;", "Reajuste", "PRECIO"].map(level)).toEqual(
      ["0", "1", "1", "1", "2", "1", "0"],
    );
  });

  it("counts the ordinals past the tenth", async () => {
    const ordinals = ["Primera", "Segunda", "Tercera", "Cuarta", "Quinta", "Sexta", "Séptima", "Octava", "Novena", "Décima", "Undécima", "Décima segunda", "Decimotercera", "Décimo-cuarta", "Decimoquinta", "Décimo sexto", "Decimoséptimo", "Decimoctava", "Decimonovena", "Vigésima", "Vigésimo primero"];
    const { documentXml } = await generatedXml({ numberSections: true, sections: ordinals.map((ordinal, i) => ({ heading: `${ordinal}: Tema ${i}` })) });
    ordinals.forEach((_ordinal, i) => expect(documentXml).toContain(`>TEMA ${i}<`));
  });

  it("preserves manually typed numbering when automatic numbering is off", async () => {
    const { documentXml } = await generatedXml({
      sections: [{ content: "1. This reference is intentional." }],
    });
    const paragraph = paragraphContaining(
      documentXml,
      "1. This reference is intentional.",
    );

    expect(paragraph).toContain("1. This reference is intentional.");
    expect(paragraph).not.toContain("<w:numPr>");
  });

  it("renders explicit bullets as bullets rather than legal clauses", async () => {
    const { documentXml, numberingXml } = await generatedXml({
      numberSections: true,
      sections: [
        {
          heading: "Requirements",
          content: "- First item\n- Second item",
        },
      ],
    });

    const first = paragraphContaining(documentXml, "First item");
    const second = paragraphContaining(documentXml, "Second item");
    expect(first).toContain("<w:numPr>");
    expect(second).toContain("<w:numPr>");
    expect(first).not.toContain("- First item");
    expect(second).not.toContain("- Second item");
    expect(numberingXml).toContain('<w:numFmt w:val="bullet"/>');
  });
});

describe("the language of a generated document", () => {
  const SPANISH = "El arrendador entrega la propiedad al arrendatario, que la recibe conforme para su uso y goce.";
  const ENGLISH = "The landlord shall deliver the premises to the tenant, and the tenant accepts them for its own use.";

  async function file(generate: () => Promise<unknown>, path: string): Promise<string> {
    let bytes: ArrayBuffer | undefined;
    uploadFileMock.mockImplementationOnce(async (_key: string, uploaded: ArrayBuffer) => {
      bytes = uploaded;
    });
    expect(await generate()).not.toHaveProperty("error");
    return (await JSZip.loadAsync(bytes!)).file(path)!.async("string");
  }

  it.each([[SPANISH, "es-CL"], [ENGLISH, "en-US"], ["Finiquito", "es-CL"], ["The landlord, Viña del Mar S.A., shall deliver the premises to the tenant.", "en-US"], ["Revenue up 12%. Margins improved.", "en-US"], ["Renta: 10 UF. Plazo: un año.", "es-CL"]])("marks «%s» as %s", async (text, language) => {
    const styles = await file(() => generateDocx("Doc", [{ content: text }], "u", fakeDb() as never), "word/styles.xml");
    expect(styles).toContain(`<w:lang w:val="${language}"`);
    const slide = await file(() => generatePpt("Doc", [{ title: "1", bullets: [text] }], "u", fakeDb() as never), "ppt/slides/slide1.xml");
    expect(slide).toContain(`lang="${language}"`);
    expect(slide).not.toContain(`lang="${language === "es-CL" ? "en-US" : "es-CL"}"`);
  });

  it.each([[SPANISH, "Lámina 2"], [ENGLISH, "Slide 2"]])("names an untitled slide in the language of the deck: «%s»", async (text, name) => {
    const slide = await file(() => generatePpt("Doc", [{ title: "1", bullets: [text] }, { bullets: ["—"] }], "u", fakeDb() as never), "ppt/slides/slide2.xml");
    expect(slide).toContain(`>${name}<`);
  });

  it.each([
    ["Acuerdo de confidencialidad", "Confidencialidad"],
    ["Contrato de mandato", "Mandato"],
  ])("keeps the first clause of «%s» when the title names its subject", async (title, heading) => {
    const { documentXml } = await generatedXml({ title, numberSections: true, sections: [{ heading, content: "1.1 El receptor guarda reserva." }] });
    expect(paragraphContaining(documentXml, `>${heading.toUpperCase()}<`)).toContain("<w:numPr>");
    expect(paragraphContaining(documentXml, "El receptor guarda reserva.")).toContain("<w:numPr>");
  });

  it("numbers a clause on electronic signatures and one with the parties' names", async () => {
    const { documentXml } = await generatedXml({
      numberSections: true,
      sections: [
        { heading: "Firma electrónica", content: "1.1 Las partes firman en línea." },
        { heading: "Partes", content: "2.1 Comparece la arrendadora.\nNombre: Ana Soto\nRUT: 12.345.678-5" },
      ],
    });
    for (const text of ["FIRMA ELECTRÓNICA", "Las partes firman en línea.", "Comparece la arrendadora."]) {
      expect(paragraphContaining(documentXml, text)).toContain("<w:numPr>");
    }
  });

  it("does not number the signatures nor repeat the title of a contract in Spanish", async () => {
    const { documentXml } = await generatedXml({
      numberSections: true,
      sections: [
        { heading: "Contrato de trabajo", content: "Entre las partes:" },
        { heading: "Duración", content: "El contrato es indefinido." },
        { heading: "Firmas", content: "Nombre: Pedro Soto\nRUT: 12.345.678-5\nFecha:" },
      ],
    });
    expect(paragraphContaining(documentXml, "Contrato de trabajo")).not.toContain("<w:numPr>");
    expect(paragraphContaining(documentXml, "DURACIÓN")).toContain("<w:numPr>");
    expect(paragraphContaining(documentXml, "Firmas")).not.toContain("<w:numPr>");
  });
});
