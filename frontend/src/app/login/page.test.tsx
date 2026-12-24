import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import LoginPage from "./page";
import { AuthApiError } from "@/app/lib/authApi";
import { GATEWAY_MISCONFIGURED_MESSAGE } from "@mike/client";
import { interfaceMessage } from "@/app/lib/userFacingError";

const {
    login,
    signup,
    startGoogleOAuth,
    refreshSession,
    retrySession,
    authState,
    replace,
    push,
    getUserProfile,
    completeUserOnboarding,
} = vi.hoisted(() => ({
    login: vi.fn(),
    signup: vi.fn(),
    startGoogleOAuth: vi.fn(),
    refreshSession: vi.fn(),
    retrySession: vi.fn(),
    authState: { error: null as string | null },
    replace: vi.fn(),
    push: vi.fn(),
    getUserProfile: vi.fn(),
    completeUserOnboarding: vi.fn(),
}));

vi.mock("next/navigation", () => ({
    useRouter: () => ({ replace, push }),
}));

vi.mock("@/app/lib/authApi", async (importOriginal) => ({
    ...(await importOriginal<typeof import("@/app/lib/authApi")>()),
    login,
    signup,
    startGoogleOAuth,
}));

vi.mock("@/app/lib/mikeApi", async (importOriginal) => ({
    ...(await importOriginal<typeof import("@/app/lib/mikeApi")>()),
    getUserProfile,
    completeUserOnboarding,
}));

