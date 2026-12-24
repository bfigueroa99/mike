import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ApiKeyField } from "./ApiKeyField";
import { ToastViewportUI, clearToasts } from "@mike/ui";

const { needsMfaVerification } = vi.hoisted(() => ({
    needsMfaVerification: vi.fn(),
}));

vi.mock("@/app/components/popups/MfaVerificationPopup", () => ({
    needsMfaVerification,
    MfaVerificationPopup: () => null,
}));

vi.mock("@/app/lib/mikeApi", async (importOriginal) => ({
    ...await importOriginal<typeof import("@/app/lib/mikeApi")>(),
    isMfaRequiredError: () => false,
}));

function renderField(overrides: {
    onSave?: (value: string) => Promise<boolean>;
    onRemove?: () => Promise<boolean>;
    hasSavedKey?: boolean;
    owner?: "your" | "the organization's";
}) {
    render(
        <>
            <ApiKeyField
                label="Anthropic API key"
                hasSavedKey={overrides.hasSavedKey ?? false}
                onSave={overrides.onSave ?? (async () => true)}
                onRemove={overrides.onRemove ?? (async () => true)}
                owner={overrides.owner}
            />
            <ToastViewportUI />
        </>,
    );
    return screen.getByLabelText("Anthropic API key") as HTMLInputElement;
}

describe("ApiKeyField", () => {
    beforeEach(() => {
        clearToasts();
        needsMfaVerification.mockReset();
        needsMfaVerification.mockResolvedValue(false);
        vi.spyOn(console, "error").mockImplementation(() => {});
    });

    afterEach(() => {
        clearToasts();
    });

    it("names the organization as the owner of a key it could not save", async () => {
        const user = userEvent.setup();
        renderField({
            onSave: async () => false,
            owner: "the organization's",
        });

        await user.type(screen.getByLabelText("Anthropic API key"), "sk-test");
        await user.click(screen.getByRole("button", { name: "Guardar" }));

        const alert = await screen.findByRole("alert");
        expect(alert).toHaveTextContent(
            "No fue posible guardar «Anthropic API key» de la organización",
        );
        expect(alert).toHaveTextContent(
            "Mike no pudo guardar «Anthropic API key» de la organización. La clave no cambió.",
        );
    });

    it("reports a refused save in a toast with a retry, not an alert", async () => {
        const alertSpy = vi.fn();
        vi.stubGlobal("alert", alertSpy);
        const onSave = vi
            .fn<() => Promise<boolean>>()
            .mockResolvedValueOnce(false)
            .mockResolvedValueOnce(true);
        const user = userEvent.setup();
        renderField({ onSave });

        await user.type(screen.getByLabelText("Anthropic API key"), "sk-test");
        await user.click(screen.getByRole("button", { name: "Guardar" }));

        const toast = await screen.findByRole("alert");
        expect(toast).toHaveTextContent("No fue posible guardar «Anthropic API key»");
        expect(toast).toHaveTextContent(
            "Mike no pudo guardar tu «Anthropic API key». La clave no cambió.",
        );
        expect(alertSpy).not.toHaveBeenCalled();

        await user.click(
            await screen.findByRole("button", { name: "Reintentar" }),
        );
        expect(onSave).toHaveBeenCalledTimes(2);

        vi.unstubAllGlobals();
    });

    it("explains a network failure instead of echoing it", async () => {
        const onSave = vi
            .fn<() => Promise<boolean>>()
            .mockRejectedValue(new TypeError("Failed to fetch"));
        const user = userEvent.setup();
        renderField({ onSave });

        await user.type(screen.getByLabelText("Anthropic API key"), "sk-test");
        await user.click(screen.getByRole("button", { name: "Guardar" }));

        expect(await screen.findByRole("alert")).toHaveTextContent(
            "Mike no pudo comunicarse con el servidor. Revisa tu conexión e inténtalo de nuevo.",
        );
    });

    it("does not resend the old key when Retry follows a correction", async () => {
        const onSave = vi
            .fn<(value: string) => Promise<boolean>>()
            .mockResolvedValue(false);
        const user = userEvent.setup();
        renderField({ onSave });

        const input = screen.getByLabelText("Anthropic API key");
        await user.type(input, "sk-typo");
        await user.click(screen.getByRole("button", { name: "Guardar" }));
        expect(await screen.findByRole("alert")).toBeInTheDocument();

        // The user fixes the key before reaching for the toast.
        await user.clear(input);
        await user.type(input, "sk-correct");
        await user.click(await screen.findByRole("button", { name: "Reintentar" }));

        // The stale value is never sent again...
        expect(onSave).toHaveBeenCalledTimes(1);
        expect(onSave).toHaveBeenCalledWith("sk-typo");
        // ...and the user is told why nothing happened.
        expect(await screen.findByRole("status")).toHaveTextContent(
            "cambió después de ese intento",
        );
        expect(input).toHaveValue("sk-correct");
    });

    it("retries the same key when the field is untouched", async () => {
        const onSave = vi
            .fn<(value: string) => Promise<boolean>>()
            .mockResolvedValueOnce(false)
            .mockResolvedValueOnce(true);
        const user = userEvent.setup();
        renderField({ onSave });

        await user.type(screen.getByLabelText("Anthropic API key"), "sk-same");
        await user.click(screen.getByRole("button", { name: "Guardar" }));
        await user.click(await screen.findByRole("button", { name: "Reintentar" }));

        expect(onSave).toHaveBeenCalledTimes(2);
        expect(onSave).toHaveBeenLastCalledWith("sk-same");
    });

    it("reports a refused removal and leaves the key in place", async () => {
        const onRemove = vi.fn<() => Promise<boolean>>().mockResolvedValue(false);
        const user = userEvent.setup();
        renderField({ onRemove, hasSavedKey: true });

        await user.click(screen.getByRole("button", { name: "Quitar" }));

        expect(await screen.findByRole("alert")).toHaveTextContent(
            "Mike no pudo quitar tu «Anthropic API key». La clave sigue guardada.",
        );
    });
});

