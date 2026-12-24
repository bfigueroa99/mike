import { t } from "@/app/lib/i18n";

/**
 * The sentences the backend writes in a 4xx `detail` for the person to read.
 * The API keeps answering in English (docs/interface-language.md, "What stays
 * in English"); the web app shows them in the interface's language through
 * `interfaceMessage` (userFacingError.ts). A sentence missing here is shown as
 * the server wrote it.
 *
 * `SERVER_MESSAGE_SOURCES` names the backend files whose sentences are all
 * here: serverMessages.test.ts reads them and fails on one without an entry,
 * so a sentence the backend adds or rewords cannot fall back to English
 * unnoticed. Each step of UI-ES-I adds its files.
 */
export const SERVER_MESSAGE_SOURCES: readonly string[] = [
    // UI-ES-I4A: signing in, the session and the request's origin.
    "backend/src/modules/auth/auth.messages.ts",
    "backend/src/modules/auth/auth.routes.ts",
    "backend/src/modules/auth/auth.service.ts",
    "backend/src/middleware/auth.ts",
    "backend/src/middleware/trustedOrigin.ts",
    "backend/src/middleware/internalErrorResponse.ts",
];

export const SERVER_MESSAGES: ReadonlyMap<string, string> = new Map([
    // Signing in and signing up (auth.messages.ts, auth.routes.ts).
    ["The email or password is incorrect.", t("The email or password is incorrect.")],
    ["Confirm your email address before signing in. Check your inbox for the confirmation link.", t("Confirm your email address before signing in. Check your inbox for the confirmation link.")],
    ["Confirm your phone number before signing in.", t("Confirm your phone number before signing in.")],
    ["An account with this email already exists. Sign in instead.", t("An account with this email already exists. Sign in instead.")],
    ["This password is too weak. Use at least 10 characters with a mix of letters, numbers and symbols.", t("This password is too weak. Use at least 10 characters with a mix of letters, numbers and symbols.")],
    ["Password must be at least 10 characters.", t("Password must be at least 10 characters.")],
    ["Password must be at most 72 UTF-8 bytes. Accented characters and emoji can use more than one byte.", t("Password must be at most 72 UTF-8 bytes. Accented characters and emoji can use more than one byte.")],
    ["The new password must be different from your current one.", t("The new password must be different from your current one.")],
    ["Enter a valid email address.", t("Enter a valid email address.")],
    ["This email address can't be used to sign up. Contact support if you think this is a mistake.", t("This email address can't be used to sign up. Contact support if you think this is a mistake.")],
    ["New sign-ups are currently disabled.", t("New sign-ups are currently disabled.")],
    ["This account has been suspended. Contact support for help.", t("This account has been suspended. Contact support for help.")],
    ["Too many emails were sent to this address. Wait a few minutes and try again.", t("Too many emails were sent to this address. Wait a few minutes and try again.")],
    ["Too many attempts. Wait a few minutes and try again.", t("Too many attempts. Wait a few minutes and try again.")],
    ["This link or code has expired. Request a new one.", t("This link or code has expired. Request a new one.")],
    ["This sign-in method is not available.", t("This sign-in method is not available.")],
    ["This sign-in attempt expired. Start again.", t("This sign-in attempt expired. Start again.")],
    ["This sign-in attempt is no longer valid. Start again.", t("This sign-in attempt is no longer valid. Start again.")],
    ["Sign in again to make this change.", t("Sign in again to make this change.")],
    ["The verification code is invalid or expired.", t("The verification code is invalid or expired.")],
    ["Verify with your authenticator app to continue.", t("Verify with your authenticator app to continue.")],
    ["The verification code was rejected. Try again.", t("The verification code was rejected. Try again.")],
    ["The verification challenge expired. Try again.", t("The verification challenge expired. Try again.")],
    ["An authenticator with that name already exists.", t("An authenticator with that name already exists.")],
    ["That authenticator was not found.", t("That authenticator was not found.")],
    ["Authenticator apps are not enabled.", t("Authenticator apps are not enabled.")],
    ["You have reached the maximum number of authenticators. Remove one first.", t("You have reached the maximum number of authenticators. Remove one first.")],
    ["This sign-in method is not enabled.", t("This sign-in method is not enabled.")],
    ["Verify the email address on your sign-in provider first.", t("Verify the email address on your sign-in provider first.")],
    ["That sign-in method is already linked to another account.", t("That sign-in method is already linked to another account.")],
    ["That sign-in method is not linked to this account.", t("That sign-in method is not linked to this account.")],
    ["You can't remove your only sign-in method.", t("You can't remove your only sign-in method.")],
    ["The security check failed. Try again.", t("The security check failed. Try again.")],
    ["The authentication request is invalid.", t("The authentication request is invalid.")],
    ["A cookie-authenticated session is required.", t("A cookie-authenticated session is required.")],
    ["Sign-up isn't open on this Mike deployment yet, because it can't send confirmation emails. Ask the person who set it up to configure email, or log in if you already have an account.", t("Sign-up isn't open on this Mike deployment yet, because it can't send confirmation emails. Ask the person who set it up to configure email, or log in if you already have an account.")],
    ["This Mike instance is already set up. Log in instead.", t("This Mike instance is already set up. Log in instead.")],
    ["Single sign-on is not enabled.", t("Single sign-on is not enabled.")],
    ["Single sign-on is not available for this domain.", t("Single sign-on is not available for this domain.")],
    ["Unable to start single sign-on for this domain.", t("Unable to start single sign-on for this domain.")],
    ["The authentication handoff origin is not allowed.", t("The authentication handoff origin is not allowed.")],
    ["This authentication handoff is invalid or has expired.", t("This authentication handoff is invalid or has expired.")],
    ["Authentication handoff could not be completed.", t("Authentication handoff could not be completed.")],
    // The session and the request (middleware).
    ["Unable to verify authentication. Please sign in again.", t("Unable to verify authentication. Please sign in again.")],
    ["MFA verification required", t("MFA verification required")],
    ["The request origin is not allowed.", t("The request origin is not allowed.")],
    ["Invalid or expired session", t("Invalid or expired session")],
    ["This account is being deleted.", t("This account is being deleted.")],
    ["Missing auth session", t("Missing auth session")],
    ["Request body must contain valid JSON.", t("Request body must contain valid JSON.")],
    ["The request body is too large.", t("The request body is too large.")],
]);
