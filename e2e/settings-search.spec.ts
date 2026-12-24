/**
 * E2E tests for the settings search box (MIK-65).
 *
 * Test user: this worker's account (e2eAccount; e2e@mike.local on worker 0)
 *
 * Key source facts used by these selectors:
 *  - SettingsShell.tsx: the search is a field under the overview's heading;
 *    a section's page header has none, only breadcrumbs back to the overview.
 *  - SettingsSearch.tsx: an input of role "searchbox" named "Buscar en los ajustes";
 *    results sit in a group named "Resultados de la búsqueda en los ajustes", split into
 *    groups "Matches" and "Related", opening from three characters; each
 *    result shows "<tab> › <title>" and is named "<title>, <tab>" (the tab is
 *    left off when it repeats the title); Enter opens the first result; the
 *    empty state reads "No settings match …".
 *  - settingsSearch.ts: a result's href may carry a hash naming the section
 *    heading's id; the heading is scrolled into view and focused on arrival.
 */
import { test, expect, type Page } from "./fixtures";

// The search is on the overview, above its sections.
async function openSettings(page: Page) {
    await page.goto("/settings");
    await expect(page.getByRole("heading", { name: "Ajustes" })).toBeAttached({
        timeout: 10_000,
    });
    const search = page.getByRole("searchbox", { name: "Buscar en los ajustes" });
    await search.click();
    await expect(search).toBeFocused();
    return search;
}

const results = (page: Page) =>
    page.getByRole("group", { name: "Resultados de la búsqueda en los ajustes" });

