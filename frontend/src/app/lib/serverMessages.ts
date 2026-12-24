import { t } from "@/app/lib/i18n";

/**
 * The sentences the backend writes in a 4xx `detail` for the person to read.
 * The API keeps answering in English (docs/interface-language.md, "What stays
 * in English"); the web app shows them in the interface's language through
 * `interfaceMessage` (userFacingError.ts). A sentence missing here is shown as
 * the server wrote it.
 *
 * The key is the server's sentence, with `{name}` where the server fills
 * something in. The name is free, only its place has to match, and the text
 * uses the same names. The text is the key itself unless the server repeats a
 * name or sends a word of English grammar, which the web leaves out.
 *
 * `SERVER_MESSAGE_SOURCES` names the backend files and folders (under
 * `backend/src/`) whose sentences are all here: serverMessages.test.ts reads
 * them and fails on one without an entry, so a sentence the backend adds or
 * rewords cannot fall back to English unnoticed. Each step of UI-ES-I adds its
 * own.
 */
export const SERVER_MESSAGE_SOURCES: readonly string[] = [
    // Signing in, the session and the request's origin.
    "modules/auth/",
    "middleware/",
    // The account: profile, preferences, export and deletion.
    "modules/user/",
    "application/",
    "lib/profileImage.ts",
    // Organizations: members, invitations, roles and the audit log.
    "modules/orgs/",
    "modules/audit/",
    "lib/orgAccessOverrides.ts",
    "lib/orgFailure.ts",
    "lib/orgs.ts",
    "lib/resourcePeople.ts",
    "lib/workspace.ts",
    // Models, memory, usage and the request limits.
    "app.ts",
    "modules/memory/",
    "modules/models/",
    "modules/usage/",
    "lib/desktop.ts",
    "lib/httpError.ts",
    "lib/llm/apiKeyErrors.ts",
    "lib/llm/pi/",
    "lib/llm/providerConfig.ts",
    "lib/modelSelection.ts",
    "lib/providerCredentials/",
    "lib/routerModels.ts",
    "lib/zipExport.ts",
    // Projects, documents, uploads, workflows and playbooks.
    "modules/documents/",
    "modules/downloads/",
    "modules/library/",
    "modules/playbooks/",
    "modules/projects/",
    "modules/source-documents/",
    "modules/uploads/",
    "modules/workflows/",
    "lib/access.ts",
    "lib/contentAccess.ts",
    "lib/projectAccess.ts",
];

