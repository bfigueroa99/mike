import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import SignupPage from "./page";

const { signup, startGoogleOAuth, refreshSession, replace, push, authState } = vi.hoisted(() => ({
    signup: vi.fn(),
    startGoogleOAuth: vi.fn(),
    refreshSession: vi.fn(),
    replace: vi.fn(),
    push: vi.fn(),
    authState: { isAuthenticated: false },
}));

vi.mock("next/navigation", () => ({
    useRouter: () => ({ replace, push }),
    useSearchParams: () => new URLSearchParams(),
}));

vi.mock("@/app/lib/authApi", () => ({
    signup,
    startGoogleOAuth,
}));

vi.mock("@/app/contexts/AuthContext", () => ({
    useAuth: () => ({
        isAuthenticated: authState.isAuthenticated,
        authLoading: false,
        refreshSession,
    }),
}));

vi.mock("@/app/components/site-logo", () => ({
    SiteLogo: () => <div>Mike</div>,
}));

const signInOptions = vi.hoisted(() => ({
    current: {
        options: { google: true, sso: true, setupRequired: false, signup: true },
        loaded: true,
        providersKnown: true,
    },
}));

vi.mock("@/app/hooks/useSignInOptions", () => ({
    useSignInOptions: () => signInOptions.current,
}));

