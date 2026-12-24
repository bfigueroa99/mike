import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { MikeApiError } from "@/app/lib/mikeApi";
import { formatUsageDay, toApiKeyUsage } from "@/app/lib/apiKeyUsage";
import { ApiKeyUsageSection } from "./ApiKeyUsageSection";

const api = vi.hoisted(() => ({ getApiKeyUsage: vi.fn() }));
vi.mock("@/app/lib/mikeApi", async (original) => ({
    ...(await original<typeof import("@/app/lib/mikeApi")>()),
    getApiKeyUsage: api.getApiKeyUsage,
}));

const row = (key: string, label: string, over: Record<string, unknown> = {}) => ({
    key,
    label,
    requests: 2,
    input_tokens: 2_000,
    output_tokens: 400,
    cache_read_tokens: 0,
    cache_write_tokens: 0,
    cost_micros: 1_250_000,
    cost_partial: false,
    ...over,
});

function usage(over: Record<string, unknown> = {}) {
    return toApiKeyUsage({
        org_id: "org-1",
        own_only: false,
        from: "2026-12-01T00:00:00.000Z",
        to: "2027-01-01T00:00:00.000Z",
        totals: row("total", "Total", {
            requests: 4,
            input_tokens: 4_000,
            output_tokens: 800,
            cost_micros: 2_500_000,
        }),
        by_day: [row("2026-12-02", "2026-12-02"), row("2026-12-08", "2026-12-08")],
        by_model: [
            row("claude-sonnet-5-5", "claude-sonnet-5-5"),
            row("ollama/qwen3.6", "ollama/qwen3.6", { cost_micros: null }),
        ],
        by_provider: [row("claude", "Anthropic", { requests: 4 })],
        by_key_source: [row("org", "Organization key", { requests: 4 })],
        by_feature: [
            row("chat", "Assistant"),
            row("chat_title", "Chat titles"),
            row("later", "A feature added later"),
        ],
        by_member: [
            {
                ...row("user-1", "Ada Lovelace-Byron with an unusually long display name"),
                user_id: "user-1",
                email: "ada@example.com",
            },
        ],
        ...over,
    });
}

const now = new Date("2026-12-09T12:00:00Z");

beforeEach(() => {
    api.getApiKeyUsage.mockReset();
});