export const SERVER_MESSAGES: ReadonlyMap<string, string> = new Map([
    // Signing in, the session and the request's origin.
    ["The email or password is incorrect.", t("The email or password is incorrect.")],
    ["Confirm your email address before signing in. Check your inbox for the confirmation link.", t("Confirm your email address before signing in. Check your inbox for the confirmation link.")],
    ["Confirm your phone number before signing in.", t("Confirm your phone number before signing in.")],
    ["An account with this email already exists. Sign in instead.", t("An account with this email already exists. Sign in instead.")],
    ["This password is too weak. Use at least {min} characters with a mix of letters, numbers and symbols.", t("This password is too weak. Use at least {min} characters with a mix of letters, numbers and symbols.")],
    ["Password must be at least {min} characters.", t("Password must be at least {min} characters.")],
    ["Password must be at most {max} UTF-8 bytes. Accented characters and emoji can use more than one byte.", t("Password must be at most {max} UTF-8 bytes. Accented characters and emoji can use more than one byte.")],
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
    ["Unable to verify authentication. Please sign in again.", t("Unable to verify authentication. Please sign in again.")],
    ["MFA verification required", t("MFA verification required")],
    ["The request origin is not allowed.", t("The request origin is not allowed.")],
    ["Invalid or expired session", t("Invalid or expired session")],
    ["This account is being deleted.", t("This account is being deleted.")],
    ["Missing auth session", t("Missing auth session")],
    ["Request body must contain valid JSON.", t("Request body must contain valid JSON.")],
    ["The request body is too large.", t("The request body is too large.")],
    // The account: profile, preferences, export and deletion.
    ["Set up an authenticator app before requiring verification on login.", t("Set up an authenticator app before requiring verification on login.")],
    ["Supabase has not recorded a password for this account", t("Supabase has not recorded a password for this account")],
    ["Profile not found", t("Profile not found")],
    ["Select a valid jurisdiction of practice", t("Select a valid jurisdiction of practice")],
    ["Select a valid professional setting", t("Select a valid professional setting")],
    ["Select a valid title", t("Select a valid title")],
    ["Select no more than 20 valid practice areas", t("Select no more than 20 valid practice areas")],
    ["Custom instructions must be {max} characters or fewer", t("Custom instructions must be {max} characters or fewer")],
    ["Custom instructions are not available yet.", t("Custom instructions are not available yet.")],
    ["Response style settings are not available yet.", t("Response style settings are not available yet.")],
    ["Expected at least one response style field", t("Expected at least one response style field")],
    ["Web search settings are not available yet.", t("Web search settings are not available yet.")],
    ["The {label} must be a PNG, JPEG or WebP image.", t("The image must be a PNG, JPEG or WebP file.")],
    ["The {label} is too large. Use an image under 512 KB.", t("The image is too large. Use one under 512 KB.")],
    ["You are the only owner of {organizations}. Make another member an owner, or delete the organization, before deleting your account. You are the only owner of {withContent}, and must appoint another owner or explicitly delete the organization before deleting your account.", t("You are the only owner of {organizations}. Make another member an owner, or delete the organization, before deleting your account. You are the only owner of {withContent}, and must appoint another owner or explicitly delete the organization before deleting your account.")],
    ["You are the only owner of {organizations}. Make another member an owner, or delete the organization, before deleting your account.", t("You are the only owner of {organizations}. Make another member an owner, or delete the organization, before deleting your account.")],
    ["You are the only owner of {organizations}, and must appoint another owner or explicitly delete the organization before deleting your account.", t("You are the only owner of {organizations}, and must appoint another owner or explicitly delete the organization before deleting your account.")],
    ["Export expired", t("Export expired")],
    ["Export not found", t("Export not found")],
    ["Exports are temporarily unavailable. Please try again later.", t("Exports are temporarily unavailable. Please try again later.")],
    ["This organization's owners have not allowed members to export their data.", t("This organization's owners have not allowed members to export their data.")],
    ["This organization's owners have not allowed members to delete their data in bulk.", t("This organization's owners have not allowed members to delete their data in bulk.")],
    ["Only organization owners and admins can export its audit log.", t("Only organization owners and admins can export its audit log.")],
    ["A supported provider and boolean enabled value are required.", t("A supported provider and boolean enabled value are required.")],
    ["Unsupported provider", t("Unsupported provider")],
    ["A CourtListener API token is required.", t("A CourtListener API token is required.")],
    ["Manage CourtListener in Settings → Connectors.", t("Manage CourtListener in Settings → Connectors.")],
    ["Connector authorization could not be completed.", t("Connector authorization could not be completed.")],
    ["Connector authorization could not be started.", t("Connector authorization could not be started.")],
    ["Connector not found", t("Connector not found")],
    ["Connector settings are invalid or the server could not be reached.", t("Connector settings are invalid or the server could not be reached.")],
    ["Connector tool settings could not be updated.", t("Connector tool settings could not be updated.")],
    ["Connector tools could not be refreshed.", t("Connector tools could not be refreshed.")],
    ["Connector validation failed, and the incomplete connector could not be removed. Remove it from Installed before trying again.", t("Connector validation failed, and the incomplete connector could not be removed. Remove it from Installed before trying again.")],
    ["This connector needs to be authorized again.", t("This connector needs to be authorized again.")],
    ["Unknown tool.", t("Unknown tool.")],
    ["Invalid authorization attempt.", t("Invalid authorization attempt.")],
    ["Google Drive authorization could not be completed. Return to Mike and try again.", t("Google Drive authorization could not be completed. Return to Mike and try again.")],
    ["Google Drive authorization could not be started.", t("Google Drive authorization could not be started.")],
    ["Google Drive settings could not be saved. Reload and try again.", t("Google Drive settings could not be saved. Reload and try again.")],
    ["Google Drive tool settings could not be saved. Reload and try again.", t("Google Drive tool settings could not be saved. Reload and try again.")],
    ["Google authorization could not be completed. Return to Mike and try again.", t("Google authorization could not be completed. Return to Mike and try again.")],
    ["Google authorization was cancelled or incomplete.", t("Google authorization was cancelled or incomplete.")],
    ["Invalid Google Drive authorization attempt.", t("Invalid Google Drive authorization attempt.")],
    ["Google integration request failed. Please try again.", t("Google integration request failed. Please try again.")],
    // Organizations: members, invitations, roles and the audit log.
    ["A valid email address is required", t("A valid email address is required")],
    ["Web search settings changed while saving. Try again.", t("Web search settings changed while saving. Try again.")],
    ["Only organization owners and admins can view its audit log.", t("Only organization owners and admins can view its audit log.")],
    ["An organization is required.", t("An organization is required.")],
    ["Invalid search.", t("Invalid search.")],
    ["Invalid pagination offset.", t("Invalid pagination offset.")],
    ["Organization not found", t("Organization not found")],
    ["Organization not found.", t("Organization not found.")],
    ["Workspace not found", t("Workspace not found")],
    ["Not found", t("Not found")],
    ["Only an organization admin can do that.", t("Only an organization admin can do that.")],
    ["Only an organization owner can do that.", t("Only an organization owner can do that.")],
    ["An organization must keep at least one owner.", t("An organization must keep at least one owner.")],
    ["Choose a member to take over their projects and workflows first.", t("Choose a member to take over their projects and workflows first.")],
    ["Choose another current organization member.", t("Choose another current organization member.")],
    ["Choose another member of this organization to take over the shared work.", t("Choose another member of this organization to take over the shared work.")],
    ["Choose valid organization members.", t("Choose valid organization members.")],
    ["Role must be admin or member", t("Role must be admin or member")],
    ["That invitation has expired.", t("That invitation has expired.")],
    ["That invitation has already been answered", t("That invitation has already been answered")],
    ["That email already has a pending invitation", t("That email already has a pending invitation")],
    ["That person is already a member of this organization", t("That person is already a member of this organization")],
    ["You are already a member of this organization", t("You are already a member of this organization")],
    ["Only organization owners can restore it.", t("Only organization owners can restore it.")],
    ["The organization's recovery period has ended.", t("The organization's recovery period has ended.")],
    ["Only organization owners can manage archived work.", t("Only organization owners can manage archived work.")],
    ["Archived item not found.", t("Archived item not found.")],
    ["Choose a current organization member.", t("Choose a current organization member.")],
    ["Choose a member to own the recovered work.", t("Choose a member to own the recovered work.")],
    ["Choose between 1 and {max} archived items.", t("Choose between 1 and {max} archived items.")],
    ["The recovery period has ended or the selected member is no longer available. Refresh and try again.", t("The recovery period has ended or the selected member is no longer available. Refresh and try again.")],
    ["Choose a valid item or current organization admin.", t("Choose a valid item or current organization admin.")],
    ["Choose a valid organization item.", t("Choose a valid organization item.")],
    ["Choose an admin and whether access is enabled.", t("Choose an admin and whether access is enabled.")],
    ["Enter a search term.", t("Enter a search term.")],
    ["Organization or item not found.", t("Organization or item not found.")],
    ["You do not have permission to access private organization content.", t("You do not have permission to access private organization content.")],
    ["Organization preferences are not available until the database is migrated", t("Organization preferences are not available until the database is migrated")],
    ["Save an organization key before changing this provider's status.", t("Save an organization key before changing this provider's status.")],
    ["This provider does not keep a model list.", t("This provider does not keep a model list.")],
    ["A provider can include at most 50 models", t("A provider can include at most 50 models")],
    ["Only current organization members can be assigned a role", t("Only current organization members can be assigned a role")],
    ["Organization membership has an invalid role", t("Organization membership has an invalid role")],
    ["Organization owners always own a public item", t("Organization owners always own a public item")],
    ["The creator is always an owner", t("The creator is always an owner")],
    ["Parent project not found", t("Parent project not found")],
    // Models, memory, usage and the request limits.
    ["Invalid organization.", t("Invalid organization.")],
    ["Choose a range of at most {days} days, with its start before its end.", t("Choose a range of at most {days} days, with its start before its end.")],
    ["Save a personal key before changing this provider's status.", t("Save a personal key before changing this provider's status.")],
    ["Model {model} is not in your organization's saved {provider} models — an organization admin can add it in Organization Settings.", t("Model {model} is not in your organization's saved {provider} models — an organization admin can add it in Organization Settings.")],
    ["Model {model} is not in your saved {provider} models — open {provider2} in Settings → API Keys and add it under Model Selections.", t("Model {model} is not in your saved {provider} models — open {provider2} in Settings → API Keys and add it under Model Selections.")],
    ["Project not found", t("Project not found")],
    ["Paste the full contents of a Google Cloud service-account key file (JSON with type \"service_account\", project_id, client_email and private_key).", t("Paste the full contents of a Google Cloud service-account key file (JSON with type \"service_account\", project_id, client_email and private_key).")],
    ["Re-enter the API key to change this provider's endpoint.", t("Re-enter the API key to change this provider's endpoint.")],
    ["Save an API key before changing its settings.", t("Save an API key before changing its settings.")],
    ["Select a model before sending a message.", t("Select a model before sending a message.")],
    ["This model provider is turned off. Turn it on in Settings → API Keys or select another model.", t("This model provider is turned off. Turn it on in Settings → API Keys or select another model.")],
    ["An API key is required to use {model}. Add the key or select another model.", t("An API key is required to use {model}. Add the key or select another model.")],
    ["Model \"{model}\" is not available. Select another model.", t("Model \"{model}\" is not available. Select another model.")],
    ["The {provider} API key is not configured. Add your own key in Settings → API Keys or contact your administrator.", t("The {provider} API key is not configured. Add your own key in Settings → API Keys or contact your administrator.")],
    ["The {provider} API key was rejected. If you added your own key, check it in Settings → API Keys; otherwise contact your administrator.", t("The {provider} API key was rejected. If you added your own key, check it in Settings → API Keys; otherwise contact your administrator.")],
    ["OpenAI-compatible endpoint is not configured. Add an API key and base URL in Settings → API Keys.", t("OpenAI-compatible endpoint is not configured. Add an API key and base URL in Settings → API Keys.")],
    ["Your OpenAI-compatible endpoint's base URL does not resolve to a public address. Update it in Model Providers or select another model.", t("Your OpenAI-compatible endpoint's base URL does not resolve to a public address. Update it in Model Providers or select another model.")],
    ["This is not a valid {provider} model id. Choose a model saved in Model Providers.", t("This is not a valid {provider} model id. Choose a model saved in Model Providers.")],
    ["Amazon Bedrock models are not available in the desktop app while {variables} {verb} set in its environment. Select another model.", t("Amazon Bedrock models are not available in the desktop app while its environment sets {variables}. Select another model.")],
    ["An API key and base URL are required to list models.", t("An API key and base URL are required to list models.")],
    ["An Amazon Bedrock API key and AWS region are required to list models.", t("An Amazon Bedrock API key and AWS region are required to list models.")],
    ["An xAI API key is required to list models.", t("An xAI API key is required to list models.")],
    ["A Vercel AI Gateway API key is required to list models.", t("A Vercel AI Gateway API key is required to list models.")],
    ["An OpenCode Go API key is required to list models.", t("An OpenCode Go API key is required to list models.")],
    ["An OpenRouter API key is required to list models.", t("An OpenRouter API key is required to list models.")],
    ["Enable memory before editing it.", t("Enable memory before editing it.")],
    ["Memory changed since it was loaded. Review what is saved now and try again.", t("Memory changed since it was loaded. Review what is saved now and try again.")],
    ["You do not have permission to manage this memory.", t("You do not have permission to manage this memory.")],
    ["Too many requests. Please try again later.", t("Too many requests. Please try again later.")],
    ["Too many uploads. Please try again later.", t("Too many uploads. Please try again later.")],
    ["Too many tool results. Please try again later.", t("Too many tool results. Please try again later.")],
    ["Too many chat requests. Please try again later.", t("Too many chat requests. Please try again later.")],
    ["Too many export requests. Please try again later.", t("Too many export requests. Please try again later.")],
    ["Too many workflow imports. Please try again later.", t("Too many workflow imports. Please try again later.")],
    ["Too many playbook imports. Please try again later.", t("Too many playbook imports. Please try again later.")],
    ["Too many data deletion requests. Please try again later.", t("Too many data deletion requests. Please try again later.")],
    ["Too many login attempts. Please try again later.", t("Too many login attempts. Please try again later.")],
    ["Too many authentication requests. Please try again later.", t("Too many authentication requests. Please try again later.")],
    ["Too many verification attempts. Please try again later.", t("Too many verification attempts. Please try again later.")],
    ["A valid AWS region (for example us-east-1) is required with an Amazon Bedrock key.", t("A valid AWS region (for example us-east-1) is required with an Amazon Bedrock key.")],
    ["A valid Azure OpenAI endpoint is required with an Azure OpenAI key: a resource name, or an https URL on openai.azure.com, cognitiveservices.azure.com or services.ai.azure.com.", t("A valid Azure OpenAI endpoint is required with an Azure OpenAI key: a resource name, or an https URL on openai.azure.com, cognitiveservices.azure.com or services.ai.azure.com.")],
    ["A valid Azure AI Foundry endpoint is required with an Azure AI Foundry key: a resource name, or an https URL on services.ai.azure.com, cognitiveservices.azure.com or openai.azure.com.", t("A valid Azure AI Foundry endpoint is required with an Azure AI Foundry key: a resource name, or an https URL on services.ai.azure.com, cognitiveservices.azure.com or openai.azure.com.")],
    ["A valid Vertex AI location (for example us-central1 or global) is required with a service-account key.", t("A valid Vertex AI location (for example us-central1 or global) is required with a service-account key.")],
    ["A public https base URL (for example https://llm.example.com/v1) is required with an OpenAI-compatible endpoint key.", t("A public https base URL (for example https://llm.example.com/v1) is required with an OpenAI-compatible endpoint key.")],
    ["{label} models are not available in the desktop app. Select another model.", t("{label} models are not available in the desktop app. Select another model.")],
    ["This upload endpoint has been replaced by /upload-sessions.", t("This upload endpoint has been replaced by /upload-sessions.")],
    ["A ZIP download can include at most {documents} documents.", t("A ZIP download can include at most {documents} documents.")],
    ["A ZIP download can include at most 2 GB of source files.", t("A ZIP download can include at most 2 GB of source files.")],
    ["Select a model for this tabular review before running it.", t("Select a model for this tabular review before running it.")],
    // Projects, documents, uploads, workflows and playbooks.
    ["You are not a member of that organization.", t("You are not a member of that organization.")],
    ["Only an organization's item can be shared with the whole organization.", t("Only an organization's item can be shared with the whole organization.")],
    ["The project creator already has owner access", t("The project creator already has owner access")],
    ["The {item} creator already has owner access", t("Its creator already has owner access")],
    ["{email} does not belong to a Mike user.", t("{email} does not belong to a Mike user.")],
    ["{email} is not a member of this organization.", t("{email} is not a member of this organization.")],
    ["Workflow not found", t("Workflow not found")],
    ["Folder not found", t("Folder not found")],
    ["Parent folder not found", t("Parent folder not found")],
    ["Library not found", t("Library not found")],
    ["1 to 100 levels are required", t("1 to 100 levels are required")],
    ["Cannot move a folder into itself or a descendant", t("Cannot move a folder into itself or a descendant")],
    ["Invalid folder path", t("Invalid folder path")],
    ["Could not prepare this folder upload. Please try again.", t("Could not prepare this folder upload. Please try again.")],
    ["Only a project owner can change project settings.", t("Only a project owner can change project settings.")],
    ["Only a project owner can change who has access.", t("Only a project owner can change who has access.")],
    ["Only a project owner can delete this project.", t("Only a project owner can delete this project.")],
    ["You cannot share a project with yourself.", t("You cannot share a project with yourself.")],
    ["Access override not found", t("Access override not found")],
    ["Access grant not found", t("Access grant not found")],
    ["One or more of those documents belong to a different workspace. Choose documents from this workspace, or upload them here.", t("One or more of those documents belong to a different workspace. Choose documents from this workspace, or upload them here.")],
    ["This folder contains documents added by other people. Only the project owner can delete it.", t("This folder contains documents added by other people. Only the project owner can delete it.")],
    ["You do not have permission to organize documents in this project.", t("You do not have permission to organize documents in this project.")],
    ["You do not have permission to edit content in this project.", t("You do not have permission to edit content in this project.")],
    ["You do not have permission to write in this project.", t("You do not have permission to write in this project.")],
    ["Document not found", t("Document not found")],
    ["Document not found.", t("Document not found.")],
    ["Document not found in storage", t("Document not found in storage")],
    ["Document bytes not available", t("Document bytes not available")],
    ["No documents found", t("No documents found")],
    ["No file available", t("No file available")],
    ["No files available", t("No files available")],
    ["No file to edit", t("No file to edit")],
    ["Edit not found", t("Edit not found")],
    ["Version not found", t("Version not found")],
    ["Source document not found", t("Source document not found")],
    ["Source document not found.", t("Source document not found.")],
    ["Source document has no active version", t("Source document has no active version")],
    ["Source document has no active version.", t("Source document has no active version.")],
    ["Source document bytes not available.", t("Source document bytes not available.")],
    ["Source and target documents must be different.", t("Source and target documents must be different.")],
    ["Only the source document's creator can move it into a version.", t("Only the source document's creator can move it into a version.")],
    ["Cannot delete the only document version.", t("Cannot delete the only document version.")],
    ["This document changed. Reopen the latest version and try again.", t("This document changed. Reopen the latest version and try again.")],
    ["You do not have access to this document.", t("You do not have access to this document.")],
    ["You do not have permission to delete this document.", t("You do not have permission to delete this document.")],
    ["You do not have permission to delete this version.", t("You do not have permission to delete this version.")],
    ["You do not have permission to replace this version.", t("You do not have permission to replace this version.")],
    ["Choose a scope and a phrase of 2–500 characters, with a limit of 1–20.", t("Choose a scope and a phrase of 2–500 characters, with a limit of 1–20.")],
    ["Supply at most 100 document IDs.", t("Supply at most 100 document IDs.")],
    ["Storage is not configured", t("Storage is not configured")],
    ["Storage not configured", t("Storage not configured")],
    ["Object storage is not configured.", t("Object storage is not configured.")],
    ["File not found", t("File not found")],
    ["Invalid link", t("Invalid link")],
    ["Invalid or expired link", t("Invalid or expired link")],
    ["Invalid or expired upload link", t("Invalid or expired upload link")],
    ["Upload content type does not match the link", t("Upload content type does not match the link")],
    ["Upload size does not match the link", t("Upload size does not match the link")],
    ["Another upload is already updating this item.", t("Another upload is already updating this item.")],
    ["Files already being processed cannot be cancelled", t("Files already being processed cannot be cancelled")],
    ["Invalid completion request", t("Invalid completion request")],
    ["Invalid upload manifest", t("Invalid upload manifest")],
    ["The uploaded file is not available yet.", t("The uploaded file is not available yet.")],
    ["Too many upload requests. Please try again later.", t("Too many upload requests. Please try again later.")],
    ["Too many upload sessions. Please try again later.", t("Too many upload sessions. Please try again later.")],
    ["Upload URLs can only be refreshed for a pending session", t("Upload URLs can only be refreshed for a pending session")],
    ["Upload batch exceeds the 2 GB total size limit", t("Upload batch exceeds the 2 GB total size limit")],
    ["Each uploaded file must be 100 MB or smaller", t("Each uploaded file must be 100 MB or smaller")],
    ["Unsupported file type: {type}. Allowed: {allowed}", t("Unsupported file type: {type}. Allowed: {allowed}")],
    ["Upload file not found", t("Upload file not found")],
    ["Upload session cannot be cancelled", t("Upload session cannot be cancelled")],
    ["Upload session expired", t("Upload session expired")],
    ["Upload session is already being completed and cannot be cancelled", t("Upload session is already being completed and cannot be cancelled")],
    ["Upload session is not active", t("Upload session is not active")],
    ["Upload session not found", t("Upload session not found")],
    ["Upload status was checked too often. Please try again shortly.", t("Upload status was checked too often. Please try again shortly.")],
    ["Uploaded file type ({uploaded}) does not match version type ({version}).", t("Uploaded file type ({uploaded}) does not match version type ({version}).")],
    ["Asset not found", t("Asset not found")],
    ["Asset not found in storage", t("Asset not found in storage")],
    ["Assets are only available for assistant workflows", t("Assets are only available for assistant workflows")],
    ["Assets are only supported for assistant workflows", t("Assets are only supported for assistant workflows")],
    ["Add-on not found", t("Add-on not found")],
    ["One or more files are not ready", t("One or more files are not ready")],
    ["One or more files could not be found", t("One or more files could not be found")],
    ["Only a workflow owner can change who has access.", t("Only a workflow owner can change who has access.")],
    ["Workflow contributions are disabled", t("Workflow contributions are disabled")],
    ["Workflow not found or not editable", t("Workflow not found or not editable")],
    ["Workflow not found or not open-sourceable", t("Workflow not found or not open-sourceable")],
    ["You cannot share a workflow with yourself.", t("You cannot share a workflow with yourself.")],
    ["You do not have permission to add documents to this workflow.", t("You do not have permission to add documents to this workflow.")],
    ["Playbook not found.", t("Playbook not found.")],
    ["Import not found.", t("Import not found.")],
    ["Run not found.", t("Run not found.")],
    ["Workspace not found.", t("Workspace not found.")],
    ["Add a .docx or .pdf file.", t("Add a .docx or .pdf file.")],
    ["Choose a document to add.", t("Choose a document to add.")],
    ["Could not prepare the upload. Please try again.", t("Could not prepare the upload. Please try again.")],
    ["Playbook import requires a .docx or .pdf file.", t("Playbook import requires a .docx or .pdf file.")],
    ["Supplementary documents must be between 1 byte and {max} MB.", t("Supplementary documents must be between 1 byte and {max} MB.")],
    ["Supplementary documents must be {max} MB or smaller.", t("Supplementary documents must be {max} MB or smaller.")],
    ["A playbook can keep up to {max} supplementary documents.", t("A playbook can keep up to {max} supplementary documents.")],
    ["The playbook must be between 1 byte and {max} MB.", t("The playbook must be between 1 byte and {max} MB.")],
    ["The uploaded playbook is no longer available.", t("The uploaded playbook is no longer available.")],
    ["The uploaded playbook is too large.", t("The uploaded playbook is too large.")],
    ["The uploaded playbook could not be read.", t("The uploaded playbook could not be read.")],
    ["The uploaded playbook is empty.", t("The uploaded playbook is empty.")],
    ["This playbook has no source document.", t("This playbook has no source document.")],
    ["Upload the playbook before importing it.", t("Upload the playbook before importing it.")],
    ["Upload the document before adding it.", t("Upload the document before adding it.")],
    ["Add between 1 and 50 email addresses.", t("Add between 1 and 50 email addresses.")],
    ["Use valid email addresses.", t("Use valid email addresses.")],
    ["Choose owner, editor or viewer.", t("Choose owner, editor or viewer.")],
    ["Choose owner, editor, viewer or deny.", t("Choose owner, editor, viewer or deny.")],
    ["Only an owner of this playbook can change who can open it.", t("Only an owner of this playbook can change who can open it.")],
    ["That person's access was not found.", t("That person's access was not found.")],
    ["You cannot share a playbook with yourself.", t("You cannot share a playbook with yourself.")],
    ["Complete the playbook name, rules, and positions before running a review.", t("Complete the playbook name, rules, and positions before running a review.")],
    ["Document text is required.", t("Document text is required.")],
    ["Select a model.", t("Select a model.")],
    ["The document could not be read. Check that it is a valid .docx or .pdf file.", t("The document could not be read. Check that it is a valid .docx or .pdf file.")],
    ["The document could not be read.", t("The document could not be read.")],
    ["The uploaded document could not be read.", t("The uploaded document could not be read.")],
    ["The uploaded document is no longer available.", t("The uploaded document is no longer available.")],
    ["The document is too large for a complete playbook review. Review a shorter document or selected sections.", t("The document is too large for a complete playbook review. Review a shorter document or selected sections.")],
    ["The document is too large to import.", t("The document is too large to import.")],
    ["The model could not tie the imported rule “{rule}” to the source document.", t("The model could not tie the imported rule “{rule}” to the source document.")],
    ["The playbook contains an invalid field or exceeds a field limit.", t("The playbook contains an invalid field or exceeds a field limit.")],
    ["The playbook is too large for a complete review. Split it into smaller playbooks.", t("The playbook is too large for a complete review. Split it into smaller playbooks.")],
    ["The playbook is too large to compile in one pass. Split it into smaller playbooks before importing.", t("The playbook is too large to compile in one pass. Split it into smaller playbooks before importing.")],
    ["“{model}” is not a model MikeOSS can use. Choose another model.", t("“{model}” is not a model MikeOSS can use. Choose another model.")],
    ["Only an owner of this playbook can do that.", t("Only an owner of this playbook can do that.")],
    ["You can view this playbook but not change it.", t("You can view this playbook but not change it.")],
    ["This playbook is being replaced. Wait for the import to finish.", t("This playbook is being replaced. Wait for the import to finish.")],
    ["The playbook was edited while the replacement was compiling. Replace it again.", t("The playbook was edited while the replacement was compiling. Replace it again.")],
    ["The playbook name is too long.", t("The playbook name is too long.")],
    ["This PDF has no text layer, so its content cannot be read. It is most likely scanned and needs OCR before it can be imported.", t("This PDF has no text layer, so its content cannot be read. It is most likely scanned and needs OCR before it can be imported.")],
    ["This review is no longer running.", t("This review is no longer running.")],
    ["This review is still running. Delete it once it has finished.", t("This review is still running. Delete it once it has finished.")],
    ["Deny is only available for organization members", t("Deny is only available for organization members")],
    ["Provide between 1 and 100 valid run ids.", t("Provide between 1 and 100 valid run ids.")],
    ["Assistant workflows need instructions before they can be opened source.", t("Assistant workflows need instructions before they can be opened source.")],
    ["Tabular workflows need at least one column before they can be opened source.", t("Tabular workflows need at least one column before they can be opened source.")],
    ["The review timed out before the model answered. Try again, or review a shorter document.", t("The review timed out before the model answered. Try again, or review a shorter document.")],
    ["The model returned a review that did not match the expected format. Try again.", t("The model returned a review that did not match the expected format. Try again.")],
    ["The review failed. Try again.", t("The review failed. Try again.")],
    ["The review stopped before it finished. Run it again.", t("The review stopped before it finished. Run it again.")],
    ["The import stopped before it finished. Import the playbook again.", t("The import stopped before it finished. Import the playbook again.")],
    ["The selected model did not finish within {minutes} minute{s}. Try again or select another model.", t("The selected model did not finish within {minutes} min. Try again or select another model.")],
    ["The playbook could not be imported. Please try again.", t("The playbook could not be imported. Please try again.")],
    ["Connect Legal Data Hunter in Settings → Connectors to view this source.", t("Connect Legal Data Hunter in Settings → Connectors to view this source.")],
    ["CourtListener rejected the configured API token. Check it in Settings → Connectors.", t("CourtListener rejected the configured API token. Check it in Settings → Connectors.")],
    ["{provider} API key is not configured.", t("{provider} API key is not configured.")],
    ["The model did not return structured JSON.", t("The model did not return structured JSON.")],
    ["The selected model returned invalid structured output twice. {retryError}", t("The selected model returned invalid structured output twice.")],
    ["The model did not return a result for this rule. Review it manually before completing the playbook review.", t("The model did not return a result for this rule. Review it manually before completing the playbook review.")],
]);