describe("SignupPage", () => {
    beforeEach(() => {
        signInOptions.current = {
            options: { google: true, sso: true, setupRequired: false, signup: true },
            loaded: true,
            providersKnown: true,
        };
        signup.mockReset();
        startGoogleOAuth.mockReset();
        refreshSession.mockReset();
        replace.mockReset();
        push.mockReset();
        authState.isAuthenticated = false;
    });

    afterEach(() => {
        cleanup();
        vi.useRealTimers();
    });

    it.each([false, true])("does not restart onboarding after signup (leave page: %s)", async (leavePage) => {
        vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
        signup.mockResolvedValue({ requiresEmailConfirmation: false });
        let finishRefresh!: () => void;
        refreshSession.mockImplementation(() => new Promise<void>((resolve) => {
            finishRefresh = resolve;
        }));
        const view = render(<SignupPage />);
        fireEvent.change(screen.getByRole("textbox", { name: "Correo" }), {
            target: { value: "alex@example.com" },
        });
        fireEvent.change(screen.getByLabelText("Contraseña"), {
            target: { value: "secret1234" },
        });
        fireEvent.change(screen.getByLabelText("Confirma la contraseña"), {
            target: { value: "secret1234" },
        });
        await act(async () => {
            fireEvent.click(screen.getByRole("button", { name: "Crear cuenta" }));
        });

        // AuthContext publishes the user before refreshSession resolves.
        // The existing-session redirect must not race the signup handoff.
        authState.isAuthenticated = true;
        view.rerender(<SignupPage />);
        expect(replace).not.toHaveBeenCalled();
        await act(async () => finishRefresh());
        expect(screen.getByText("¡Cuenta creada!")).toBeVisible();

        if (leavePage) view.unmount();
        await act(async () => vi.advanceTimersByTime(2_000));
        if (leavePage) {
            expect(push).not.toHaveBeenCalled();
        } else {
            expect(push).toHaveBeenCalledExactlyOnceWith("/onboarding/profile");
        }
    });

    it("creates credentials and waits for email confirmation", async () => {
        signup.mockResolvedValue({
            user: { id: "user-1" },
            requiresEmailConfirmation: true,
        });
        const user = userEvent.setup();
        render(<SignupPage />);

        expect(screen.getByLabelText("Contraseña")).toHaveAttribute(
            "placeholder",
            "Mínimo 10 caracteres",
        );

        await user.type(
            screen.getByRole("textbox", { name: "Correo" }),
            "alex@example.com",
        );
        await user.type(screen.getByLabelText("Contraseña"), "secret1234");
        await user.type(
            screen.getByLabelText("Confirma la contraseña"),
            "secret1234",
        );
        await user.click(screen.getByRole("button", { name: "Crear cuenta" }));

        expect(signup).toHaveBeenCalledWith(
            "alex@example.com",
            "secret1234",
            "/onboarding/profile",
        );
        expect(push).toHaveBeenCalledWith("/signup/check-email");
    });

    async function fillAndSubmit(password = "secret1234") {
        const user = userEvent.setup();
        render(<SignupPage />);
        await user.type(
            screen.getByRole("textbox", { name: "Correo" }),
            "alex@example.com",
        );
        await user.type(screen.getByLabelText("Contraseña"), password);
        await user.type(screen.getByLabelText("Confirma la contraseña"), password);
        await user.click(screen.getByRole("button", { name: "Crear cuenta" }));
        return user;
    }

    it.each([
        [
            "an address that is already registered",
            Object.assign(new Error("User already registered"), {
                status: 422,
                code: "user_already_exists",
            }),
            "Ya hay una cuenta con este correo. Inicia sesión con ella.",
        ],
        [
            "too many attempts",
            Object.assign(new Error("Request rate limit reached"), {
                status: 429,
            }),
            "Demasiados intentos. Espera un momento e inténtalo de nuevo.",
        ],
        [
            "a dropped connection",
            new TypeError("Failed to fetch"),
            "Mike no pudo comunicarse con el servidor. Revisa tu conexión e inténtalo de nuevo.",
        ],
        [
            "a password the server calls weak",
            Object.assign(new Error("Password is too weak"), {
                status: 422,
                code: "weak_password",
            }),
            "Elige una contraseña más segura: al menos 10 caracteres, con letras, números y símbolos.",
        ],
    ])("explains %s", async (_label, thrown, shown) => {
        signup.mockRejectedValue(thrown);

        await fillAndSubmit();

        expect(await screen.findByRole("alert")).toHaveTextContent(shown);
    });

    it("shows a failure as a popup that can be dismissed", async () => {
        await fillAndSubmit("x".repeat(73));

        expect(await screen.findByRole("alert")).toHaveTextContent(
            "No fue posible crear tu cuenta",
        );
        await userEvent.click(
            screen.getByRole("button", { name: "Cerrar el aviso" }),
        );
        expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });

    it("rejects a password longer than bcrypt accepts before calling the API", async () => {
        await fillAndSubmit("x".repeat(73));

        expect(signup).not.toHaveBeenCalled();
        expect(await screen.findByRole("alert")).toHaveTextContent(
            "La contraseña puede ocupar 72 bytes en UTF-8 como máximo. Las letras con tilde y los emojis pueden ocupar más de un byte.",
        );
    });

    it("hides Google when the deployment has not configured it", () => {
        signInOptions.current = {
            options: { google: false, sso: false, setupRequired: false, signup: true },
            loaded: true,
            providersKnown: true,
        };
        render(<SignupPage />);
        expect(screen.getByRole("button", { name: "Crear cuenta" })).toBeInTheDocument();
        expect(screen.queryByRole("button", { name: "Continuar con Google" })).toBeNull();
    });

    it("explains that sign-up is closed instead of showing a form that cannot work", () => {
        signInOptions.current = {
            options: { google: false, sso: false, setupRequired: false, signup: false },
            loaded: true,
            providersKnown: true,
        };
        render(<SignupPage />);
        expect(
            screen.getByRole("heading", { name: "Todavía no se pueden crear cuentas" }),
        ).toBeInTheDocument();
        expect(screen.getByText(/no puede enviar correos de confirmación/)).toBeInTheDocument();
        expect(screen.getByRole("link", { name: "Iniciar sesión" })).toHaveAttribute("href", "/login");
        expect(screen.queryByRole("button", { name: "Crear cuenta" })).toBeNull();
    });

    it("sends the first visitor of a new deployment to setup", () => {
        signInOptions.current = {
            options: { google: false, sso: false, setupRequired: true, signup: true },
            loaded: true,
            providersKnown: true,
        };
        render(<SignupPage />);
        expect(replace).toHaveBeenCalledWith("/setup");
    });

    it("places Google after the primary signup action without offering SSO", () => {
        render(<SignupPage />);

        const signup = screen.getByRole("button", { name: "Crear cuenta" });
        const google = screen.getByRole("button", {
            name: "Continuar con Google",
        });
        expect(
            signup.compareDocumentPosition(google) &
                Node.DOCUMENT_POSITION_FOLLOWING,
        ).toBeTruthy();
        expect(
            screen.queryByRole("button", { name: "Continuar con SSO" }),
        ).not.toBeInTheDocument();
    });
});
