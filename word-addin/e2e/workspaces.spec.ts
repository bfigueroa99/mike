import { test, expect } from "./support/fixtures";
import type { Page, Request } from "@playwright/test";

const TOKEN = "workspace-test-token";
const ORG = "11111111-1111-4111-8111-111111111111";
const FIRM = { id: ORG, name: "Firm LLP", role: "member" };

async function mockOrgs(page: Page, orgs: unknown[][]): Promise<void> {
  // Each read answers with the next list; the last one repeats.
  let call = 0;
  await page.route("**/orgs", (route, request) => {
    if (request.method() !== "GET") return route.fallback();
    const body = orgs[Math.min(call, orgs.length - 1)];
    call += 1;
    return route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(body),
    });
  });
}

/** Every history GET, with the workspace it asked for. */
async function recordHistory(
  page: Page,
  answer: (workspace: string | null) => { status: number; body: unknown },
): Promise<(string | null)[]> {
  const workspaces: (string | null)[] = [];
  await page.route("**/word-chat?*", (route, request) => {
    if (request.method() !== "GET") return route.fallback();
    const workspace = new URL(request.url()).searchParams.get("workspace");
    workspaces.push(workspace);
    const { status, body } = answer(workspace);
    return route.fulfill({
      status,
      contentType: "application/json",
      body: JSON.stringify(body),
    });
  });
  return workspaces;
}

async function openSection(page: Page, name: string): Promise<void> {
  await page.getByRole("button", { name: "Abrir el menú" }).click();
  await page.getByRole("menuitem", { name }).click();
}

/** Chooses the workspace in Settings, then returns to the Assistant. */
async function chooseWorkspace(page: Page, name: string): Promise<void> {
  await openSection(page, "Ajustes");
  await page.getByRole("button", { name: "Espacio de trabajo" }).click();
  await page.getByRole("menuitem", { name }).click();
  await expect(page.getByRole("button", { name: "Espacio de trabajo" })).toHaveText(name);
  await openSection(page, "Asistente");
}

test("Settings offers no Workspace choice without an organization", async ({
  addin,
  page,
}) => {
  await addin.gotoTaskpane({ token: TOKEN });
  await addin.expectAuthedShell();
  await openSection(page, "Ajustes");
  await expect(
    page.getByRole("switch", { name: "Guardar los chats en la nube" }),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: "Espacio de trabajo" })).toHaveCount(0);
});

test("the menu has no Workspace section", async ({ addin, page }) => {
  await mockOrgs(page, [[FIRM]]);
  await addin.gotoTaskpane({ token: TOKEN });
  await addin.expectAuthedShell();
  await page.getByRole("button", { name: "Abrir el menú" }).click();
  await expect(page.getByRole("menuitem", { name: "Ajustes" })).toBeVisible();
  await expect(page.getByRole("menuitemradio")).toHaveCount(0);
});

test("a chat started in an organization lists and starts there", async ({
  addin,
  page,
}) => {
  await mockOrgs(page, [[FIRM]]);
  const history = await recordHistory(page, (workspace) => ({
    status: 200,
    body:
      workspace === ORG
        ? [
            {
              id: "org-chat",
              project_id: null,
              user_id: "test-user-id",
              org_id: ORG,
              title: "Firm review",
              created_at: new Date().toISOString(),
            },
          ]
        : [],
  }));
  await addin.mockChatStream(["Filed under the firm."], { chatId: "new-chat" });
  await addin.gotoTaskpane({ token: TOKEN });
  await addin.expectAuthedShell();
  await expect.poll(() => history).toEqual(["personal"]);

  await chooseWorkspace(page, "Firm LLP");
  await expect.poll(() => history.at(-1)).toBe(ORG);

  await page.getByRole("button", { name: "Historial de chats" }).click();
  await expect(
    page.getByTestId("chat-history-list-10").getByRole("menuitem", { name: /Firm review/ }),
  ).toBeVisible();
  await page.keyboard.press("Escape");

  await page.getByPlaceholder("¿En qué te ayudo?").fill("Review the indemnity");
  const sent: Promise<Request> = page.waitForRequest(
    (request) => request.method() === "POST" && new URL(request.url()).pathname.endsWith("/word-chat"),
  );
  await page.getByRole("button", { name: "Enviar" }).click();
  const body = (await sent).postDataJSON() as Record<string, unknown>;
  expect(body.org_id).toBe(ORG);
  expect(body.storage).toBe("cloud");
  await expect(page.getByText("Filed under the firm.")).toBeVisible();

  // Personal again: its own history, and a new chat without org_id.
  await chooseWorkspace(page, "Personal");
  await expect.poll(() => history.at(-1)).toBe("personal");
  await page.getByRole("button", { name: "Historial de chats" }).click();
  await expect(page.getByText("No hay chats guardados para este documento")).toBeVisible();
});

