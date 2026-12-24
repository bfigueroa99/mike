import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ToastViewportUI, clearToasts } from "@mike/ui";
import {
    describeError as describeSharedError,
    reportedUpstreamMessage,
} from "@mike/client";
import { AuthApiError } from "./authApi";
import { MikeApiError, SCHEMA_OUT_OF_DATE_MESSAGE } from "./mikeApi";

// The Sentry SDK is not loaded in tests; what matters is which failures
// reach `reportError` and which do not.
const reported = vi.hoisted(() => ({
    reportError: vi.fn(),
    isReported: vi.fn(() => false),
}));
vi.mock("@/app/lib/errorReporting", () => ({
    reportError: reported.reportError,
    isReported: reported.isReported,
    reportApiFailure: vi.fn(),
    reportNetworkFailure: vi.fn(),
    setReportingUser: vi.fn(),
    scrubEvent: vi.fn(),
}));
import {
    UserVisibleError,
    describeError,
    errorCode,
    failedActionTitle,
    knownErrorCodeMessage,
    notifyError,
    notifyInfo,
    notifyPartialFailure,
    notifySuccess,
    supportMailtoFor,
    userFacingApiError,
    type UserErrorKind,
} from "./userFacingError";

describe("the fixed sentences of @mike/client", () => {
    // The kernel is shared with the Word add-in and writes in English. A
    // sentence it gains without an entry here would reach the screen as is.
    const failures: Record<UserErrorKind, unknown> = {
        offline: new UserVisibleError("x", { kind: "offline" }),
        network: new TypeError("Failed to fetch"),
        timeout: Object.assign(new Error("x"), { name: "TimeoutError" }),
        aborted: new DOMException("x", "AbortError"),
        unauthenticated: { status: 401 },
        forbidden: { status: 403 },
        not_found: { status: 404 },
        conflict: { status: 409 },
        validation: { status: 400 },
        payload_too_large: { status: 413 },
        rate_limited: { status: 429 },
        unavailable: { status: 503 },
        server: { status: 500 },
        unknown: new Error("x"),
    };

    const titles: Record<UserErrorKind, string> = {
        offline: "No tienes conexión",
        network: "Problema de conexión",
        timeout: "La solicitud tardó demasiado",
        aborted: "Cancelado",
        unauthenticated: "Hay que iniciar sesión",
        forbidden: "Sin permiso",
        not_found: "No se encontró",
        conflict: "Hubo otro cambio",
        validation: "Revisa los datos",
        payload_too_large: "Demasiado grande",
        rate_limited: "Demasiadas solicitudes",
        unavailable: "Servicio no disponible",
        server: "Algo salió mal",
        unknown: "Algo salió mal",
    };

    it.each(Object.entries(failures))(
        "says a %s failure in the interface's language",
        (kind, error) => {
            const shared = describeSharedError(error);
            const described = describeError(error);
            expect(described.kind).toBe(kind);
            expect(described.title).toBe(titles[kind as UserErrorKind]);
            if (kind !== "offline") {
                expect(described.message).not.toBe(shared.message);
            }
        },
    );

    it("translates a fixed sentence that arrives with a refusal", () => {
        const refusal = new MikeApiError({
            message: "The request could not be completed. Please try again.",
            status: 400,
        });
        expect(userFacingApiError(refusal, "x")).toBe(
            "No se pudo completar la solicitud. Inténtalo de nuevo.",
        );
        expect(
            describeError(
                new AuthApiError(429, null, "Authentication could not be completed.", null),
            ).message,
        ).toBe("No se pudo completar la autenticación.");
    });

    it("says the device is offline in the interface's language", () => {
        vi.stubGlobal("navigator", { onLine: false });
        expect(describeError(new TypeError("Failed to fetch")).message).toBe(
            "Tu equipo no tiene conexión. Revísala e inténtalo de nuevo.",
        );
        vi.unstubAllGlobals();
    });

    it.each(["upstream_unavailable", "schema_out_of_date", "gateway_misconfigured"])(
        "says %s in the interface's language",
        (code) => {
            const error = { status: 503, code };
            expect(describeError(error).message).not.toBe(
                reportedUpstreamMessage(code),
            );
        },
    );

    it("keeps a sentence the server wrote for this failure", () => {
        expect(
            describeError({ status: 400, message: "The filename is required." })
                .message,
        ).toBe("The filename is required.");
    });

    it("drops the action's own full stop from the title", () => {
        expect(failedActionTitle("cargar el chat.")).toBe(
            "No fue posible cargar el chat",
        );
    });
});

