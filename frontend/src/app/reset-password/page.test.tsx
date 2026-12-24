import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import ResetPasswordPage from "./page";

const { getAuthSession, updateAuthPassword, searchParams } = vi.hoisted(() => ({
    getAuthSession: vi.fn(),
    updateAuthPassword: vi.fn(),
    searchParams: new URLSearchParams(),
}));

vi.mock("next/navigation", () => ({
    useSearchParams: () => searchParams,
}));

vi.mock("@/app/lib/authApi", () => ({ getAuthSession, updateAuthPassword }));

vi.mock("@/app/components/site-logo", () => ({
    SiteLogo: () => <div>Mike</div>,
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

async function submitPassword(password: string) {
    const user = userEvent.setup();
    await user.type(await screen.findByLabelText("Contraseña nueva"), password);
    await user.type(screen.getByLabelText("Confirma la contraseña nueva"), password);
    await user.click(screen.getByRole("button", { name: "Actualizar la contraseña" }));
    return user;
}

describe("ResetPasswordPage", () => {
    beforeEach(() => {
        getAuthSession.mockReset();
        updateAuthPassword.mockReset();
        getAuthSession.mockResolvedValue({ id: "user-1" });
    });

    it("says what is wrong with a password the server rejects", async () => {
        updateAuthPassword.mockRejectedValue(
            Object.assign(new Error("Password is too weak"), {
                status: 422,
                code: "weak_password",
            }),
        );
        render(<ResetPasswordPage />);

        await submitPassword("correct-horse-battery");

        expect(await screen.findByRole("alert")).toHaveTextContent(
            "Elige una contraseña más segura: al menos 10 caracteres, con letras, números y símbolos.",
        );
    });

    it.each([
        [401, "insufficient_aal"],
        [403, "mfa_verification_required"],
    ])(
        "verifies and retries a password reset after %s %s",
        async (status, code) => {
            updateAuthPassword
                .mockRejectedValueOnce(
                    Object.assign(new Error("MFA verification required"), {
                        status,
                        code,
                    }),
                )
                .mockResolvedValueOnce({ user: { id: "user-1" } });
            render(<ResetPasswordPage />);

            const user = await submitPassword("correct-horse-battery");
            expect(screen.queryByRole("alert")).not.toBeInTheDocument();
            await user.click(await screen.findByRole("button", { name: "Verify code" }));

            expect(await screen.findByText("Contraseña actualizada")).toBeInTheDocument();
            expect(updateAuthPassword).toHaveBeenCalledTimes(2);
        },
    );

    it("retries with the password that was confirmed, not a later edit", async () => {
        let rejectFirst!: (reason: unknown) => void;
        updateAuthPassword
            .mockReturnValueOnce(
                new Promise((_resolve, reject) => {
                    rejectFirst = reject;
                }),
            )
            .mockResolvedValueOnce({ user: { id: "user-1" } });
        render(<ResetPasswordPage />);

        const user = await submitPassword("correct-horse-battery");
        // Typed while the first request is out: never confirmed.
        await user.type(screen.getByLabelText("Contraseña nueva"), "-edited");
        rejectFirst(
            Object.assign(new Error("MFA verification required"), {
                status: 401,
                code: "insufficient_aal",
            }),
        );
        await user.click(await screen.findByRole("button", { name: "Verify code" }));

        expect(await screen.findByText("Contraseña actualizada")).toBeInTheDocument();
        expect(updateAuthPassword).toHaveBeenCalledTimes(2);
        expect(updateAuthPassword).toHaveBeenLastCalledWith(
            "correct-horse-battery",
            true,
        );
    });

    it("refuses two passwords that do not match before calling the API", async () => {
        const user = userEvent.setup();
        render(<ResetPasswordPage />);
        await user.type(
            await screen.findByLabelText("Contraseña nueva"),
            "correct-horse-battery",
        );
        await user.type(
            screen.getByLabelText("Confirma la contraseña nueva"),
            "correct-horse-batteru{Enter}",
        );

        expect(await screen.findByRole("alert")).toHaveTextContent(
            "Las contraseñas no coinciden.",
        );
        expect(updateAuthPassword).not.toHaveBeenCalled();
    });

    it("refuses a password past bcrypt's limit before calling the API", async () => {
        render(<ResetPasswordPage />);

        await submitPassword("x".repeat(73));

        expect(updateAuthPassword).not.toHaveBeenCalled();
        expect(await screen.findByRole("alert")).toHaveTextContent(
            "La contraseña puede ocupar 72 bytes en UTF-8 como máximo. Las letras con tilde y los emojis pueden ocupar más de un byte.",
        );
    });

    it("blames the connection, not the link, when the request never lands", async () => {
        getAuthSession.mockRejectedValue(new TypeError("Failed to fetch"));
        render(<ResetPasswordPage />);

        expect(
            await screen.findByText(
                "Mike no pudo comunicarse con el servidor. Revisa tu conexión e inténtalo de nuevo.",
            ),
        ).toBeInTheDocument();
    });

    it("still calls a spent link spent", async () => {
        getAuthSession.mockRejectedValue(
            Object.assign(new Error("Session not found"), { status: 401 }),
        );
        render(<ResetPasswordPage />);

        expect(
            await screen.findByText(
                "Este enlace para restablecer la contraseña no es válido o ya venció.",
            ),
        ).toBeInTheDocument();
    });
});