/** What fills a gap without being a name. */
const DESCRIPTIONS: ReadonlyMap<string, string> = new Map([
    ["OpenAI-compatible endpoint", t("OpenAI-compatible endpoint")],
    ["Configured endpoint", t("Configured endpoint")],
    ["The selected provider", t("The selected provider")],
    ["unknown", t("unknown")],
]);

type Template = { parts: string[]; names: string[]; text: string };

const PLACEHOLDER = /\{(\w+)\}/g;

const TEMPLATES: readonly Template[] = [...SERVER_MESSAGES]
    .filter(([sentence]) => sentence.includes("{"))
    // The more fixed text a sentence has, the surer the match.
    .sort(([a], [b]) => fixedLength(b) - fixedLength(a))
    .map(([sentence, text]) => ({
        parts: sentence.split(/\{\w+\}/),
        names: [...sentence.matchAll(PLACEHOLDER)].map((match) => match[1]!),
        text,
    }));

function fixedLength(sentence: string): number {
    return sentence.replace(PLACEHOLDER, "").length;
}

/**
 * What fills the gaps between `parts` in the message, or null when it is
 * another sentence. Each part is taken where it first appears and the last one
 * at the end, so the time grows with the message's length and no more: a
 * message can quote a name of any length, and a regular expression with three
 * gaps took more than two minutes on one of 240 KB.
 */