// Ported from #495, which introduced the saved-key mask, and #498. The mask
// behaviour is unchanged by #496; only the failure surface moved from a
// blocking popup to the shared toast.
describe("ApiKeyField saved-key mask", () => {
    beforeEach(() => {
        clearToasts();
        needsMfaVerification.mockReset();
        needsMfaVerification.mockResolvedValue(false);
    });
    afterEach(() => {
        clearToasts();
    });

    it("shows a masked value when a key is saved", () => {
        const input = renderField({ hasSavedKey: true });

        expect(input.type).toBe("password");
        expect(input.value.length).toBeGreaterThan(0);
        expect(input.readOnly).toBe(true);
        expect(screen.queryByText("Saved key hidden")).toBeNull();
    });

    it("shows an empty input when no key is saved", () => {
        const input = renderField({});

        expect(input.value).toBe("");
        expect(input.placeholder).toBe("");
        expect(input.readOnly).toBe(false);
    });

    it("clears the mask on focus so a replacement key can be entered", async () => {
        const user = userEvent.setup();
        const onSave = vi.fn<() => Promise<boolean>>().mockResolvedValue(true);
        const input = renderField({ hasSavedKey: true, onSave });

        await user.click(input);
        expect(input.value).toBe("");
        expect(input.readOnly).toBe(false);

        await user.type(input, "new-key");
        await user.click(screen.getByRole("button", { name: "Guardar" }));

        expect(onSave).toHaveBeenCalledWith("new-key");
    });

    it("restores the mask when focus leaves without a new key", async () => {
        const user = userEvent.setup();
        const input = renderField({ hasSavedKey: true });

        await user.click(input);
        await user.tab();

        expect(input.value.length).toBeGreaterThan(0);
        expect(input.readOnly).toBe(true);
    });

    it("reports a removal that throws, not only one that returns false", async () => {
        vi.spyOn(console, "error").mockImplementation(() => {});
        const user = userEvent.setup();
        renderField({
            hasSavedKey: true,
            onRemove: vi
                .fn<() => Promise<boolean>>()
                .mockRejectedValue(new Error("network unavailable")),
        });

        await user.click(screen.getByRole("button", { name: "Quitar" }));

        expect(await screen.findByRole("alert")).toHaveTextContent(
            "No fue posible quitar «Anthropic API key»",
        );
    });
});
