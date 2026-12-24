import { useState } from "react";
import type { DocumentSearchEvent } from "@mike/contracts";
import { EventBlock } from "./EventBlocks";
import { EventDisclosureButton, EventLabel } from "./EventDisclosure";
import { t } from "@/app/lib/i18n";
import { interfaceMessage } from "@/app/lib/userFacingError";

/** A document search uses the timeline's disclosure and reveals only its match count. */
export function DocSearchBlock({ event, isStreaming, interrupted, showConnector }: {
    event: DocumentSearchEvent;
    isStreaming?: boolean;
    /** The turn ended before the search reported its matches. */
    interrupted?: boolean;
    showConnector?: boolean;
}) {
    const [open, setOpen] = useState(false);
    const scope = new Map([
        ["project", t("project documents")], ["library", t("the document library")],
        ["templates", t("the template library")], ["document", t("this document")],
    ]).get(event.scope) ?? t("documents");
    const count = event.match_count ?? 0;

    return (
        <EventBlock showConnector={showConnector} isStreaming={isStreaming}
            dotColor={event.error ? "red" : interrupted || count === 0 ? "gray" : "green"}>
            {interrupted ? (
                // No result arrived, so there is no match count to disclose.
                <EventLabel className="[overflow-wrap:anywhere]">
                    {t("Search stopped in {scope} for “{query}”", { scope, query: event.query })}
                </EventLabel>
            ) : (
                <EventDisclosureButton
                    open={open}
                    onToggle={() => setOpen(value => !value)}
                    label={<span className="[overflow-wrap:anywhere]">
                        {isStreaming
                            ? t("Searching {scope} for “{query}”", { scope, query: event.query })
                            : event.error
                              ? t("Search failed in {scope} for “{query}”", { scope, query: event.query })
                              : t("Searched {scope} for “{query}”", { scope, query: event.query })}
                    </span>}
                    isStreaming={isStreaming}
                />
            )}
            {open && !isStreaming && !interrupted && (
                <div className="mt-2">
                    {event.error
                        ? interfaceMessage(event.error)
                        : t.plural(count, { one: "{count} match", other: "{count} matches" })}
                </div>
            )}
        </EventBlock>
    );
}
