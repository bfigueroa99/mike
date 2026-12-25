import type { AssistantEvent } from "../../shared/types";
import { GOOGLE_TOOLS } from "@/app/lib/googleTools";
import { CHILE_LEGAL_TOOLS } from "@/app/lib/chileLegalSources";
import { t } from "@/app/lib/i18n";

export function isRenderableEvent(event: AssistantEvent): boolean {
    return (
        event.type !== "error" &&
        event.type !== "ask_inputs_response" &&
        event.type !== "case_citation" &&
        event.type !== "case_opinions" &&
        event.type !== "web_sources" &&
        event.type !== "response_details"
    );
}

export function withDelegationEvents(events: AssistantEvent[]): AssistantEvent[] {
    return events.flatMap((event) =>
        event.type === "delegation" ? [event, ...event.events] : [event],
    );
}

export function eventErrorMessage(event: AssistantEvent): string | null {
    if (event.type === "error") {
        return event.safe_to_display
            ? event.message
            : t("Sorry, something went wrong.");
    }
    if ("error" in event && typeof event.error === "string" && event.error) {
        // Web tool errors are written for the user by the server.
        return event.type === "web_search" || event.type === "web_read"
            ? event.error
            : t("Sorry, something went wrong.");
    }
    return null;
}

/**
 * Label for a connector tool: the connector's own title when it sent one,
 * otherwise its identifier made readable ("get_workspace_teams" becomes
 * "Get workspace teams").
 */
export function connectorToolLabel(
    toolName: string,
    toolTitle?: string | null,
): string {
    const title = toolTitle?.trim();
    if (title) return title;
    const words = toolName.replace(/[_-]+/g, " ").trim();
    return words ? words.charAt(0).toUpperCase() + words.slice(1) : toolName;
}

/**
 * "Connector: tool" for a finished call. Mike's own connectors are named in
 * the interface's language; any other keeps the words its server chose.
 */
export function connectorCallLabel(event: {
    connector_name: string;
    tool_name: string;
    tool_title?: string | null;
    openai_tool_name: string;
}): string {
    const chilean = CHILE_LEGAL_TOOLS.get(event.openai_tool_name);
    if (chilean) return `${t("Chilean law")}: ${chilean}`;
    const title = GOOGLE_TOOLS.get(event.openai_tool_name)?.title ?? event.tool_title;
    return `${event.connector_name}: ${connectorToolLabel(event.tool_name, title)}`;
}

export function toolCallLabel(name: string): string {
    if (name === "create_text_card") return t("Preparing text...");
    if (name === "cite_sources") return t("Recording citations...");
    if (name === "ask_inputs") return t("Asking for input...");
    if (name === "generate_docx") return t("Creating document...");
    if (name === "generate_excel") return t("Creating spreadsheet...");
    if (name === "generate_ppt") return t("Creating presentation...");
    if (name === "edit_document") return t("Editing document...");
    if (name === "read_document") return t("Reading document...");
    if (name === "fetch_documents") return t("Reading documents...");
    if (name === "find_in_document") return t("Searching document...");
    if (name === "find_documents") return t("Searching documents...");
    if (name === "replicate_document") return t("Copying document...");
    if (name === "read_workflow") return t("Reading workflow...");
    if (name === "list_workflows") return t("Loading workflows...");
    if (name === "list_documents") return t("Loading documents...");
    if (name === "courtlistener_search_case_law")
        return t("Searching case law...");
    if (name === "courtlistener_get_cases") return t("Fetching cases...");
    if (name === "courtlistener_find_in_case") return t("Searching case...");
    if (name === "courtlistener_read_case") return t("Reading case...");
    if (name === "courtlistener_verify_citations")
        return t("Verifying citations...");
    if (name === "web_search") return t("Searching the web...");
    if (name === "read_webpage") return t("Reading web page...");
    if (name === "delegate") return t("Starting a subagent...");
    const google = GOOGLE_TOOLS.get(name);
    if (google) return `${google.title}...`;
    const chilean = CHILE_LEGAL_TOOLS.get(name);
    if (chilean) return `${chilean}...`;
    if (name.startsWith("mcp_")) return t("Using connector...");
    return name ? t("Running {name}...", { name }) : t("Working...");
}

/** A connector call still running: ours says what it does, another's only that it runs. */
export function runningConnectorLabel(openaiToolName: string): string {
    return CHILE_LEGAL_TOOLS.has(openaiToolName)
        ? toolCallLabel(openaiToolName)
        : t("Using connector...");
}
