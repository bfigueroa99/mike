"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import {
    InputUI,
    PillButtonUI,
    pillButtonUIClassName,
    authGlassCardUIClassName,
    authInputUIClassName,
} from "@mike/ui";
import { SiteLogo } from "@/app/components/site-logo";
import {
    MIN_PASSWORD_LENGTH,
    isPasswordTooLong,
    maximumPasswordMessage,
    minimumPasswordMessage,
} from "@/app/components/auth/passwordPolicy";
import {
    PASSWORD_LENGTH_MESSAGE,
    authMessages,
} from "@/app/lib/authMessages";
import { getAuthSession, updateAuthPassword } from "@/app/lib/authApi";
import { FieldLabel } from "@/app/components/ui/form-field";
import { MfaVerificationPopup } from "@/app/components/popups/MfaVerificationPopup";
import {
    describeError,
    supportMailtoFor,
    type UserFacingError,
} from "@/app/lib/userFacingError";
import { t } from "@/app/lib/i18n";

const INVALID_RESET_LINK = t(
    "This password-reset link is invalid or has expired.",
);

/** The shared auth table with this screen's deltas: here every session-
 *  shaped failure is really "your reset link is no longer usable". */
const RESET_ERROR_MESSAGES = authMessages({
    validation_failed: PASSWORD_LENGTH_MESSAGE,
    invalid_request: PASSWORD_LENGTH_MESSAGE,
    otp_expired: t("This password-reset link has expired. Request a new one."),
    session_expired: t("This password-reset link has expired. Request a new one."),
    session_not_found:
        t("This password-reset link is invalid or has expired. Request a new one."),
    cookie_session_required:
        t("This password-reset link is invalid or has expired. Request a new one."),
    reauthentication_needed: t("Log in again before changing your password."),
});

