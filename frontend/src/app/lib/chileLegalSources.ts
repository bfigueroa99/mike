import { t } from "@/app/lib/i18n";

/**
 * The Chilean law connector's tools as the chat names them. The server sends
 * their English title; the web looks them up by tool name, so a tool of the
 * same title in somebody's MCP connector keeps its own words.
 * chileLegalSources.test.ts reads the backend and fails on a tool without an
 * entry.
 */
export const CHILE_LEGAL_TOOLS: ReadonlyMap<string, string> = new Map([
    ["chile_search_legislation", t("Search legislation")],
    ["chile_read_legislation", t("Read legislation")],
    ["chile_search_tc_decisions", t("Search Tribunal Constitucional decisions")],
    ["chile_read_tc_decision", t("Read Tribunal Constitucional decision")],
    ["chile_search_court_decisions", t("Search tax, customs or environmental court decisions")],
    ["chile_read_court_decision", t("Read tax, customs or environmental court decision")],
]);

const METADATA_LABELS: ReadonlyMap<string, string> = new Map([
    ["Agency", t("Agency")],
    ["Chamber", t("Chamber")],
    ["Court", t("Court")],
    ["Date", t("Date")],
    ["Proceeding", t("Proceeding")],
    ["Project", t("Project")],
    ["Published", t("Published")],
    ["Source", t("Source")],
    ["Status", t("Status")],
    ["Text in force from", t("Text in force from")],
    ["Type", t("Type")],
]);

/** The name of a source's detail in the panel; one the web does not know keeps the server's words. */
export function sourceMetadataLabel(label: string): string {
    return METADATA_LABELS.get(label) ?? label;
}
