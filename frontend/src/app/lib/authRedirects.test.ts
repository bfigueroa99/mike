import { afterEach, describe, expect, it, vi } from "vitest";
import {
    authErrorDescription,
    safeAuthNext,
} from "./authRedirects";

afterEach(() => {
    vi.unstubAllGlobals();
});

describe("safeAuthNext", () => {
    it("allows known internal destinations with query parameters", () => {
        expect(safeAuthNext("/settings?emailChange=processed")).toBe(
            "/settings?emailChange=processed",
        );
        expect(safeAuthNext("/reset-password")).toBe("/reset-password");
        expect(safeAuthNext("/onboarding/profile")).toBe("/onboarding/profile");
        expect(safeAuthNext("/onboarding/invitations")).toBe("/onboarding/invitations");
    });

    it.each([
        "assistant",
        "https://evil.example",
        "//evil.example/path",
        "/unknown",
        "/settings\\evil",
        "/settings\n/assistant",
    ])("rejects unsafe destination %s", (candidate) => {
        expect(safeAuthNext(candidate)).toBe("/assistant");
    });

    it("uses a caller-provided fallback when no destination is supplied", () => {
        expect(safeAuthNext(undefined, "/login")).toBe("/login");
    });
});

describe("authErrorDescription", () => {
    it("reads provider errors from query parameters or implicit-flow hashes", () => {
        expect(
            authErrorDescription("?error_description=Expired+link", ""),
        ).toBe("Este enlace de confirmación no es válido o ya venció.");
        expect(
            authErrorDescription("", "#error=access_denied"),
        ).toBe("El inicio de sesión se canceló o se rechazó.");
        expect(authErrorDescription("?error=query_error", "")).toBe(
            "No se pudo iniciar sesión. Inténtalo de nuevo.",
        );
        expect(
            authErrorDescription("", "#error_description=Invalid+request"),
        ).toBe("Este enlace de confirmación no es válido o ya venció.");
        expect(authErrorDescription("", "")).toBeNull();
    });
});