describe("userFacingApiError", () => {
    it("allows intentional client-error details", () => {
        const error = new MikeApiError({
            status: 400,
            message: "The filename is required.",
        });

        expect(userFacingApiError(error, "Fallback")).toBe(
            "The filename is required.",
        );
    });

    it("shows the intentional schema_out_of_date and upstream_unavailable messages despite the 5xx status", () => {
        const error = new MikeApiError({
            status: 503,
            code: "schema_out_of_date",
            message: SCHEMA_OUT_OF_DATE_MESSAGE,
        });
        expect(userFacingApiError(error, "Fallback")).toBe(
            "La base de datos del servidor necesita una actualización antes de poder cargar esto. Contacta a quien administra Mike.",
        );
        expect(
            userFacingApiError(
                new MikeApiError({ status: 503, code: "upstream_unavailable", message: "raw" }),
                "Fallback",
            ),
        ).toBe(
            "No hay comunicación con el servidor por ahora. Inténtalo de nuevo en un rato.",
        );
        // Any other 5xx code keeps the generic fallback.
        expect(
            userFacingApiError(
                new MikeApiError({ status: 503, code: "internal_error", message: "x" }),
                "Fallback",
            ),
        ).toBe("Fallback");
    });

    it("does not expose server or plain exception messages", () => {
        expect(
            userFacingApiError(
                new MikeApiError({
                    status: 500,
                    message: "relation user_profiles does not exist",
                }),
                "Please try again.",
            ),
        ).toBe("Please try again.");
        expect(
            userFacingApiError(
                new Error("getaddrinfo ENOTFOUND internal-db"),
                "Please try again.",
            ),
        ).toBe("Please try again.");
    });

    it("rejects non-client statuses and empty client-error messages", () => {
        expect(
            userFacingApiError(
                new MikeApiError({ status: 399, message: "Unexpected" }),
                "Fallback",
            ),
        ).toBe("Fallback");
        expect(
            userFacingApiError(
                new MikeApiError({ status: 400, message: "" }),
                "Fallback",
            ),
        ).toBe("Fallback");
    });
});

describe("errorCode", () => {
    it("returns null for values without a string code", () => {
        expect(errorCode(null)).toBeNull();
        expect(errorCode("invalid_credentials")).toBeNull();
        expect(errorCode({})).toBeNull();
        expect(errorCode({ code: 403 })).toBeNull();
    });
});

describe("knownErrorCodeMessage", () => {
    it("maps allowlisted codes and hides unknown ones", () => {
        const messages = { invalid_credentials: "Incorrect credentials." };
        expect(
            knownErrorCodeMessage(
                { code: "invalid_credentials" },
                messages,
                "Unable to log in.",
            ),
        ).toBe("Incorrect credentials.");
        expect(
            knownErrorCodeMessage(
                { code: "internal_provider_error" },
                messages,
                "Unable to log in.",
            ),
        ).toBe("Unable to log in.");
    });

    it("uses the fallback when no error code is available", () => {
        expect(
            knownErrorCodeMessage(
                new Error("provider failed"),
                { invalid_credentials: "Incorrect credentials." },
                "Unable to log in.",
            ),
        ).toBe("Unable to log in.");
    });
});

