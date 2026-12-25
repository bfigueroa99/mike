/**
 * Word's WebView collapses every transport failure into "Load failed", which
 * tells the user nothing about what could not be reached. These tests pin the
 * replacement: one concise sentence that still names the server origin, so a
 * self-hoster knows whether to check their connection or their own API.
 */
import { test, expect } from "./support/fixtures";

test("a failed sign-in request names the request instead of only 'Load failed'", async ({
  addin,
  page,
}) => {
  await page.route("**/auth/login", (route) => route.abort("failed"));
  await addin.gotoTaskpane();

  await page
    .getByRole("textbox", { name: "Correo" })
    .fill("lawyer@firm.com");
  await page.getByRole("textbox", { name: "Contraseña" }).fill("hunter2");
  await page.getByRole("button", { name: "Iniciar sesión" }).click();

  const alert = page.getByRole("alert");
  await expect(alert).toBeVisible();
  const text = await alert.innerText();
  expect(text).toContain("Mike no pudo conectarse con el servidor en");
  // The origin is named so a self-hoster knows which server is down.
  expect(text).toMatch(/http:\/\/(127\.0\.0\.1|localhost):\d+/);
  expect(text).toContain("Revisa tu conexión y que el servidor esté en marcha, e inténtalo de nuevo");
  // The host's opaque wording never reaches the screen.
  expect(text).not.toMatch(/Failed to fetch|Load failed|NetworkError/);
});

test("a rejected sign-in is stated in Mike's words, not GoTrue's", async ({
  addin,
  page,
}) => {
  await page.route("**/auth/login", (route) =>
    route.fulfill({
      status: 400,
      contentType: "application/json",
      body: JSON.stringify({
        code: "invalid_credentials",
        detail: "Invalid login credentials",
      }),
    })
  );
  await addin.gotoTaskpane();

  await page
    .getByRole("textbox", { name: "Correo" })
    .fill("lawyer@firm.com");
  await page.getByRole("textbox", { name: "Contraseña" }).fill("wrong");
  await page.getByRole("button", { name: "Iniciar sesión" }).click();

  // The `invalid_credentials` code — not the provider's sentence — decides
  // what the user reads, so a GoTrue rewording cannot change the screen.
  // "(HTTP 400)" never meant anything to anyone and still must not appear.
  const alert = page.getByRole("alert");
  await expect(alert).toContainText("Ese correo y esa contraseña no corresponden a una cuenta.");
  await expect(alert).not.toContainText("Invalid login credentials");
  await expect(alert).not.toContainText("HTTP 400");
});

test("a failed workflow load names the endpoint it could not reach", async ({
  addin,
  page,
}) => {
  addin.seedToken("seeded-jwt");
  await page.route("**/workflows**", (route) => route.abort("failed"));
  await addin.gotoTaskpane();
  await addin.expectAuthedShell();

  await page.getByRole("button", { name: "Abrir el menú" }).click();
  await page.getByRole("menuitem", { name: "Flujos de trabajo" }).click();

  // The list says what happened, and the toast adds a Retry.
  await expect(
    page.getByText(/Mike no pudo conectarse con el servidor en/).first(),
  ).toBeVisible();
  const toast = page.getByTestId("toast");
  await expect(toast).toContainText("No fue posible cargar tus flujos de trabajo");
  await expect(toast.getByRole("button", { name: "Reintentar" })).toBeVisible();
});