function ResetPasswordContent() {
    const searchParams = useSearchParams();
    const [ready, setReady] = useState(false);
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [failure, setFailure] = useState<UserFacingError | null>(null);
    // The password that passed this form's checks and is waiting for the
    // authenticator. The retry sends this value, not whatever the fields
    // hold by then.
    const [passwordAwaitingMfa, setPasswordAwaitingMfa] = useState<
        string | null
    >(null);
    const preview =
        process.env.NODE_ENV !== "production"
            ? searchParams.get("preview")
            : null;
    const isVerifyingPreview = preview === "reset-verifying";
    const isUnavailablePreview = preview === "reset-unavailable";
    const displayedReady = isUnavailablePreview || ready;
    const displayedError = isUnavailablePreview
        ? INVALID_RESET_LINK
        : error;
    const resetUnavailable =
        displayedReady && !!displayedError && !password && !confirmPassword;
    const verticallyCentered = !displayedReady || success || resetUnavailable;

    useEffect(() => {
        if (isVerifyingPreview || isUnavailablePreview) return;

        let cancelled = false;
        void getAuthSession()
            .then((session) => {
                if (cancelled) return;
                if (!session) {
                    setError(INVALID_RESET_LINK);
                }
                setReady(true);
            })
            .catch((caught: unknown) => {
                if (cancelled) return;
                // A 401 means the link is spent; a dropped connection does
                // not, and telling the user to request a new link then would
                // send them round a loop that cannot work.
                const described = describeError(caught, {
                    action: t("check your reset link"),
                    fallback: INVALID_RESET_LINK,
                });
                setError(
                    described.kind === "unauthenticated" ||
                        described.kind === "not_found" ||
                        described.kind === "validation"
                        ? INVALID_RESET_LINK
                        : described.message,
                );
                setReady(true);
            });
        return () => {
            cancelled = true;
        };
    }, [isUnavailablePreview, isVerifyingPreview]);

    async function handleSubmit(event: React.FormEvent) {
        event.preventDefault();
        setError(null);
        setFailure(null);
        if (password.length < MIN_PASSWORD_LENGTH) {
            setError(`${minimumPasswordMessage}.`);
            return;
        }
        if (isPasswordTooLong(password)) {
            setError(maximumPasswordMessage);
            return;
        }
        if (password !== confirmPassword) {
            setError(t("Passwords do not match."));
            return;
        }

        await savePassword(password);
    }

    async function savePassword(validated: string) {
        setLoading(true);
        try {
            await updateAuthPassword(validated, true);
            setSuccess(true);
        } catch (caught) {
            // An account with an authenticator proves it before its password
            // changes; the existing verification popup steps the session up.
            const code = (caught as { code?: unknown })?.code;
            if (code === "insufficient_aal" || code === "mfa_verification_required") {
                setPasswordAwaitingMfa(validated);
                return;
            }
            const described = describeError(caught, {
                action: t("update your password"),
                codeMessages: RESET_ERROR_MESSAGES,
                fallback: t("Unable to update your password. Try again."),
            });
            setFailure(described);
            setError(described.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <div
            className={`relative flex min-h-dvh justify-center bg-gray-50/80 px-6 ${
                verticallyCentered
                    ? "items-center py-10"
                    : "items-start pb-10 pt-32 md:pt-40"
            }`}
        >
            <div className="absolute top-4 md:top-8 left-1/2 -translate-x-1/2">
                <SiteLogo size="lg" asLink />
            </div>
            <div className="w-full max-w-md">
                <div className={authGlassCardUIClassName}>
                    {!displayedReady ? (
                        <div>
                            <Loader2 className="h-6 w-6 animate-spin text-gray-500" />
                            <h1 className="mt-4 font-serif text-2xl font-medium text-gray-950">
                                {t("Verifying your reset link...")}
                            </h1>
                            <p className="mt-2 text-sm text-gray-500">
                                {t("This should only take a moment.")}
                            </p>
                        </div>
                    ) : success ? (
                        <div>
                            <h1 className="text-2xl font-medium font-serif text-gray-950">
                                {t("Password updated")}
                            </h1>
                            <p className="mt-3 text-sm leading-relaxed text-gray-600">
                                {t("Your password has been changed. Log in again with your new password.")}
                            </p>
                            <Link
                                href="/login"
                                className={pillButtonUIClassName({
                                    tone: "black",
                                    size: "normal",
                                    className: "mt-6",
                                })}
                            >
                                {t("Log in")}
                            </Link>
                        </div>
                    ) : resetUnavailable ? (
                        <div>
                            <h1 className="text-2xl font-medium font-serif text-gray-950">
                                {t("Reset link unavailable")}
                            </h1>
                            <p className="mt-3 text-sm leading-relaxed text-gray-600">
                                {displayedError}
                            </p>
                            <Link
                                href="/forgot-password"
                                className={pillButtonUIClassName({
                                    tone: "black",
                                    size: "normal",
                                    className: "mt-6",
                                })}
                            >
                                {t("Request another link")}
                            </Link>
                        </div>
                    ) : (
                        <>
                            <h1 className="text-2xl font-medium font-serif text-gray-950">
                                {t("Choose a new password")}
                            </h1>
                            <p className="mt-2 text-sm text-gray-500">
                                {t("Use at least {min} characters.", {
                                    min: MIN_PASSWORD_LENGTH,
                                })}
                            </p>
                            <form
                                onSubmit={handleSubmit}
                                className="mt-6 space-y-4"
                            >
                                <div>
                                    <FieldLabel htmlFor="password">
                                        {t("New password")}
                                    </FieldLabel>
                                    <InputUI
                                        id="password"
                                        type="password"
                                        autoComplete="new-password"
                                        value={password}
                                        onChange={(event) =>
                                            setPassword(event.target.value)
                                        }
                                        required
                                        className={`w-full ${authInputUIClassName}`}
                                    />
                                </div>
                                <div>
                                    <FieldLabel htmlFor="confirmPassword">
                                        {t("Confirm new password")}
                                    </FieldLabel>
                                    <InputUI
                                        id="confirmPassword"
                                        type="password"
                                        autoComplete="new-password"
                                        value={confirmPassword}
                                        onChange={(event) =>
                                            setConfirmPassword(
                                                event.target.value,
                                            )
                                        }
                                        required
                                        className={`w-full ${authInputUIClassName}`}
                                    />
                                </div>
                                {error && (
                                    <div
                                        role="alert"
                                        className="rounded bg-red-50 p-3 text-sm text-red-600"
                                    >
                                        {error}
                                        {failure?.supportable && (
                                            <a
                                                href={supportMailtoFor(
                                                    failure,
                                                    "Failed to update a password from a reset link.",
                                                )}
                                                className="ml-2 underline underline-offset-2"
                                            >
                                                {t("Contact support")}
                                            </a>
                                        )}
                                    </div>
                                )}
                                <PillButtonUI
                                    type="submit"
                                    tone="black"
                                    size="normal"
                                    disabled={
                                        loading || !password || !confirmPassword
                                    }
                                    className="w-full"
                                >
                                    {loading
                                        ? t("Updating password...")
                                        : t("Update password")}
                                </PillButtonUI>
                            </form>
                        </>
                    )}
                </div>
            </div>
            <MfaVerificationPopup
                open={passwordAwaitingMfa !== null}
                onCancel={() => setPasswordAwaitingMfa(null)}
                onVerified={() => {
                    const validated = passwordAwaitingMfa;
                    setPasswordAwaitingMfa(null);
                    if (validated !== null) void savePassword(validated);
                }}
            />
        </div>
    );
}

export default function ResetPasswordPage() {
    return (
        <Suspense fallback={null}>
            <ResetPasswordContent />
        </Suspense>
    );
}