describe("notifyError", () => {
    beforeEach(() => {
        clearToasts();
        vi.spyOn(console, "warn").mockImplementation(() => {});
    });
    afterEach(() => {
        clearToasts();
        vi.restoreAllMocks();
    });

    it("shows a toast with Retry and Contact support for a server failure", () => {
        render(<ToastViewportUI />);
        const onRetry = vi.fn();
        const result: { described: ReturnType<typeof notifyError> } = {
            described: null,
        };
        act(() => {
            result.described = notifyError(
                new MikeApiError({
                    status: 500,
                    message: "internal",
                    requestId: "req-9",
                }),
                { action: "guardar el documento", onRetry },
            );
        });
        expect(result.described?.kind).toBe("server");
        const alert = screen.getByRole("alert");
        expect(alert).toHaveTextContent("No fue posible guardar el documento");
        expect(alert).not.toHaveTextContent("internal");
        expect(screen.getByRole("button", { name: "Reintentar" })).toBeVisible();
        const support = screen.getByRole("link", { name: "Contactar a soporte" });
        expect(support.getAttribute("href")).toMatch(
            /^mailto:support@mikeoss\.com\?/,
        );
        expect(decodeURIComponent(support.getAttribute("href") ?? "")).toContain(
            "Request ID: req-9",
        );
    });

    it("puts everything support needs in the email, on every route", () => {
        // The in-app form at /support has no backend route to post to, so
        // the email draft is the hand-off — and it has to carry enough to
        // find the request in the logs without the user quoting a document.
        for (const pathname of ["/documents/1", "/login"]) {
            clearToasts();
            const original = window.location;
            Object.defineProperty(window, "location", {
                configurable: true,
                writable: true,
                value: {
                    ...original,
                    href: `https://app.test${pathname}`,
                    pathname,
                    search: "",
                },
            });
            try {
                const { unmount } = render(<ToastViewportUI />);
                act(() => {
                    notifyError(
                        new MikeApiError({
                            status: 500,
                            message: "internal",
                            code: "internal_error",
                            requestId: "req-9",
                        }),
                        {
                            action: "guardar el documento",
                            supportNote: "While renaming Contract.docx",
                        },
                    );
                });
                const href = decodeURIComponent(
                    screen
                        .getByRole("link", { name: "Contactar a soporte" })
                        .getAttribute("href") ?? "",
                );
                expect(href.startsWith("mailto:support@mikeoss.com?")).toBe(true);
                expect(href).toContain("Request ID: req-9");
                expect(href).toContain("Error code: internal_error");
                expect(href).toContain("HTTP status: 500");
                expect(href).toContain(`Page: https://app.test${pathname}`);
                expect(href).toContain("Details: While renaming Contract.docx");
                // Support is a link, never an in-app action.
                expect(
                    screen.queryByRole("button", { name: "Contactar a soporte" }),
                ).toBeNull();
                unmount();
            } finally {
                Object.defineProperty(window, "location", {
                    configurable: true,
                    writable: true,
                    value: original,
                });
            }
        }
    });

    it("offers a way back to the login screen when the session is gone", () => {
        render(<ToastViewportUI />);
        const assign = vi.fn();
        const original = window.location;
        Object.defineProperty(window, "location", {
            configurable: true,
            writable: true,
            value: {
                ...original,
                pathname: "/documents/1",
                search: "?tab=edits",
                assign,
            },
        });
        try {
            act(() => {
                notifyError(new MikeApiError({ status: 401, message: "no" }));
            });
            act(() => {
                screen.getByRole("button", { name: "Iniciar sesión" }).click();
            });
            expect(assign).toHaveBeenCalledWith(
                "/login?next=%2Fdocuments%2F1%3Ftab%3Dedits",
            );
        } finally {
            Object.defineProperty(window, "location", {
                configurable: true,
                writable: true,
                value: original,
            });
        }
    });

    it("offers neither Retry nor support for a validation failure", () => {
        render(<ToastViewportUI />);
        act(() => {
            notifyError(
                new MikeApiError({
                    status: 400,
                    message: "Password must be at most 72 UTF-8 bytes. Accented characters and emoji can use more than one byte.",
                }),
                { onRetry: () => {} },
            );
        });
        // The server's sentence, in the interface's language (serverMessages.ts).
        expect(screen.getByRole("alert")).toHaveTextContent(
            "La contraseña puede ocupar 72 bytes en UTF-8 como máximo. Las letras con tilde y los emojis pueden ocupar más de un byte.",
        );
        expect(screen.queryByRole("button", { name: "Reintentar" })).toBeNull();
        expect(
            screen.queryByRole("link", { name: "Contactar a soporte" }),
        ).toBeNull();
    });

    it("stays silent for a cancellation", () => {
        render(<ToastViewportUI />);
        const result: { described: ReturnType<typeof notifyError> } = {
            described: undefined as unknown as null,
        };
        act(() => {
            result.described = notifyError(
                new DOMException("aborted", "AbortError"),
            );
        });
        expect(result.described).toBeNull();
        expect(screen.queryByRole("alert")).toBeNull();
    });

    it("collapses repeated failures sharing a dedupe key", () => {
        render(<ToastViewportUI />);
        act(() => {
            notifyError(new TypeError("Failed to fetch"), { dedupeKey: "poll" });
            notifyError(new TypeError("Failed to fetch"), { dedupeKey: "poll" });
        });
        expect(screen.getAllByRole("alert")).toHaveLength(1);
    });

    it("notifySuccess shows a status toast", () => {
        render(<ToastViewportUI />);
        act(() => {
            notifySuccess("Saved");
        });
        expect(screen.getByRole("status")).toHaveTextContent("Saved");
    });
});