test.describe("Settings search", () => {
    test("sits above the overview and moves nothing when it opens", async ({
        page,
    }) => {
        const search = await openSettings(page);
        const personal = page.getByRole("heading", { name: "Personal", exact: true });
        await expect(personal).toBeVisible();

        // The box around the input: the input starts after its search icon.
        const searchBox = (await search.locator("xpath=..").boundingBox())!;
        const personalBefore = (await personal.boundingBox())!;
        // Above the overview's sections.
        expect(searchBox.y + searchBox.height).toBeLessThan(personalBefore.y);

        await search.fill("api");
        await expect(results(page)).toBeVisible();
        // The list overlays the page; the content does not shift.
        expect(await personal.boundingBox()).toEqual(personalBefore);
        // The surface around the results, which pads them.
        const list = (await results(page).locator("xpath=..").boundingBox())!;
        // Exactly as wide as the box, under it.
        expect(Math.abs(list.x - searchBox.x)).toBeLessThan(2);
        expect(Math.abs(list.width - searchBox.width)).toBeLessThan(2);
    });

    test("finds a section by other words for it and opens it on click", async ({
        page,
    }) => {
        const search = await openSettings(page);
        await expect(results(page)).toHaveCount(0);

        // "byok" is nowhere in the tab's name; the index knows it as a way of
        // asking for API Keys.
        // REGRESSION: fails if the related-match vocabulary stops working.
        await search.fill("byok");
        const byok = results(page).getByRole("button", {
            name: /^Claves de API$/,
        });
        await expect(byok).toBeVisible();

        await byok.click();
        await expect(page).toHaveURL(/\/settings\/byok$/, { timeout: 10_000 });
        await expect(
            page.getByRole("heading", { name: "Available Providers" }),
        ).toBeVisible({ timeout: 10_000 });
        // A section has no search, only breadcrumbs back to the overview.
        await expect(
            page.getByRole("searchbox", { name: "Buscar en los ajustes" }),
        ).toHaveCount(0);
        await page.getByRole("button", { name: "Ajustes", exact: true }).click();
        await expect(page).toHaveURL(/\/settings$/, { timeout: 10_000 });
    });

    test("lists exact matches before related ones", async ({ page }) => {
        const search = await openSettings(page);
        await search.fill("memoria");

        const matches = results(page).getByRole("group", { name: "Coincidencias" });
        const related = results(page).getByRole("group", { name: "Relacionados" });
        await expect(matches).toBeVisible();
        await expect(related).toBeVisible();
        // REGRESSION: fails if a keyword hit on another entry outranks the
        // section actually called Memoria.
        await expect(
            matches.getByRole("button").first(),
        ).toHaveAccessibleName("Memoria");
        // A title that merely starts with the word is still a name hit; a
        // section that only mentions it in its description is related.
        await expect(
            matches.getByRole("button", { name: /^Modelo que cuida la memoria,/ }),
        ).toBeVisible();
        await expect(
            related.getByRole("button", { name: /^Exportar datos,/ }),
        ).toBeVisible();
        const matchesBox = await matches.boundingBox();
        const relatedBox = await related.boundingBox();
        expect(matchesBox && relatedBox && matchesBox.y < relatedBox.y).toBe(
            true,
        );
    });

    test("Enter opens the first result and lands on its section heading", async ({
        page,
    }) => {
        const search = await openSettings(page);
        await search.fill("contraseña");
        await expect(
            results(page).getByRole("button", { name: /^Contraseña, Seguridad$/ }),
        ).toBeVisible();
        await search.press("Enter");

        await expect(page).toHaveURL(/\/settings\/security#password$/, {
            timeout: 10_000,
        });
        // The page draws its sections after loading; the search keeps looking
        // for the heading and then scrolls to it and focuses it.
        // REGRESSION: fails if a section id is renamed without the index, or
        // if the deferred scroll-and-focus stops working.
        const heading = page.getByRole("heading", { name: /^(Contraseña|Password)$/ });
        await expect(heading).toBeFocused({ timeout: 10_000 });
        await expect(heading).toBeInViewport();
    });

    test("arrow keys move through results and Escape returns to the box", async ({
        page,
    }) => {
        const search = await openSettings(page);
        await search.fill("eliminar");
        const first = results(page).getByRole("button", {
            name: /^Eliminar datos, Privacidad y datos$/,
        });
        const second = results(page).getByRole("button", {
            name: /^Eliminar cuenta, Cuenta$/,
        });
        await expect(first).toBeVisible();
        await expect(second).toBeVisible();

        await search.press("ArrowDown");
        await expect(first).toBeFocused();
        await page.keyboard.press("ArrowDown");
        await expect(second).toBeFocused();
        await page.keyboard.press("ArrowUp");
        await expect(first).toBeFocused();
        await page.keyboard.press("Escape");
        await expect(search).toBeFocused();
        // Escape in the box clears it and the results go away.
        await search.press("Escape");
        await expect(search).toHaveValue("");
        await expect(results(page)).toHaveCount(0);
    });

    test("typos still find the section, and nonsense says so", async ({
        page,
    }) => {
        const search = await openSettings(page);
        await search.fill("aparienca");
        await expect(
            results(page).getByRole("button", { name: /^Modo oscuro, Apariencia$/ }),
        ).toBeVisible();

        await search.fill("qzxv");
        await expect(results(page)).toContainText("Ningún ajuste coincide");
    });
});

test.describe("Settings search on a phone", () => {
    test.use({ viewport: { width: 390, height: 844 } });

    test("keeps its results inside the screen", async ({
        page,
    }) => {
        const search = await openSettings(page);
        await expect(search).toBeInViewport();

        await search.fill("2fa");
        const list = results(page);
        const mfa = list.getByRole("button", {
            name: /^Autenticación multifactor, Seguridad$/,
        });
        await expect(mfa).toBeVisible();
        const box = (await list.boundingBox())!;
        // REGRESSION: fails if the result list overflows a phone-width screen.
        expect(box.x).toBeGreaterThanOrEqual(0);
        expect(box.x + box.width).toBeLessThanOrEqual(390);

        await mfa.click();
        await expect(page).toHaveURL(
            /\/settings\/security#multi-factor-authentication$/,
            { timeout: 10_000 },
        );
        await expect(
            page.getByRole("heading", { name: /^(Autenticación multifactor|Multi-Factor Authentication)$/ }),
        ).toBeFocused({ timeout: 10_000 });
    });
});
