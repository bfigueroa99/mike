/**
 * E2E coverage for format-only tracked changes. JSON edit objects restyle
 * existing text (bold/italic/underline) under TrackAll instead
 * of replacing it, and their cards resolve the resulting "Formatted" revision
 * exactly like text edits.
 */
import { test, expect } from "./support/fixtures";
import { formatEdit, wordEdits } from "./support/editProtocol";

const TOKEN = "test-jwt-token";
const DOCUMENT_TEXT =
  "GOVERNING LAW. This Agreement is governed by the laws of Singapore.";

test.beforeEach(async ({ addin }) => {
  addin.seedToken(TOKEN);
});

test("streams a format block into Word as a formatted tracked change and resolves it from the card", async ({
  addin,
  page,
}) => {
  await addin.mockChatStream([
    "One heading needs emphasis.\n\n",
    wordEdits(
      formatEdit("GOVERNING LAW.", ["bold"], "Emphasize the section heading."),
    ),
  ]);
  await addin.gotoTaskpane({ documentText: DOCUMENT_TEXT });
  await addin.expectAuthedShell();

  await page.getByPlaceholder("¿En qué te ayudo?").fill("Bold the heading");
  await page.getByRole("button", { name: "Enviar" }).click();
  await page.getByRole("button", { name: "Aplicar", exact: true }).click();

  // The formatting write happened under TrackAll and no text was replaced.
  await expect
    .poll(async () => (await addin.wordCalls()).trackedChanges)
    .toEqual([
      {
        text: "GOVERNING LAW.",
        location: "Format:bold",
        original: "GOVERNING LAW.",
      },
    ]);
  expect((await addin.wordCalls()).inserts).toEqual([]);

  // The card previews the styling on the original text (no red/green diff)
  // and stays fully review-linked.
  const card = page.locator("[data-edit-status='pending']");
  await expect(card).toHaveCount(1);
  await expect(card.locator("span.font-bold")).toHaveText("GOVERNING LAW.");
  await expect(card).toContainText("negrita");
  await expect(card.locator("span.line-through")).toHaveCount(0);

  await page.getByRole("button", { name: "Aceptar", exact: true }).click();
  await expect(page.getByText("Aceptado.", { exact: true })).toBeVisible();
  expect((await addin.wordCalls()).acceptedChanges).toEqual([
    {
      text: "GOVERNING LAW.",
      location: "Format:bold",
      original: "GOVERNING LAW.",
    },
  ]);
});

test("rejecting a format edit leaves the passage's styling decision to Word", async ({
  addin,
  page,
}) => {
  await addin.mockChatStream([
    wordEdits(
      formatEdit(
        "GOVERNING LAW.",
        ["italic", "underline"],
        "Style the heading.",
      ),
    ),
  ]);
  await addin.gotoTaskpane({ documentText: DOCUMENT_TEXT });
  await addin.expectAuthedShell();

  await page.getByPlaceholder("¿En qué te ayudo?").fill("Style the heading");
  await page.getByRole("button", { name: "Enviar" }).click();
  await page.getByRole("button", { name: "Aplicar", exact: true }).click();

  // Both font properties were written; the mock coalesces them into one
  // Formatted revision, mirroring Word's per-run coalescing.
  await expect
    .poll(async () => (await addin.wordCalls()).trackedChanges.length)
    .toBe(2);
  const card = page.locator("[data-edit-status='pending']");
  await expect(card.locator("span.italic.underline")).toHaveText(
    "GOVERNING LAW.",
  );
  await expect(card).toContainText("cursiva, subrayado");

  await page.getByRole("button", { name: "Rechazar", exact: true }).click();
  await expect(page.getByText("Rechazado.", { exact: true })).toBeVisible();
  expect((await addin.wordCalls()).rejectedChanges).toHaveLength(1);
  expect((await addin.wordCalls()).acceptedChanges).toEqual([]);
});

test("Edit mode applies a format edit immediately and leaves it pending", async ({
  addin,
  page,
}) => {
  await addin.mockChatStream([
    wordEdits(formatEdit("GOVERNING LAW.", ["bold"], "Emphasize the heading.")),
  ]);
  await addin.gotoTaskpane({ documentText: DOCUMENT_TEXT });
  await addin.expectAuthedShell();

  await page.getByTestId("edit-apply-toggle").click();
  await page.getByRole("menuitem", { name: /Editar/ }).click();
  await page.getByPlaceholder("¿En qué te ayudo?").fill("Bold the heading");
  await page.getByRole("button", { name: "Enviar" }).click();

  await expect
    .poll(async () => (await addin.wordCalls()).trackedChanges)
    .toEqual([
      {
        text: "GOVERNING LAW.",
        location: "Format:bold",
        original: "GOVERNING LAW.",
      },
    ]);
  expect((await addin.wordCalls()).acceptedChanges).toEqual([]);
  await expect(
    page.getByRole("button", { name: "Aceptar", exact: true }),
  ).toBeVisible();
});

test("a heading format applies the paragraph style as a reviewable tracked change", async ({
  addin,
  page,
}) => {
  await addin.mockChatStream([
    wordEdits(
      formatEdit(
        "GOVERNING LAW.",
        ["heading1"],
        "Make the section title a proper heading.",
      ),
    ),
  ]);
  await addin.gotoTaskpane({ documentText: DOCUMENT_TEXT });
  await addin.expectAuthedShell();

  await page.getByPlaceholder("¿En qué te ayudo?").fill("Make it a heading");
  await page.getByRole("button", { name: "Enviar" }).click();
  await page.getByRole("button", { name: "Aplicar", exact: true }).click();

  // The style write is recorded against the paragraph, tracked like any
  // other formatting revision — and "heading 1" normalizes to heading1.
  await expect
    .poll(async () => (await addin.wordCalls()).trackedChanges)
    .toEqual([
      {
        text: "GOVERNING LAW.",
        location: "Format:style:Heading1",
        original: "GOVERNING LAW.",
      },
    ]);
  const card = page.locator("[data-edit-status='pending']");
  await expect(card).toContainText("título 1");

  await page.getByRole("button", { name: "Aceptar", exact: true }).click();
  await expect(page.getByText("Aceptado.", { exact: true })).toBeVisible();
  expect((await addin.wordCalls()).acceptedChanges).toEqual([
    {
      text: "GOVERNING LAW.",
      location: "Format:style:Heading1",
      original: "GOVERNING LAW.",
    },
  ]);
});

test("a format block naming no recognized formatting settles as incomplete and never touches Word", async ({
  addin,
  page,
}) => {
  await addin.mockChatStream([
    wordEdits(formatEdit("GOVERNING LAW.", ["sparkly"], "Not a real format.")),
  ]);
  await addin.gotoTaskpane({ documentText: DOCUMENT_TEXT });
  await addin.expectAuthedShell();

  await page.getByPlaceholder("¿En qué te ayudo?").fill("Style the heading");
  await page.getByRole("button", { name: "Enviar" }).click();

  await expect(
    page.getByText("Cambio incompleto: no se aplicó."),
  ).toBeVisible();
  const calls = await addin.wordCalls();
  expect(calls.trackedChanges).toEqual([]);
  expect(calls.inserts).toEqual([]);
});