test("an organization with chats on the device explains, and the server's refusal shows", async ({
  addin,
  page,
}) => {
  await mockOrgs(page, [[FIRM]]);
  const history = await recordHistory(page, () => ({ status: 200, body: [] }));
  await page.route("**/word-chat", (route, request) => {
    if (request.method() !== "POST") return route.fallback();
    return route.fulfill({
      status: 400,
      contentType: "application/json",
      body: JSON.stringify({
        code: "word_org_chat_requires_cloud",
        detail:
          "Chats in an organization's workspace are saved to your account. Turn on cloud history to chat here.",
      }),
    });
  });
  await addin.gotoTaskpane({ token: TOKEN });
  await addin.expectAuthedShell();

  await openSection(page, "Ajustes");
  await page.getByRole("switch", { name: "Guardar los chats en la nube" }).click();
  await chooseWorkspace(page, "Firm LLP");

  await expect(page.getByTestId("workspace-storage-notice")).toHaveText(
    "Los chats de Firm LLP se guardan en tu cuenta. Activa el historial en la nube en Ajustes para chatear aquí.",
  );
  await page.getByRole("button", { name: "Historial de chats" }).click();
  await expect(
    page.getByRole("menu").getByText(/Los chats de Firm LLP se guardan en tu cuenta/),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  // Device-only chats are Personal: nothing is asked of the server for them.
  expect(history.filter((workspace) => workspace === ORG)).toEqual([]);

  await page.getByPlaceholder("¿En qué te ayudo?").fill("Keep this here");
  const sent: Promise<Request> = page.waitForRequest(
    (request) => request.method() === "POST" && new URL(request.url()).pathname.endsWith("/word-chat"),
  );
  await page.getByRole("button", { name: "Enviar" }).click();
  const body = (await sent).postDataJSON() as Record<string, unknown>;
  expect(body).toMatchObject({ org_id: ORG, storage: "local" });
  // The refusal is also raised as a toast, which carries the actions; the
  // message in the conversation is the one that stays.
  await expect(
    page
      .getByTestId("messages-container")
      .getByText(/Los chats del espacio de una organización se guardan en tu cuenta/),
  ).toBeVisible();
});

test("a workspace the caller has left falls back to Personal with a notice", async ({
  addin,
  page,
}) => {
  // The first organizations read still lists the firm; the one after the
  // refusal (the caller was removed in the meantime) does not.
  await mockOrgs(page, [[FIRM], []]);
  const history = await recordHistory(page, (workspace) =>
    workspace === ORG
      ? {
          status: 404,
          body: { code: "workspace_not_found", detail: "Workspace not found" },
        }
      : { status: 200, body: [] },
  );
  await addin.gotoTaskpane({ token: TOKEN });
  await addin.expectAuthedShell();
  await expect.poll(() => history).toEqual(["personal"]);

  await chooseWorkspace(page, "Firm LLP");

  await expect.poll(() => history).toEqual(["personal", ORG, "personal"]);
  await expect(page.getByTestId("toast")).toContainText(
    "Ya no eres miembro de Firm LLP. Ahora ves tu espacio Personal.",
  );
  await openSection(page, "Ajustes");
  await expect(
    page.getByRole("switch", { name: "Guardar los chats en la nube" }),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: "Espacio de trabajo" })).toHaveCount(0);
});
