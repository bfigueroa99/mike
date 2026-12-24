import {
    fireEvent,
    render,
    screen,
    waitFor,
    within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { PasswordSettingsSection } from "./PasswordSettingsSection";

const state = vi.hoisted(() => ({
    user: {
        id: "user-1",
        email: "alex@example.com",
        pendingEmail: null,
        createdWithGoogle: true,
    },
    passwordSet: false,
    setPassword: vi.fn(),
    syncPasswordSet: vi.fn(),
    requestPasswordReset: vi.fn(),
}));

vi.mock("@/app/contexts/AuthContext", () => ({
    useAuth: () => ({ user: state.user, setPassword: state.setPassword }),
}));

vi.mock("@/app/contexts/UserProfileContext", () => ({
    useUserProfile: () => ({
        profile: { passwordSet: state.passwordSet },
        syncPasswordSet: state.syncPasswordSet,
    }),
}));

vi.mock("@/app/lib/authApi", () => ({
    requestPasswordReset: state.requestPasswordReset,
}));

// The real popup lists factors and verifies a code against the auth API;
// here it is the hand-off point: open, then "verified".
vi.mock("@/app/components/popups/MfaVerificationPopup", () => ({
    MfaVerificationPopup: ({
        open,
        onVerified,
    }: {
        open: boolean;
        onVerified: () => void;
    }) =>
        open ? (
            <button type="button" onClick={onVerified}>
                Verify code
            </button>
        ) : null,
}));

describe("PasswordSettingsSection", () => {
    beforeEach(() => {
        state.user.createdWithGoogle = true;
        state.passwordSet = false;
        state.setPassword.mockReset();
        state.setPassword.mockResolvedValue(undefined);
        state.syncPasswordSet.mockReset();
        state.syncPasswordSet.mockImplementation(async () => {
            state.passwordSet = true;
            return true;
        });
        state.requestPasswordReset.mockReset();
        state.requestPasswordReset.mockResolvedValue(undefined);
    });

    it("lets a Google-created account add its first password", async () => {
        const user = userEvent.setup();
        render(<PasswordSettingsSection />);

        expect(screen.getByText("Crear contraseña", { selector: "p" })).toBeVisible();
        await user.click(
            screen.getByRole("button", { name: "Crear contraseña" }),
        );

        const dialog = screen.getByRole("dialog", { name: "Crear contraseña" });
        await waitFor(() =>
            expect(within(dialog).getByRole("button", { name: "Cerrar" })).toHaveFocus(),
        );
        await user.type(
            within(dialog).getByLabelText("Contraseña"),
            "securepass1",
        );
        await user.type(
            within(dialog).getByLabelText("Confirmar contraseña"),
            "securepass1",
        );
        await user.click(
            within(dialog).getByRole("button", { name: "Crear contraseña" }),
        );

        await waitFor(() =>
            expect(state.setPassword).toHaveBeenCalledWith("securepass1"),
        );
        expect(screen.getByText("Contraseña agregada a tu cuenta.")).toBeVisible();
    });

    it("keeps the reset-email flow for accounts that already have a password", async () => {
        state.passwordSet = true;
        const user = userEvent.setup();
        render(<PasswordSettingsSection />);

        expect(screen.getByText("Restablecer contraseña")).toBeVisible();
        await user.click(
            screen.getByRole("button", { name: "Enviar correo" }),
        );

        await waitFor(() =>
            expect(state.requestPasswordReset).toHaveBeenCalledWith(
                "alex@example.com",
            ),
        );
    });

    async function openAndSubmit(password: string) {
        const user = userEvent.setup();
        render(<PasswordSettingsSection />);
        await user.click(screen.getByRole("button", { name: "Crear contraseña" }));
        const dialog = screen.getByRole("dialog", { name: "Crear contraseña" });
        // Set the value in one event: typing character by character into a
        // controlled field inside the modal's focus trap is needlessly slow.
        fireEvent.change(within(dialog).getByLabelText("Contraseña"), {
            target: { value: password },
        });
        fireEvent.change(within(dialog).getByLabelText("Confirmar contraseña"), {
            target: { value: password },
        });
        await user.click(
            within(dialog).getByRole("button", { name: "Crear contraseña" }),
        );
        return dialog;
    }

    it("uses Mike's password policy rather than the provider's wording", async () => {
        state.setPassword.mockRejectedValue(
            Object.assign(new Error("Password should be at least 6 characters"), {
                status: 422,
                code: "weak_password",
            }),
        );

        const dialog = await openAndSubmit("securepass1");

        await waitFor(() =>
            expect(within(dialog).getByRole("alert")).toHaveTextContent(
                "Elige una contraseña más segura: al menos 10 caracteres, con letras, números y símbolos.",
            ),
        );
        expect(
            screen.queryByText(/at least 6 characters/),
        ).not.toBeInTheDocument();
    });

    it.each([
        [401, "insufficient_aal"],
        [403, "mfa_verification_required"],
    ])(
        "verifies and retries adding a password after %s %s",
        async (status, code) => {
            state.setPassword
                .mockRejectedValueOnce(
                    Object.assign(new Error("MFA verification required"), {
                        status,
                        code,
                    }),
                )
                .mockResolvedValueOnce(undefined);

            await openAndSubmit("correct-horse-battery");
            fireEvent.click(await screen.findByRole("button", { name: "Verify code" }));

            expect(
                await screen.findByText("Contraseña agregada a tu cuenta."),
            ).toBeInTheDocument();
            expect(state.setPassword).toHaveBeenCalledTimes(2);
        },
    );

    it("refuses a password past bcrypt's limit before calling the API", async () => {
        const dialog = await openAndSubmit("x".repeat(73));

        expect(state.setPassword).not.toHaveBeenCalled();
        expect(within(dialog).getByRole("alert")).toHaveTextContent(
            "La contraseña puede ocupar 72 bytes en UTF-8 como máximo. Las letras con tilde y los emojis pueden ocupar más de un byte.",
        );
    });

    it("says the reset email did not go out when the connection drops", async () => {
        state.passwordSet = true;
        state.requestPasswordReset.mockRejectedValue(
            new TypeError("Failed to fetch"),
        );
        const user = userEvent.setup();
        render(<PasswordSettingsSection />);

        await user.click(
            screen.getByRole("button", { name: "Enviar correo" }),
        );

        await waitFor(() =>
            expect(
                screen.getByText(
                    "Mike no pudo comunicarse con el servidor. Revisa tu conexión e inténtalo de nuevo.",
                ),
            ).toBeVisible(),
        );
    });
});
