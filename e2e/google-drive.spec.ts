import { test, expect } from "./fixtures";

// Exercise the actual settings page/popup/polling in Chromium while replacing
// the auth/profile and integration endpoints. No Google credentials or consent UI.
test("Google Drive add, cancel and delete work like Slack", async ({
    page,
    context,
}) => {
    await page.route("**/api/**", async (route) => {
        const path = new URL(route.request().url()).pathname;
        if (path === "/api/auth/session") return route.fulfill({ json: { user: { id: "fixture-user", email: "login@example.com" } } });
        if (path === "/api/user/profile") return route.fulfill({ json: { onboardingComplete: true, displayName: "Test user", apiKeyStatus: {}, creditsRemaining: 100 } });
        return route.fulfill({ json: [] });
    });
    let connected = false;
    let cancelled = false;
    const state = "a".repeat(32);
    await context.route("https://accounts.google.com/**", (route) =>
        route.fulfill({
            contentType: "text/html",
            body: "<p>Mock Google consent</p>",
        }),
    );
    // Other connected providers also render Delete. Keep this regression
    // deterministic without depending on local Google grants.
    for (const provider of ["gmail", "google-calendar"]) {
        await page.route(`**/api/user/integrations/${provider}`, (route) =>
            route.fulfill({
                json: {
                    configured: true,
                    schemaReady: true,
                    connected: true,
                    writeEnabled: false,
                    enabled: true,
                    requireWriteApproval: false,
                    accountEmail: "fixture@example.com",
                    tools: [],
                },
            }),
        );
    }
    await page.route(
        "**/api/user/integrations/google-drive**",
        async (route) => {
            const url = new URL(route.request().url());
            if (url.pathname.endsWith("/oauth/start")) {
                return route.fulfill({
                    json: {
                        authorizationUrl: `https://accounts.google.com/authorize?state=${state}`,
                    },
                });
            }
            if (url.pathname.endsWith("/oauth/cancel")) {
                expect(route.request().postDataJSON()).toEqual({ state });
                cancelled = true;
                return route.fulfill({ status: 204 });
            }
            if (route.request().method() === "DELETE") {
                connected = false;
                return route.fulfill({ status: 204 });
            }
            return route.fulfill({
                json: {
                    connected,
                    scope: connected
                        ? "https://www.googleapis.com/auth/drive.file"
                        : null,
                    configured: true,
                    schemaReady: true,
                    enabled: true,
                    writeEnabled: connected,
                    requireWriteApproval: false,
                    pickerAvailable: false,
                    tools: [
                        {
                            name: "google_drive_search",
                            title: "Search files",
                            description: "Search Drive.",
                            write: false,
                            enabled: true,
                        },
                    ],
                },
            });
        },
    );
    await page.goto("/settings/connectors");
    const discover = page.getByRole("region", { name: "Descubrir", exact: true });
    const installed = page.getByRole("region", { name: "Instalados", exact: true });
    const drive = discover.getByRole("region", { name: "Conector Google Drive" });
    const add = drive.getByRole("button", { name: "Agregar el conector Google Drive", exact: true });
    await expect(add).toBeEnabled();
    const firstPopup = context.waitForEvent("page");
    await add.click();
    const popup = await firstPopup;
    await expect(popup).toHaveURL(/^https:\/\/accounts\.google\.com\//);
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await drive.getByRole("button", { name: "Cancelar la autorización de Google Drive", exact: true }).click();
    await expect(add).toBeEnabled();
    expect(cancelled).toBe(true);
    // A cancel is not a failure.
    await expect(page.getByText("No se pudo agregar el conector")).toHaveCount(0);
    if (!popup.isClosed()) await popup.close();

    await add.click();
    connected = true; // Represents the successful server-side code exchange.
    // Once installed, the connector leaves Discover.
    await expect(drive).toHaveCount(0);
    await installed.getByRole("button", { name: "Administrar Google Drive" }).click();
    const dialog = page.getByRole("dialog", { name: "Google Drive", exact: true });
    await expect(dialog.getByText("Buscar archivos")).toBeVisible();
    const writeApproval = dialog.getByRole("switch", { name: "Pedir permiso para las acciones de escritura" });
    await expect(writeApproval).toBeVisible();
    await expect(writeApproval).toHaveAttribute("aria-checked", "false");
    await dialog.getByRole("button", { name: "Eliminar", exact: true }).click();
    await expect(dialog).toHaveCount(0);
    await expect(add).toBeEnabled();
    expect(connected).toBe(false);
});
