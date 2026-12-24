import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AppToasts, clearToasts, showToast } from "./toast";

describe("AppToasts", () => {
    beforeEach(() => {
        clearToasts();
        vi.useFakeTimers();
    });
    afterEach(() => {
        clearToasts();
        vi.useRealTimers();
        vi.unstubAllGlobals();
    });

    it("shows one offline notice while offline and a recovery notice after", () => {
        vi.stubGlobal("navigator", { ...navigator, onLine: true });
        render(<AppToasts />);
        expect(screen.queryByRole("alert")).toBeNull();

        act(() => {
            window.dispatchEvent(new Event("offline"));
            window.dispatchEvent(new Event("offline"));
        });
        expect(screen.getAllByRole("alert")).toHaveLength(1);
        expect(screen.getByRole("alert")).toHaveTextContent("No tienes conexión");

        act(() => {
            vi.advanceTimersByTime(60_000);
        });
        expect(screen.getByRole("alert")).toBeVisible();

        act(() => {
            window.dispatchEvent(new Event("online"));
        });
        expect(screen.queryByRole("alert")).toBeNull();
        expect(screen.getByRole("status")).toHaveTextContent(
            "Volvió la conexión",
        );
    });

    it("keeps the offline notice through transient notifications until reconnecting", () => {
        vi.stubGlobal("navigator", { ...navigator, onLine: false });
        render(<AppToasts />);

        act(() => {
            for (let i = 0; i < 4; i += 1) {
                showToast({ tone: "success", title: `Saved ${i}` });
            }
        });
        expect(screen.getByRole("alert")).toHaveTextContent("No tienes conexión");
        expect(screen.getAllByRole("status")).toHaveLength(2);
        expect(screen.queryByText("Saved 0")).toBeNull();

        act(() => {
            window.dispatchEvent(new Event("online"));
        });
        expect(screen.queryByRole("alert")).toBeNull();
        expect(screen.getByText("Volvió la conexión")).toBeVisible();
    });

    it("draws an error as a WarningPopup in the notification column, with its actions", () => {
        vi.stubGlobal("navigator", { ...navigator, onLine: true });
        const onRetry = vi.fn();
        render(<AppToasts />);

        act(() => {
            showToast({
                tone: "error",
                title: "No fue posible obtener una respuesta",
                message: "Select another model.",
                actions: [{ label: "Reintentar", onClick: onRetry }],
                supportHref: "mailto:support@example.com",
            });
            showToast({ tone: "success", title: "Changes saved" });
        });

        const region = screen.getByRole("region", { name: "Notificaciones" });
        const warning = screen.getByRole("alert");
        expect(region).toContainElement(warning);
        expect(region).toContainElement(screen.getByRole("status"));
        expect(warning).toHaveTextContent("Select another model.");
        expect(
            within(warning).getByRole("link", { name: "Contactar a soporte" }),
        ).toHaveAttribute("href", "mailto:support@example.com");
        // Retry is the primary action, so Contact support is plain text.
        expect(
            within(warning).getByRole("link", { name: "Contactar a soporte" }),
        ).not.toHaveClass("bg-gray-950/88");
        expect(
            within(warning).getByRole("button", { name: "Reintentar" }),
        ).toHaveClass("bg-gray-950/88");

        // A warning stays until the user closes it.
        act(() => {
            vi.advanceTimersByTime(60_000);
        });
        expect(screen.getByRole("alert")).toBeVisible();
        expect(screen.queryByRole("status")).toBeNull();

        fireEvent.click(within(warning).getByRole("button", { name: "Reintentar" }));
        expect(onRetry).toHaveBeenCalledOnce();
        expect(screen.queryByRole("alert")).toBeNull();
    });

    it("closes a warning from its dismiss button", () => {
        vi.stubGlobal("navigator", { ...navigator, onLine: true });
        render(<AppToasts />);
        act(() => {
            showToast({ tone: "error", title: "Upload failed." });
        });

        fireEvent.click(screen.getByRole("button", { name: "Cerrar el aviso" }));
        expect(screen.queryByRole("alert")).toBeNull();
    });

    it("raises the notice immediately when mounted offline", () => {
        vi.stubGlobal("navigator", { ...navigator, onLine: false });
        render(<AppToasts />);
        expect(screen.getByRole("alert")).toHaveTextContent("No tienes conexión");
    });
});