describe("ApiKeyUsageSection", () => {
    it("shows the daily total with its estimate, then each breakdown", async () => {
        api.getApiKeyUsage.mockResolvedValue(usage());
        render(<ApiKeyUsageSection orgId="org-1" now={now} />);

        expect(screen.getByTestId("api-key-usage-loading")).toBeTruthy();
        expect(
            await screen.findByText(
                "4 solicitudes, 4,8 mil tokens en total, aproximadamente US$2,50 a precio de lista.",
            ),
        ).toBeTruthy();
        expect(api.getApiKeyUsage).toHaveBeenCalledWith({ orgId: "org-1" }, expect.any(AbortSignal));

        // One column per day of the month, days to come described as such.
        const chart = screen.getByRole("list", { name: "Uso de las claves de API por día" });
        expect(within(chart).getAllByRole("listitem")).toHaveLength(31);
        expect(
            within(chart).getByText(
                `${formatUsageDay("2026-12-02")}: 2 solicitudes, 2,4 mil tokens, US$1,25 a precio de lista`,
            ),
        ).toBeTruthy();
        expect(
            within(chart).getByText(`${formatUsageDay("2026-12-10")}: aún no llega`),
        ).toBeTruthy();

        for (const title of ["Por modelo", "Por proveedor", "Por función", "Por miembro"])
            expect(screen.getByText(title)).toBeTruthy();
        // The server's groups are named in the app's language; one it does not
        // know keeps the server's name.
        expect(screen.getByText("Títulos de los chats")).toBeTruthy();
        expect(screen.getByText("A feature added later")).toBeTruthy();
        // A single key source needs no card of its own.
        expect(screen.queryByText("Por clave")).toBeNull();
        // A model without a price shows its tokens only.
        expect(screen.getAllByText("2,4 mil tokens")).toHaveLength(1);
        expect(screen.getByText("Ada Lovelace-Byron with an unusually long display name")).toBeTruthy();
    });

    it("writes an amount that leaves unpriced models out as a floor, and says why", async () => {
        api.getApiKeyUsage.mockResolvedValue(
            usage({
                totals: row("total", "Total", {
                    requests: 4,
                    input_tokens: 4_000,
                    output_tokens: 800,
                    cost_micros: 2_500_000,
                    cost_partial: true,
                }),
                by_day: [
                    row("2026-12-02", "2026-12-02", { cost_partial: true }),
                    row("2026-12-08", "2026-12-08"),
                ],
                by_feature: [row("chat", "Assistant", { requests: 4, cost_partial: true })],
            }),
        );
        render(<ApiKeyUsageSection orgId="org-1" now={now} />);

        expect(
            await screen.findByText(
                "4 solicitudes, 4,8 mil tokens en total, al menos US$2,50 a precio de lista.",
            ),
        ).toBeTruthy();
        expect(
            screen.getByText(/Algunos de estos modelos no tienen precio de lista, así que los montos que los incluyen cuentan solo los modelos con precio\./),
        ).toBeTruthy();
        const chart = screen.getByRole("list", { name: "Uso de las claves de API por día" });
        expect(
            within(chart).getByText(
                `${formatUsageDay("2026-12-02")}: 2 solicitudes, 2,4 mil tokens, al menos US$1,25 a precio de lista`,
            ),
        ).toBeTruthy();
        // A day wholly on priced models keeps its plain amount.
        expect(
            within(chart).getByText(
                `${formatUsageDay("2026-12-08")}: 2 solicitudes, 2,4 mil tokens, US$1,25 a precio de lista`,
            ),
        ).toBeTruthy();
        expect(screen.getByText("2,4 mil tokens, al menos US$1,25 a precio de lista")).toBeTruthy();
    });

    it("says nothing about missing prices when every amount is whole", async () => {
        api.getApiKeyUsage.mockResolvedValue(usage());
        render(<ApiKeyUsageSection orgId="org-1" now={now} />);

        await screen.findByText("4 solicitudes, 4,8 mil tokens en total, aproximadamente US$2,50 a precio de lista.");
        expect(screen.queryByText(/no tienen precio de lista/)).toBeNull();
        expect(screen.queryByText(/al menos/)).toBeNull();
    });

    it("tells a member that only their own usage is shown, without a member card", async () => {
        api.getApiKeyUsage.mockResolvedValue(usage({ own_only: true, by_member: [] }));
        render(<ApiKeyUsageSection orgId="org-1" now={now} />);

        expect(await screen.findByText(/Solo se muestra tu propio uso en esta organización\./)).toBeTruthy();
        expect(screen.queryByText("Por miembro")).toBeNull();
    });

    it("says there is no usage yet, with no breakdowns", async () => {
        api.getApiKeyUsage.mockResolvedValue(
            usage({
                totals: row("total", "Total", { requests: 0, input_tokens: 0, output_tokens: 0, cost_micros: null }),
                by_day: [],
                by_model: [],
                by_provider: [],
                by_key_source: [],
                by_feature: [],
                by_member: [],
            }),
        );
        render(<ApiKeyUsageSection orgId={null} now={now} />);

        expect(await screen.findByText("Todavía no hay uso en este período.")).toBeTruthy();
        expect(screen.queryByText("Por modelo")).toBeNull();
    });

    it("reads the chosen period", async () => {
        api.getApiKeyUsage.mockResolvedValue(usage());
        const user = userEvent.setup();
        render(<ApiKeyUsageSection orgId={null} now={now} />);
        await screen.findByText(/en total/);

        await user.click(screen.getByRole("button", { name: "Período de uso: Este período" }));
        await user.click(await screen.findByRole("menuitemradio", { name: "Últimos 7 días" }));

        await waitFor(() =>
            expect(api.getApiKeyUsage).toHaveBeenLastCalledWith(
                { orgId: null, from: expect.any(String), to: expect.any(String) },
                expect.any(AbortSignal),
            ),
        );
        expect(screen.getByRole("button", { name: "Período de uso: Últimos 7 días" })).toBeTruthy();
    });

    it("offers a retry when usage cannot be read", async () => {
        api.getApiKeyUsage
            .mockRejectedValueOnce(new MikeApiError({ message: "Internal", status: 503 }))
            .mockResolvedValueOnce(usage());
        const user = userEvent.setup();
        render(<ApiKeyUsageSection orgId={null} now={now} />);

        const alert = await screen.findByRole("alert");
        expect(alert.textContent).not.toMatch(/Internal/);
        await user.click(screen.getByRole("button", { name: "Reintentar" }));
        expect(await screen.findByText(/en total/)).toBeTruthy();
    });
});