vi.mock("@/app/contexts/AuthContext", () => ({
    SESSION_TOAST_KEY: "auth-session",
    useAuth: () => ({
        isAuthenticated: false,
        authLoading: false,
        refreshSession,
        retrySession,
        authError: authState.error,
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

describe("LoginPage", () => {
    beforeEach(() => {
        signInOptions.current = {
            options: { google: true, sso: true, setupRequired: false, signup: true },
            loaded: true,
            providersKnown: true,
        };
        authState.error = null;
        retrySession.mockReset();
        login.mockReset();
        signup.mockReset();
        startGoogleOAuth.mockReset();
        delete (window as { mikeDesktop?: unknown }).mikeDesktop;
        refreshSession.mockReset();
        refreshSession.mockResolvedValue(null);
        replace.mockReset();
        push.mockReset();
        getUserProfile
            .mockReset()
            .mockResolvedValue({ onboardingComplete: true });
        completeUserOnboarding
            .mockReset()
            .mockResolvedValue({ onboardingComplete: true });
    });

    it("allows an existing account to submit a password shorter than the new minimum", async () => {
        login.mockResolvedValue({ user: { id: "user-1" } });
        const user = userEvent.setup();
        render(<LoginPage />);

        expect(screen.getByLabelText("Contraseña")).not.toHaveAttribute(
            "placeholder",
        );

        await user.type(
            screen.getByRole("textbox", { name: "Correo" }),
            "existing@example.com",
        );
        await user.type(screen.getByLabelText("Contraseña"), "oldpass");
        await user.click(screen.getByRole("button", { name: "Iniciar sesión" }));

        expect(login).toHaveBeenCalledWith("existing@example.com", "oldpass");
        expect(push).toHaveBeenCalledWith("/onboarding/profile");
    });

    it.each([
        [
            "a specific GoTrue code",
            Object.assign(new Error("Invalid login credentials"), {
                status: 400,
                code: "invalid_credentials",
            }),
            "El correo o la contraseña no son correctos.",
        ],
        [
            // The same words as a wrong password: which addresses have an
            // account is not the sign-in form's to tell.
            "an address without an account",
            Object.assign(new Error("User not found"), {
                status: 400,
                code: "user_not_found",
            }),
            "El correo o la contraseña no son correctos.",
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
    ])("explains %s instead of a generic line", async (_label, thrown, shown) => {
        login.mockRejectedValue(thrown);
        const user = userEvent.setup();
        render(<LoginPage />);

        await user.type(
            screen.getByRole("textbox", { name: "Correo" }),
            "person@example.com",
        );
        await user.type(screen.getByLabelText("Contraseña"), "correct-horse");
        await user.click(screen.getByRole("button", { name: "Iniciar sesión" }));

        expect(await screen.findByRole("alert")).toHaveTextContent(shown);
    });

    it("offers Retry for a failure that may pass on a second attempt", async () => {
        login.mockRejectedValueOnce(new TypeError("Failed to fetch"));
        login.mockResolvedValueOnce({ user: { id: "user-1" } });
        const user = userEvent.setup();
        render(<LoginPage />);

        await user.type(
            screen.getByRole("textbox", { name: "Correo" }),
            "person@example.com",
        );
        await user.type(screen.getByLabelText("Contraseña"), "correct-horse");
        await user.click(screen.getByRole("button", { name: "Iniciar sesión" }));

        await user.click(await screen.findByRole("button", { name: "Reintentar" }));

        expect(login).toHaveBeenCalledTimes(2);
        expect(push).toHaveBeenCalledWith("/onboarding/profile");
    });

    it("places Google and SSO after the primary login action", () => {
        render(<LoginPage />);

        const login = screen.getByRole("button", { name: "Iniciar sesión" });
        const google = screen.getByRole("button", {
            name: "Continuar con Google",
        });
        const sso = screen.getByRole("button", { name: "Continuar con SSO" });
        expect(
            login.compareDocumentPosition(google) &
                Node.DOCUMENT_POSITION_FOLLOWING,
        ).toBeTruthy();
        expect(
            google.compareDocumentPosition(sso) &
                Node.DOCUMENT_POSITION_FOLLOWING,
        ).toBeTruthy();
    });
    it("offers only the providers the deployment has configured", () => {
        signInOptions.current = {
            options: { google: false, sso: false, setupRequired: false, signup: true },
            loaded: true,
            providersKnown: true,
        };
        render(<LoginPage />);
        expect(screen.getByRole("button", { name: "Iniciar sesión" })).toBeInTheDocument();
        expect(screen.queryByRole("button", { name: "Continuar con Google" })).toBeNull();
        expect(screen.queryByRole("button", { name: "Continuar con SSO" })).toBeNull();
    });

    it("shows no provider buttons until the deployment has said which it offers", () => {
        signInOptions.current = {
            options: { google: true, sso: true, setupRequired: false, signup: true },
            loaded: false,
            providersKnown: false,
        };
        render(<LoginPage />);
        expect(screen.queryByRole("button", { name: "Continuar con Google" })).toBeNull();
        expect(screen.queryByRole("button", { name: "Continuar con SSO" })).toBeNull();
    });

    it("draws the hinted provider buttons before the deployment's own answer arrives", () => {
        // The server rendered the page with a provider hint: the buttons
        // are in the first paint, so the card does not grow afterwards.
        signInOptions.current = {
            options: { google: true, sso: false, setupRequired: false, signup: true },
            loaded: false,
            providersKnown: true,
        };
        render(<LoginPage />);
        expect(screen.getByRole("button", { name: "Continuar con Google" })).toBeInTheDocument();
        expect(screen.queryByRole("button", { name: "Continuar con SSO" })).toBeNull();
    });

    it("sends the first visitor of a new deployment to setup", () => {
        signInOptions.current = {
            options: { google: false, sso: false, setupRequired: true, signup: true },
            loaded: true,
            providersKnown: true,
        };
        render(<LoginPage />);
        expect(replace).toHaveBeenCalledWith("/setup");
    });

    it("hides the guest button outside the Mac desktop shell", async () => {
        // window.mikeDesktop only exists inside the Electron shell, and only
        // its local ("everything on this Mac") mode answers with credentials.
        // In a browser and against Mike Cloud this page must be unchanged.
        render(<LoginPage />);
        expect(
            screen.queryByRole("button", { name: "Continuar en este Mac" }),
        ).toBeNull();
    });

    it("signs a returning guest in with the shell's credentials", async () => {
        (window as unknown as Record<string, unknown>).mikeDesktop = {
            guestCredentials: () =>
                Promise.resolve({
                    email: "guest@mike.local",
                    password: "per-install-secret",
                }),
        };
        login.mockResolvedValue({ user: { id: "guest-1" } });
        const user = userEvent.setup();
        render(<LoginPage />);

        const button = await screen.findByRole("button", {
            name: "Continuar en este Mac",
        });
        await user.click(button);

        expect(login).toHaveBeenCalledWith(
            "guest@mike.local",
            "per-install-secret",
        );
        expect(signup).not.toHaveBeenCalled();
        // The session lives in an httpOnly cookie, so the context must re-read
        // it before the router leaves for a gated route.
        expect(refreshSession).toHaveBeenCalled();
        expect(push).toHaveBeenCalledWith("/assistant");
        expect(completeUserOnboarding).not.toHaveBeenCalled();
    });

    it("falls back to signup the first time a guest ever clicks", async () => {
        (window as unknown as Record<string, unknown>).mikeDesktop = {
            guestCredentials: () =>
                Promise.resolve({
                    email: "guest@mike.local",
                    password: "per-install-secret",
                }),
        };
        // No such account yet: /auth/login 401s, and the local stack
        // autoconfirms the signup that follows.
        login.mockRejectedValue(
            new AuthApiError(401, "invalid_credentials", "Invalid credentials"),
        );
        getUserProfile.mockResolvedValue({ onboardingComplete: false });
        signup.mockResolvedValue({
            user: { id: "guest-1" },
            requiresEmailConfirmation: false,
        });
        const user = userEvent.setup();
        render(<LoginPage />);

        await user.click(
            await screen.findByRole("button", { name: "Continuar en este Mac" }),
        );

        expect(signup).toHaveBeenCalledWith(
            "guest@mike.local",
            "per-install-secret",
            "/onboarding/profile",
        );
        expect(completeUserOnboarding).toHaveBeenCalledWith();
        expect(push).toHaveBeenCalledWith("/assistant");
    });

    it("does not register an account after a network failure", async () => {
        window.mikeDesktop = {
            guestCredentials: async () => ({
                email: "guest@mike.local",
                password: "secret",
            }),
        };
        login.mockRejectedValue(new TypeError("Failed to fetch"));
        render(<LoginPage />);
        await userEvent.click(
            await screen.findByRole("button", { name: "Continuar en este Mac" }),
        );
        expect(signup).not.toHaveBeenCalled();
        expect(push).not.toHaveBeenCalled();
        expect(screen.getByRole("alert")).toHaveTextContent(
            "Mike no pudo comunicarse con el servidor",
        );
        login.mockResolvedValueOnce({ user: { id: "guest-1" } });
        await userEvent.click(screen.getByRole("button", { name: "Reintentar" }));
        expect(login).toHaveBeenLastCalledWith("guest@mike.local", "secret");
        expect(signup).not.toHaveBeenCalled();
        expect(push).toHaveBeenCalledWith("/assistant");
    });
});


it("retries a failed session refresh without submitting the empty login form", async () => {
    authState.error = "Unable to check your session.";
    retrySession.mockRejectedValueOnce(new TypeError("Failed to fetch")).mockResolvedValueOnce(null);
    render(<LoginPage />);
    await userEvent.click(screen.getByRole("button", { name: "Reintentar" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Mike no pudo comunicarse con el servidor");
    await userEvent.click(screen.getByRole("button", { name: "Reintentar" }));
    expect(retrySession).toHaveBeenCalledTimes(2);
    expect(login).not.toHaveBeenCalled();
});

it("does not offer Retry when the server has no usable API_BASE_URL", () => {
    // As AuthContext hands it over: already in the interface's language.
    authState.error = interfaceMessage(GATEWAY_MISCONFIGURED_MESSAGE);
    render(<LoginPage />);
    expect(screen.getByRole("alert")).toHaveTextContent(
        "Este servidor todavía no está configurado",
    );
    expect(screen.queryByRole("button", { name: "Reintentar" })).not.toBeInTheDocument();
});

it("shows the session warning as a popup that can be dismissed", async () => {
    authState.error = "We could not check your session. Please try again.";
    render(<LoginPage />);
    expect(screen.getByRole("alert")).toHaveTextContent(
        "No fue posible comprobar tu sesión",
    );
    expect(screen.getByRole("alert")).toHaveTextContent(
        "We could not check your session. Please try again.",
    );
    await userEvent.click(
        screen.getByRole("button", { name: "Cerrar el aviso" }),
    );
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
});

it("shows a sign-in failure in the popup ahead of the session warning", async () => {
    authState.error = "We could not check your session. Please try again.";
    login.mockRejectedValue(
        new AuthApiError(401, "invalid_credentials", "Invalid credentials"),
    );
    const user = userEvent.setup();
    render(<LoginPage />);
    await user.type(
        screen.getByRole("textbox", { name: "Correo" }),
        "person@example.com",
    );
    await user.type(screen.getByLabelText("Contraseña"), "wrong-password");
    await user.click(screen.getByRole("button", { name: "Iniciar sesión" }));

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("No fue posible iniciar sesión");
    expect(alert).toHaveTextContent("El correo o la contraseña no son correctos.");
    expect(screen.getAllByRole("alert")).toHaveLength(1);

    // Dismissing it brings back the warning it was covering.
    await user.click(screen.getByRole("button", { name: "Cerrar el aviso" }));
    expect(screen.getByRole("alert")).toHaveTextContent(
        "We could not check your session",
    );
});