function fillings(message: string, { parts, names }: Template): string[] | null {
    const first = parts[0]!;
    const last = parts[parts.length - 1]!;
    const end = message.length - last.length;
    if (!message.startsWith(first) || !message.endsWith(last)) return null;
    const found: string[] = [];
    let from = first.length;
    for (const [index, part] of parts.slice(1, -1).entries()) {
        // A reason the server quotes may hold quotation marks, and a list
        // before "is" or "are" holds spaces.
        const at =
            names[index] === "reason" || names[index + 1] === "verb"
                ? message.lastIndexOf(part, end - part.length)
                : message.indexOf(part, from);
        if (at < from) return null;
        found.push(message.slice(from, at));
        from = at + part.length;
    }
    if (from > end) return null;
    return [...found, message.slice(from, end)];
}

/** A sentence the server wrote, as the person reads it; null if unknown. */
export function serverMessage(message: string): string | null {
    if (t.language === "en") return null;
    const fixed = SERVER_MESSAGES.get(message);
    if (fixed !== undefined) return fixed;
    for (const template of TEMPLATES) {
        const filled = fillings(message, template);
        if (!filled) continue;
        return template.text.replace(PLACEHOLDER, (_, name: string) => {
            const value = filled[template.names.indexOf(name)]!;
            // The remedy is a sentence of the server's too, and some values
            // are descriptions and not names; the rest is data.
            if (name.startsWith("provider") || name === "type") {
                return DESCRIPTIONS.get(value) ?? value;
            }
            return name === "remedy" ? (serverMessage(value) ?? value) : value;
        });
    }
    return null;
}