describe("notifyError options", () => {
    beforeEach(() => {
        clearToasts();
        vi.spyOn(console, "warn").mockImplementation(() => {});
    });
    afterEach(() => {
        clearToasts();
        vi.restoreAllMocks();
    });

    it("honours support overrides and extra actions", () => {
        render(<ToastViewportUI />);
        const onOpen = vi.fn();
        act(() => {
            notifyError(new MikeApiError({ status: 500, message: "x" }), {
                support: false,
                actions: [{ label: "Open settings", onClick: onOpen }],
            });
            notifyError(
                new MikeApiError({ status: 400, message: "Bad input." }),
                { support: true, supportNote: "While renaming Contract.docx" },
            );
        });
        expect(
            screen.getByRole("button", { name: "Open settings" }),
        ).toBeVisible();
        const links = screen.getAllByRole("link", { name: "Contactar a soporte" });
        expect(links).toHaveLength(1);
        expect(decodeURIComponent(links[0].getAttribute("href") ?? "")).toContain(
            "Details: While renaming Contract.docx",
        );
    });

    it("notifyInfo shows a status toast with a title", () => {
        render(<ToastViewportUI />);
        act(() => {
            notifyInfo("Export started", "Heads up");
        });
        expect(screen.getByRole("status")).toHaveTextContent("Heads up");
        expect(screen.getByRole("status")).toHaveTextContent("Export started");
    });

    it("supportMailtoFor works without a window", () => {
        const win = globalThis.window;
        // @ts-expect-error simulate a non-browser runtime
        delete globalThis.window;
        try {
            const href = supportMailtoFor({
                kind: "server",
                title: "T",
                message: "M",
                retryable: true,
                supportable: true,
                status: 500,
                code: null,
                requestId: null,
                cause: null,
            });
            expect(href).not.toContain("Page:");
            expect(href).toContain("Client");
        } finally {
            globalThis.window = win;
        }
    });

    it("offers no Sign in action without a window to navigate", () => {
        const win = globalThis.window;
        // @ts-expect-error simulate a non-browser runtime
        delete globalThis.window;
        try {
            const described = notifyError(
                new MikeApiError({ status: 401, message: "no" }),
                { onRetry: () => undefined },
            );
            expect(described?.kind).toBe("unauthenticated");
        } finally {
            globalThis.window = win;
        }
        render(<ToastViewportUI />);
        expect(
            screen.queryByRole("button", { name: "Iniciar sesión" }),
        ).not.toBeInTheDocument();
    });

    it("keeps the diagnostic console line out of production", () => {
        const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
        vi.stubEnv("NODE_ENV", "production");
        try {
            notifyError(new MikeApiError({ status: 500, message: "boom" }));
            expect(warn).not.toHaveBeenCalled();
        } finally {
            vi.unstubAllEnvs();
            warn.mockRestore();
        }
    });
});

