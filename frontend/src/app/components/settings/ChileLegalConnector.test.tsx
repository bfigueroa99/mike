import { act, render, renderHook, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ChileLegalConnectorStatus } from "@/app/lib/mikeApi";
import {
    ChileLegalConnectorModal,
    useChileLegalConnector,
    type ChileLegalConnector,
} from "./ChileLegalConnector";

const api = vi.hoisted(() => ({
    get: vi.fn(),
    setEnabled: vi.fn(),
    remove: vi.fn(),
}));

vi.mock("@/app/lib/mikeApi", async (original) => ({
    ...(await original<typeof import("@/app/lib/mikeApi")>()),
    getChileLegalConnector: api.get,
    setChileLegalConnectorEnabled: api.setEnabled,
    removeChileLegalConnector: api.remove,
}));

const NOT_INSTALLED: ChileLegalConnectorStatus = { installed: false, enabled: false };

beforeEach(() => {
    vi.clearAllMocks();
    api.get.mockResolvedValue(NOT_INSTALLED);
    api.setEnabled.mockImplementation(async (enabled: boolean) => ({ installed: true, enabled }));
    api.remove.mockResolvedValue(NOT_INSTALLED);
});

describe("useChileLegalConnector", () => {
    it("reads the status of the workspace it is given", async () => {
        api.get.mockResolvedValue({ installed: true, enabled: false });
        const { result } = renderHook(() => useChileLegalConnector("org-1"));
        expect(result.current.loading).toBe(true);
        await waitFor(() => expect(result.current.loading).toBe(false));
        expect(api.get).toHaveBeenCalledWith("org-1");
        expect(result.current).toMatchObject({ installed: true, enabled: false });
    });

    it("reads again when the workspace changes", async () => {
        const { result, rerender } = renderHook(
            ({ workspace }) => useChileLegalConnector(workspace),
            { initialProps: { workspace: "personal" } },
        );
        await waitFor(() => expect(result.current.loading).toBe(false));
        rerender({ workspace: "org-2" });
        await waitFor(() => expect(api.get).toHaveBeenLastCalledWith("org-2"));
    });

    it("is not installed and stops loading when the status cannot be read", async () => {
        api.get.mockRejectedValue(new Error("down"));
        const { result } = renderHook(() => useChileLegalConnector("personal"));
        await waitFor(() => expect(result.current.loadFailed).toBe(true));
        expect(result.current).toMatchObject({ loading: false, installed: false, enabled: false });
    });

    it("adds it by turning it on in its workspace", async () => {
        const { result } = renderHook(() => useChileLegalConnector("org-1"));
        await waitFor(() => expect(result.current.loading).toBe(false));
        await act(() => result.current.setEnabled(true));
        expect(api.setEnabled).toHaveBeenCalledWith(true, "org-1");
        expect(result.current).toMatchObject({ installed: true, enabled: true });
    });

    it("puts the switch back and rethrows when it is not saved", async () => {
        api.get.mockResolvedValue({ installed: true, enabled: true });
        api.setEnabled.mockRejectedValue(new Error("down"));
        const { result } = renderHook(() => useChileLegalConnector("personal"));
        await waitFor(() => expect(result.current.loading).toBe(false));
        await act(async () => {
            await expect(result.current.setEnabled(false)).rejects.toThrow("down");
        });
        expect(result.current).toMatchObject({ enabled: true, busy: false });
    });

    it("removes it from its workspace", async () => {
        api.get.mockResolvedValue({ installed: true, enabled: true });
        const { result } = renderHook(() => useChileLegalConnector("org-1"));
        await waitFor(() => expect(result.current.loading).toBe(false));
        await act(() => result.current.remove());
        expect(api.remove).toHaveBeenCalledWith("org-1");
        expect(result.current).toMatchObject({ installed: false, enabled: false, busy: false });
    });
});

describe("ChileLegalConnectorModal", () => {
    const connector = { busy: false } as ChileLegalConnector;

    it("says what it reads and what it does not, and offers Remove", async () => {
        const onRemove = vi.fn();
        const onClose = vi.fn();
        render(<ChileLegalConnectorModal open onClose={onClose} connector={connector} onRemove={onRemove} />);
        const dialog = screen.getByRole("dialog", { name: "Derecho chileno" });
        expect(dialog.textContent).toContain("Tribunal Constitucional");
        expect(dialog.textContent).toContain("Tribunales Tributarios y Aduaneros");
        expect(dialog.textContent).toContain("Tribunales Ambientales");
        expect(dialog.textContent).toContain("Corte Suprema");
        await userEvent.click(screen.getByRole("button", { name: "Quitar" }));
        expect(onRemove).toHaveBeenCalledTimes(1);
        await userEvent.click(screen.getByRole("button", { name: "Listo" }));
        expect(onClose).toHaveBeenCalled();
    });

    it("renders nothing while closed", () => {
        render(<ChileLegalConnectorModal open={false} onClose={vi.fn()} connector={connector} onRemove={vi.fn()} />);
        expect(screen.queryByRole("dialog")).toBeNull();
    });
});