describe("what notifyError reports to Sentry", () => {
    beforeEach(() => {
        clearToasts();
        reported.reportError.mockClear();
        reported.isReported.mockReturnValue(false);
        vi.spyOn(console, "warn").mockImplementation(() => {});
    });
    afterEach(() => {
        clearToasts();
        vi.restoreAllMocks();
    });

    it("reports a throw it could not classify", () => {
        const bug = new Error("cannot read properties of undefined");
        act(() => {
            notifyError(bug, { action: "open the workflow" });
        });
        expect(reported.reportError).toHaveBeenCalledTimes(1);
        expect(reported.reportError).toHaveBeenCalledWith(bug, {
            tags: { component: "notify", action: "open the workflow" },
        });
    });

    it("reports a 5xx the API client did not already report, once", () => {
        act(() => {
            notifyError(new MikeApiError({ status: 500, message: "x" }));
        });
        expect(reported.reportError).toHaveBeenCalledTimes(1);
    });

    it("does not report a caught fault twice", () => {
        reported.isReported.mockReturnValue(true);
        act(() => { notifyError(new Error("already captured")); });
        expect(reported.reportError).not.toHaveBeenCalled();
    });

    it("does not report a 5xx twice", () => {
        reported.isReported.mockReturnValue(true);
        act(() => {
            notifyError(new MikeApiError({ status: 500, message: "x" }));
        });
        expect(reported.reportError).not.toHaveBeenCalled();
    });

    it("stays quiet for failures that are not faults", () => {
        act(() => {
            // An intentional 4xx answer.
            notifyError(new MikeApiError({ status: 400, message: "Bad." }));
            // The transport, already reported under component: mike-api.
            notifyError(new TypeError("Failed to fetch"));
            // A cancellation the user caused.
            notifyError(new DOMException("x", "AbortError"));
        });
        expect(reported.reportError).not.toHaveBeenCalled();
    });
});


describe("failed toast retries", () => {
    afterEach(() => clearToasts());

    it("reports a rejected retry and lets the user try again", async () => {
        clearToasts();
        render(<ToastViewportUI />);
        const onRetry = vi.fn().mockRejectedValueOnce(new TypeError("Failed to fetch"))
            .mockResolvedValueOnce(undefined);
        act(() => { notifyError(new TypeError("Failed to fetch"), {
            action: "cargar este documento", onRetry,
        }); });
        await act(async () => { screen.getByRole("button", { name: "Reintentar" }).click(); });
        expect(screen.getByRole("alert")).toHaveTextContent("No fue posible cargar este documento");
        await act(async () => { screen.getByRole("button", { name: "Reintentar" }).click(); });
        expect(onRetry).toHaveBeenCalledTimes(2);
        expect(screen.queryByRole("alert")).toBeNull();
    });
});

describe("notifyPartialFailure", () => {
    beforeEach(() => {
        clearToasts();
        reported.reportError.mockClear();
        vi.spyOn(console, "warn").mockImplementation(() => {});
    });
    afterEach(() => {
        clearToasts();
        vi.restoreAllMocks();
    });

    it("names what did not happen and retries only through the given closure", () => {
        render(<ToastViewportUI />);
        const onRetry = vi.fn();
        let described: ReturnType<typeof notifyPartialFailure> = null;
        act(() => {
            described = notifyPartialFailure(
                "2 documents could not be moved: a.pdf, b.pdf.",
                { action: "mover esos documentos", onRetry },
            );
        });

        const alert = screen.getByRole("alert");
        expect(alert).toHaveTextContent("No fue posible mover esos documentos");
        expect(alert).toHaveTextContent("2 documents could not be moved: a.pdf, b.pdf.");
        act(() => {
            screen.getByRole("button", { name: "Reintentar" }).click();
        });
        expect(onRetry).toHaveBeenCalledOnce();
        // The items' own requests were already reported by the API client.
        expect(described).toMatchObject({ kind: "conflict", retryable: true, supportable: false });
        expect(reported.reportError).not.toHaveBeenCalled();
        expect(screen.queryByRole("link", { name: "Contactar a soporte" })).toBeNull();
    });

    it("offers no Retry when there is nothing to re-run", () => {
        render(<ToastViewportUI />);
        let described: ReturnType<typeof notifyPartialFailure> = null;
        act(() => {
            described = notifyPartialFailure("1 folder could not be deleted.");
        });
        expect(described).toMatchObject({ retryable: false });
        expect(screen.getByRole("alert")).toHaveTextContent("1 folder could not be deleted.");
        expect(screen.queryByRole("button", { name: "Reintentar" })).toBeNull();
    });
});
