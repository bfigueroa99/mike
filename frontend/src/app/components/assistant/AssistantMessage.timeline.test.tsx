import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AssistantMessage } from "./AssistantMessage";
import type { AssistantEvent, DocumentCitation } from "../shared/types";
import { toolCallLabel } from "./message/eventUtils";

// Settings > Features > Response details, off unless a test turns it on.
const profileState = vi.hoisted(() => ({ responseDetailsVisible: false }));
vi.mock("@/app/contexts/UserProfileContext", async (importOriginal) => ({
    ...(await importOriginal<typeof import("@/app/contexts/UserProfileContext")>()),
    useOptionalUserProfile: () => ({
        profile: { responseDetailsVisible: profileState.responseDetailsVisible },
    }),
}));

afterEach(() => {
    profileState.responseDetailsVisible = false;
});

const approvalRequest: AssistantEvent = {
    type: "ask_inputs",
    event_id: "ask-1",
    items: [
        {
            id: "approve-1",
            kind: "approval",
            connector_name: "Gmail",
            tool_name: "gmail_send",
            title: "Send email",
            arguments: { to: ["a@example.com"], subject: "Hi", body: "Body" },
            binding: { type: "google", provider: "gmail", grant_id: "g1" },
        },
    ],
};

const reasoning = (text: string): AssistantEvent => ({
    type: "reasoning",
    text,
});

describe("AssistantMessage timeline", () => {
    it("places read-only text cards between surrounding prose, outside collapsed activity", () => {
        render(<AssistantMessage events={[
            { type: "content", text: "Here is your draft." },
            reasoning("Preparing the wording."),
            { type: "text_card", card_id: "card-1", title: "Email", text: "Dear Alex," },
            { type: "content", text: "You can also use this version." },
            { type: "text_card", card_id: "card-2", title: "Alternative", text: "Hello Alex," },
            { type: "content", text: "Adjust the greeting." },
        ]} />);
        const ordered = [screen.getByText("Here is your draft."), screen.getByRole("region", { name: "Email" }), screen.getByText("You can also use this version."), screen.getByRole("region", { name: "Alternative" }), screen.getByText("Adjust the greeting.")];
        ordered.forEach((element, index) => {
            expect(element).toBeVisible();
            if (index) expect(ordered[index - 1].compareDocumentPosition(element) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
        });
        expect(screen.queryByRole("textbox")).toBeNull();
    });
    beforeEach(() => {
        vi.stubGlobal("ResizeObserver", class {
            observe() {}
            disconnect() {}
        });
    });
    afterEach(() => vi.unstubAllGlobals());
    it("hides the copy button while it waits for input or approval", () => {
        const { rerender } = render(
            <AssistantMessage events={[approvalRequest]} awaitingInput />,
        );

        // Nothing has been delivered yet, so there is nothing to copy.
        expect(
            screen.queryByRole("button", { name: "Copiar respuesta" }),
        ).toBeNull();

        // Once the request is settled the message is an ordinary one again.
        rerender(<AssistantMessage events={[approvalRequest]} />);
        expect(
            screen.getByRole("button", { name: "Copiar respuesta" }),
        ).toBeInTheDocument();
    });

    it("folds a run of reasoning events into one thinking block", () => {
        render(
            <AssistantMessage
                events={[
                    reasoning("First I check the parties."),
                    reasoning("Then the termination clause."),
                    reasoning("Finally the governing law."),
                ]}
            />,
        );

        // One block, not three stacked on the timeline.
        const toggles = screen.getAllByRole("button", {
            name: /Razonamiento/,
        });
        expect(toggles).toHaveLength(1);

        fireEvent.click(toggles[0]);
        expect(screen.getByText(/First I check the parties/)).toBeVisible();
        expect(screen.getByText(/Then the termination clause/)).toBeVisible();
        expect(screen.getByText(/Finally the governing law/)).toBeVisible();
    });

    it("keeps reasoning separated by other work in its own blocks", () => {
        render(
            <AssistantMessage
                events={[
                    reasoning("Before the search."),
                    {
                        type: "doc_read",
                        filename: "lease.pdf",
                        document_id: "d1",
                        version_id: "v1",
                        version_number: 1,
                    },
                    reasoning("After the search."),
                ]}
            />,
        );

        expect(
            screen.getAllByRole("button", { name: /Razonamiento/ }),
        ).toHaveLength(2);
    });

    it("does not mark the response failed when a single tool call fails", () => {
        const { container } = render(
            <AssistantMessage
                events={[
                    {
                        type: "mcp_tool_call",
                        connector_id: "c1",
                        connector_name: "Drive",
                        tool_name: "search",
                        openai_tool_name: "drive_search",
                        status: "error",
                        error: "Connector unavailable",
                    },
                    { type: "content", text: "Here is what I found anyway." },
                ]}
            />,
        );

        // The response is not branded an error…
        expect(
            screen.queryByText(/Sorry, something went wrong\.|Lo siento, algo salió mal\./),
        ).not.toBeInTheDocument();

        // …while the failed step still reports itself once the steps are open.
        fireEvent.click(
            screen.getByRole("button", { name: "Terminado en 1 paso" }),
        );
        expect(container.querySelector(".bg-red-400")).not.toBeNull();
        expect(screen.getByText("Connector unavailable")).toBeInTheDocument();
    });

    it("says what a Chilean law call is reading while it runs", () => {
        const running = (openai_tool_name: string): AssistantEvent => ({
            type: "mcp_tool_call",
            connector_id: "",
            connector_name: "",
            tool_name: openai_tool_name,
            openai_tool_name,
            status: "ok",
            isStreaming: true,
        });
        const { rerender } = render(
            <AssistantMessage isStreaming events={[running("chile_read_legislation")]} />,
        );
        expect(screen.getByText("Leer legislación...")).toBeInTheDocument();
        rerender(<AssistantMessage isStreaming events={[running("mcp_c1_search")]} />);
        expect(screen.getByText("Usando el conector...")).toBeInTheDocument();
    });

    it("marks a successful connector call green and a failed one red", () => {
        const call = (status: "ok" | "error"): AssistantEvent => ({
            type: "mcp_tool_call",
            connector_id: "c1",
            connector_name: "Drive",
            tool_name: "search",
            openai_tool_name: "drive_search",
            status,
            ...(status === "error" ? { error: "Connector unavailable" } : {}),
        });
        const { container, unmount } = render(
            <AssistantMessage
                events={[call("ok"), { type: "content", text: "Found it." }]}
            />,
        );
        fireEvent.click(
            screen.getByRole("button", { name: "Terminado en 1 paso" }),
        );
        expect(container.querySelector(".bg-green-400")).not.toBeNull();
        expect(container.querySelector(".bg-red-400")).toBeNull();
        expect(container.querySelector(".bg-gray-500")).toBeNull();
        // The connector step carries a decorative svg icon beside its label.
        const icon = screen.getByTestId("connector-event-icon");
        expect(icon.getAttribute("src")).toContain(
            "/icons/features/connector.svg",
        );
        expect(icon).toHaveAttribute("aria-hidden", "true");
        expect(icon.parentElement).toHaveTextContent("Drive: Search");
        unmount();

        const failed = render(
            <AssistantMessage
                events={[call("error"), { type: "content", text: "Sorry." }]}
            />,
        );
        fireEvent.click(
            screen.getByRole("button", { name: "Terminado en 1 paso" }),
        );
        expect(failed.container.querySelector(".bg-red-400")).not.toBeNull();
        expect(failed.container.querySelector(".bg-green-400")).toBeNull();
    });

    it("keeps a pending connector approval open in the assistant flow", () => {
        render(<AssistantMessage events={[approvalRequest]} />);

        expect(screen.getByText("Pidiendo aprobación")).toBeVisible();
        expect(screen.getByText("Gmail: Enviar correo")).toBeVisible();
    });

    it("records the decision and the approved action's result", () => {
        render(
            <AssistantMessage
                events={[
                    approvalRequest,
                    {
                        type: "ask_inputs_response",
                        assistant_message_id: "m1",
                        ask_event_id: "ask-1",
                        responses: [
                            {
                                id: "approve-1",
                                kind: "approval",
                                decision: "approve",
                            },
                        ],
                    },
                    {
                        type: "mcp_tool_call",
                        connector_id: "gmail-native",
                        connector_name: "Gmail",
                        tool_name: "gmail_send",
                        openai_tool_name: "gmail_send",
                        status: "ok",
                        approval_id: "approve-1",
                    },
                    { type: "content", text: "Sent." },
                ]}
            />,
        );

        fireEvent.click(
            screen.getByRole("button", { name: "Terminado en 2 pasos" }),
        );
        fireEvent.click(screen.getByText("Pidió aprobación"));
        expect(screen.getByText("Aprobado")).toBeVisible();
        // The approval and its result, both in the interface's language.
        const rows = screen.getAllByText("Gmail: Enviar correo");
        expect(rows).toHaveLength(2);
        for (const row of rows) expect(row).toBeVisible();
    });

    it("names Google's tools, and keeps another connector's own words", () => {
        const call = {
            type: "mcp_tool_call",
            connector_id: "c1",
            status: "ok",
        } as const;
        render(
            <AssistantMessage
                events={[
                    {
                        ...call,
                        connector_name: "Google Drive",
                        tool_name: "search",
                        openai_tool_name: "google_drive_search",
                    },
                    {
                        ...call,
                        connector_name: "Mailer",
                        tool_name: "gmail_send",
                        tool_title: "Send email",
                        openai_tool_name: "mcp_c1_gmail_send",
                    },
                    { type: "content", text: "Done." },
                ]}
            />,
        );
        fireEvent.click(
            screen.getByRole("button", { name: "Terminado en 2 pasos" }),
        );
        expect(screen.getByText("Google Drive: Buscar archivos")).toBeVisible();
        expect(screen.getByText("Mailer: Send email")).toBeVisible();
    });

    it("names a Google tool while it runs", () => {
        expect(toolCallLabel("gmail_search")).toBe("Buscar correos...");
        expect(toolCallLabel("mcp_c1_gmail_search")).toBe(
            "Usando el conector...",
        );
    });

    it("marks the response failed for a top-level error event", () => {
        render(
            <AssistantMessage
                events={[
                    {
                        type: "error",
                        message: "The response was interrupted.",
                        safe_to_display: true,
                    } as AssistantEvent,
                ]}
            />,
        );

        expect(
            screen.getByText("The response was interrupted."),
        ).toBeInTheDocument();
    });

    it("shows in Spanish the server's sentence for a failed response", () => {
        render(
            <AssistantMessage
                events={[
                    {
                        type: "error",
                        message:
                            "The Anthropic plan doesn't include claude-x. Select another model, or upgrade the Anthropic plan.",
                        safe_to_display: true,
                    } as AssistantEvent,
                ]}
            />,
        );

        expect(
            screen.getByText(
                "El plan de Anthropic no incluye claude-x. Elige otro modelo o mejora el plan.",
            ),
        ).toBeInTheDocument();
    });

    it.each([
        { type: "mcp_tool_call", connector_name: "Gmail", tool_name: "gmail_send", openai_tool_name: "gmail_send", status: "error" },
        { type: "courtlistener_search_case_law", query: "lease" },
        { type: "courtlistener_get_cases", cluster_ids: [7] },
        { type: "courtlistener_find_in_case", cluster_id: 7, query: "rent" },
        { type: "courtlistener_find_in_case", cluster_id: 7, query: "rent", searches: [{ cluster_id: 7, query: "rent" }] },
        { type: "courtlistener_read_case", cluster_id: 7 },
        { type: "courtlistener_verify_citations", citation_count: 1 },
    ])("shows in Spanish why $type failed (%#)", (event) => {
        render(
            <AssistantMessage
                events={[
                    { ...event, error: "This tool could not complete its request." } as AssistantEvent,
                ]}
            />,
        );

        expect(
            screen.getByText(/Esta herramienta no pudo completar su solicitud\./),
        ).toBeInTheDocument();
        expect(screen.queryByText(/could not complete its request/)).toBeNull();
    });

    describe("subagents", () => {
        const delegation = (
            overrides: Partial<Extract<AssistantEvent, { type: "delegation" }>> = {},
        ): AssistantEvent => ({
            type: "delegation",
            delegation_id: "d1",
            title: "Review the lease",
            task: "List every rent review clause in lease.pdf.",
            status: "completed",
            brief: "Clause 4.2 sets an annual review.",
            events: [
                { type: "doc_read", filename: "lease.pdf" },
                { type: "case_citation", cluster_id: 1, case_name: null, citation: null, url: "" },
            ],
            model: "claude-haiku-4-5",
            effort: "standard",
            usage: { input_tokens: 1000, output_tokens: 200 },
            ...overrides,
        });
        const second = delegation({ delegation_id: "d2", title: "Check the guarantee" });
        const openTimeline = (label = "Terminado en 1 paso · 1 subagente") =>
            fireEvent.click(screen.getByRole("button", { name: label }));
        const pill = (title: RegExp | string) =>
            within(screen.getByRole("group", { name: "Subagentes" })).getByRole("button", {
                name: typeof title === "string" ? new RegExp(`^${title}`) : title,
            });
        const hasConnector = (text: string) =>
            !!screen
                .getByText(text)
                .closest("div.relative")
                ?.querySelector(':scope > [data-slot="event-connector"]');

        it("shows Mike starting the subagents, one pill each, with Mike's line running past them", () => {
            render(
                <AssistantMessage
                    events={[
                        { type: "doc_read", filename: "brief.pdf" },
                        delegation(),
                        second,
                        { type: "doc_read", filename: "summary.pdf" },
                        { type: "content", text: "Done." },
                    ]}
                />,
            );
            openTimeline("Terminado en 3 pasos · 2 subagentes");

            expect(screen.getByText("Inició 2 subagentes")).toBeVisible();
            expect(pill("Review the lease")).toHaveAttribute("aria-pressed", "false");
            expect(pill("Check the guarantee")).toBeVisible();
            expect(screen.getByText("2 subagentes terminados")).toBeVisible();
            // Mike's line runs through "Started", beside the card, and on from
            // "finished" to Mike's next step.
            expect(hasConnector("brief.pdf")).toBe(true);
            expect(hasConnector("Inició 2 subagentes")).toBe(true);
            expect(hasConnector("2 subagentes terminados")).toBe(true);
            // A subagent's steps stay hidden until its pill is selected, and
            // one subagent's details show at a time.
            expect(screen.queryByText("lease.pdf")).toBeNull();
            fireEvent.click(pill("Review the lease"));
            expect(pill("Review the lease")).toHaveAttribute("aria-pressed", "true");
            expect(screen.getByRole("region", { name: "Review the lease" })).toHaveTextContent("lease.pdf");
            fireEvent.click(pill("Check the guarantee"));
            expect(screen.queryByRole("region", { name: "Review the lease" })).toBeNull();
            expect(screen.getByRole("region", { name: "Check the guarantee" })).toBeVisible();
            fireEvent.click(pill("Check the guarantee"));
            expect(screen.queryByRole("region", { name: "Check the guarantee" })).toBeNull();
        });

        it("shows a selected subagent's status, the task from Mike, its steps and its brief", () => {
            render(<AssistantMessage events={[delegation(), { type: "content", text: "Done." }]} />);
            openTimeline();
            fireEvent.click(pill("Review the lease"));

            expect(screen.getByRole("region", { name: "Review the lease" })).toHaveTextContent("Terminado en 1 paso");
            // The pill names the subagent; its details don't repeat the title.
            expect(screen.getAllByText("Review the lease")).toHaveLength(1);
            // The model, reasoning and tokens stay hidden until the user asks for them.
            expect(screen.queryByText(/presupuesto de/)).toBeNull();
            expect(screen.queryByText(/List every rent review clause/)).toBeNull();
            fireEvent.click(screen.getByRole("button", { name: "Tarea de Mike" }));
            expect(screen.getByText(/List every rent review clause/)).toBeVisible();
            expect(screen.getByText("lease.pdf")).toBeVisible();

            fireEvent.click(screen.getByRole("button", { name: "Entregó un informe a Mike" }));
            expect(screen.getByRole("region", { name: "Informe" }))
                .toHaveTextContent("Clause 4.2 sets an annual review.");
        });

        it("shows a subagent's model, reasoning, tokens and budget at the bottom of its details when asked to", () => {
            profileState.responseDetailsVisible = true;
            render(
                <AssistantMessage
                    events={[
                        delegation({ reasoning: "low", token_budget: 2_500_000 }),
                        { type: "content", text: "Done." },
                    ]}
                />,
            );
            openTimeline();
            fireEvent.click(pill("Review the lease"));

            const details = screen.getByText(/ \(Bajo\): 1,2 K tokens \(presupuesto de 2,5 M\)$/);
            const region = screen.getByRole("region", { name: "Review the lease" });
            expect(region.lastElementChild).toBe(details);
            expect(
                screen.getByText("Terminado en 1 paso", { selector: "p" }),
            ).not.toHaveTextContent("tokens");
        });

        it("leaves out what an older subagent run did not record", () => {
            profileState.responseDetailsVisible = true;
            render(<AssistantMessage events={[delegation(), { type: "content", text: "Done." }]} />);
            openTimeline();
            fireEvent.click(pill("Review the lease"));
            const details = screen.getByText(/: 1,2 K tokens$/);
            expect(details).not.toHaveTextContent("(");
        });

        it.each([
            ["connects the last step to the brief", {}, true],
            ["leaves the last step unconnected without a brief", { brief: undefined }, false],
        ])("%s", (_name, overrides, connected) => {
            render(<AssistantMessage events={[delegation(overrides), { type: "content", text: "Done." }]} />);
            openTimeline();
            fireEvent.click(pill("Review the lease"));
            expect(hasConnector("lease.pdf")).toBe(connected);
        });

        it.each([
            [{}, "Terminado en 1 paso"],
            [{ status: "incomplete" as const }, "Se detuvo en su límite · informe parcial · 1 paso"],
            [{ status: "cancelled" as const }, "Detenido · 1 paso"],
            [{ status: "failed" as const }, "No pudo terminar"],
            [{ status: "needs_input" as const, question: "Which lease?" }, "Le hizo una pregunta a Mike · 1 paso"],
            [{ status: "needs_input" as const, approval_ids: ["approve-1"] }, "Esperando tu aprobación · 1 paso"],
            [{ continued_from: "d0" }, "Retomado · Terminado en 1 paso"],
        ])("reports how the subagent ended, with its pill and in its details", (overrides, status) => {
            render(<AssistantMessage events={[delegation(overrides), { type: "content", text: "Done." }]} />);
            openTimeline();
            expect(pill("Review the lease")).toHaveAccessibleName(`Review the lease, ${status}`);
            fireEvent.click(pill("Review the lease"));
            expect(screen.getByRole("region", { name: "Review the lease" })).toHaveTextContent(status);
        });

        it.each([
            [[delegation({ continued_from: "d0" })], "Retomó un subagente"],
            [[delegation({ continued_from: "d0" }), second], "Inició 1 y retomó 1 subagentes"],
        ])("says when Mike resumed a subagent", (delegations, label) => {
            render(<AssistantMessage events={[...delegations, { type: "content", text: "Done." }]} />);
            openTimeline(`Terminado en 1 paso · ${delegations.length} subagente${delegations.length === 1 ? "" : "s"}`);
            expect(screen.getByText(label)).toBeVisible();
        });

        it("shows the question a paused subagent asked Mike", () => {
            render(
                <AssistantMessage
                    events={[
                        delegation({ status: "needs_input", question: "Which lease, the 2019 or the 2021 one?" }),
                        { type: "content", text: "Done." },
                    ]}
                />,
            );
            openTimeline();
            fireEvent.click(pill("Review the lease"));
            expect(screen.getByText("Le preguntó a Mike")).toBeVisible();
            expect(screen.getByText("Which lease, the 2019 or the 2021 one?")).toBeVisible();
        });

        it("shows a running subagent's activity and holds Mike's line until every subagent finishes", () => {
            render(
                <AssistantMessage
                    isStreaming
                    events={[
                        delegation({ isStreaming: true, activity: "read_document", events: [] }),
                        second,
                    ]}
                />,
            );
            expect(pill("Review the lease")).toHaveAccessibleName("Review the lease, En curso · Leyendo el documento...");
            expect(screen.queryByText("2 subagentes terminados")).toBeNull();
            expect(hasConnector("Inició 2 subagentes")).toBe(false);
            fireEvent.click(pill("Review the lease"));
            expect(screen.getByText("Los pasos aparecen cuando el subagente termina.")).toBeVisible();
        });

        const laneIcon = (title: string) => {
            const icon = screen
                .getByRole("button", { name: new RegExp(`^${title}`) })
                .querySelector<HTMLElement>('[data-slot="subagent-icon"]');
            const mark = icon?.firstElementChild as HTMLElement | null | undefined;
            return { tint: icon?.dataset.tint, spinning: mark?.style.animationPlayState === "running" };
        };

        it("gives each subagent its own coloured mark, turning only while it works", () => {
            render(
                <AssistantMessage
                    isStreaming
                    events={[delegation({ isStreaming: true, events: [] }), second]}
                />,
            );
            const running = laneIcon("Review the lease");
            const done = laneIcon("Check the guarantee");
            expect(running).toEqual({ tint: "sky", spinning: true });
            expect(done).toEqual({ tint: "violet", spinning: false });
        });

        it("marks a subagent that couldn't finish with the error mark", () => {
            const { container } = render(
                <AssistantMessage events={[delegation({ status: "failed" }), { type: "content", text: "Done." }]} />,
            );
            openTimeline();
            const fill = container.querySelector('[data-slot="subagent-icon"] linearGradient[id$="-m-glassFill"] stop');
            expect((fill as SVGStopElement).style.stopColor.replace(/\s/g, "")).toBe("rgb(248,113,113)");
        });

        it("keeps a subagent's colour when Mike resumes it later in the answer", () => {
            render(
                <AssistantMessage
                    events={[
                        delegation(),
                        second,
                        { type: "doc_read", filename: "notes.pdf" },
                        delegation({ delegation_id: "d3", continued_from: "d2", title: "Recheck the guarantee" }),
                        { type: "content", text: "Done." },
                    ]}
                />,
            );
            openTimeline("Terminado en 3 pasos · 3 subagentes");
            expect(laneIcon("Check the guarantee").tint).toBe("violet");
            expect(laneIcon("Recheck the guarantee").tint).toBe("violet");
        });

        it("finds a nested citation check's cases among the subagent's own steps", () => {
            render(
                <AssistantMessage
                    events={[
                        delegation({
                            events: [
                                { type: "courtlistener_verify_citations", citation_count: 1, match_count: 1 },
                                { type: "case_citation", cluster_id: 7, case_name: "Roe v. Wade", citation: "410 U.S. 113", url: "" },
                            ],
                        }),
                        { type: "content", text: "Done." },
                    ]}
                />,
            );
            openTimeline();
            fireEvent.click(pill("Review the lease"));
            fireEvent.click(screen.getByRole("button", { name: /Verificación lista: 1 cita/ }));
            expect(screen.getByText("Roe v. Wade, 410 U.S. 113")).toBeVisible();
        });
    });
});

describe("AssistantMessage stopped steps", () => {
    beforeEach(() => {
        vi.stubGlobal("ResizeObserver", class {
            observe() {}
            disconnect() {}
            unobserve() {}
        });
    });

    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it("labels connector and CourtListener steps the turn stopped as stopped, without invented counts", () => {
        render(<AssistantMessage isStreaming events={[
            { type: "mcp_tool_call", connector_id: "", connector_name: "", tool_name: "crm_update_record",
                openai_tool_name: "crm_update_record", status: "ok", interrupted: true },
            { type: "courtlistener_search_case_law", query: "fair use", interrupted: true },
            { type: "courtlistener_get_cases", cluster_ids: [1, 2], interrupted: true },
            { type: "courtlistener_find_in_case", cluster_id: 1, query: "damages", interrupted: true },
            { type: "courtlistener_read_case", cluster_id: 1, interrupted: true },
            { type: "courtlistener_verify_citations", citation_count: 3, interrupted: true },
        ]} />);
        for (const label of [
            "Llamada al conector detenida",
            "Búsqueda de jurisprudencia detenida",
            "Se detuvo la obtención de 2 casos",
            "Búsqueda en el caso detenida",
            "Se detuvo la lectura del caso caso",
            "Se detuvo la verificación de 3 citas",
        ]) {
            expect(screen.getByText(label)).toBeInTheDocument();
        }
        expect(screen.queryByText(/0 resultados|0 coincidencias/)).not.toBeInTheDocument();
        expect(screen.queryByText(/^Se buscó jurisprudencia|^Obtención lista|^Verificación lista|^Se leyó el caso/)).not.toBeInTheDocument();
    });

    it("says a subagent the turn stopped was stopped, not finished", () => {
        // Rendered open, as the timeline is while its turn is on screen.
        render(<AssistantMessage isStreaming events={[
            { type: "delegation", delegation_id: "d1", title: "Research", task: "Find cases",
                events: [], interrupted: true },
        ]} />);
        expect(screen.getByText("Subagente detenido")).toBeInTheDocument();
        expect(screen.queryByText("Subagente terminado")).not.toBeInTheDocument();
    });

    it("counts finished and stopped subagents apart in a mixed group", () => {
        render(<AssistantMessage isStreaming events={[
            { type: "delegation", delegation_id: "d1", title: "Research", task: "Find cases",
                events: [], status: "completed" },
            { type: "delegation", delegation_id: "d2", title: "Summary", task: "Summarize",
                events: [], interrupted: true },
        ]} />);
        expect(screen.getByText("Subagentes terminados: 1; detenidos: 1")).toBeInTheDocument();
        expect(screen.queryByText("2 subagentes terminados")).not.toBeInTheDocument();
    });

    // After a reload the client-only `interrupted` flag is gone; the stored
    // subagent carries the server's `status: "cancelled"` instead.
    const reloaded = (events: AssistantEvent[]) => {
        render(<AssistantMessage events={[
            ...events,
            { type: "content", text: "Cancelled by user." },
        ]} />);
        fireEvent.click(screen.getByRole("button", { name: /subagent/ }));
    };

    it("says a stored cancelled subagent was stopped, not finished", () => {
        reloaded([
            { type: "delegation", delegation_id: "d1", title: "Research", task: "Find cases",
                events: [], status: "cancelled" },
        ]);
        expect(screen.getByText("Subagente detenido")).toBeInTheDocument();
        // The stored text is English; the person reads it in Spanish.
        expect(screen.getByText("Respuesta detenida.")).toBeInTheDocument();
        expect(screen.queryByText("Subagente terminado")).not.toBeInTheDocument();
    });

    it("counts a stored cancelled subagent as stopped beside a finished one", () => {
        reloaded([
            { type: "delegation", delegation_id: "d1", title: "Research", task: "Find cases",
                events: [], status: "completed" },
            { type: "delegation", delegation_id: "d2", title: "Summary", task: "Summarize",
                events: [], status: "cancelled" },
        ]);
        expect(screen.getByText("Subagentes terminados: 1; detenidos: 1")).toBeInTheDocument();
        expect(screen.queryByText("2 subagentes terminados")).not.toBeInTheDocument();
    });
});

describe("AssistantMessage response details", () => {
    const answer = (): AssistantEvent[] => [
        { type: "content", text: "Here is the answer." },
        {
            type: "response_details",
            model: "gemini-3.8-flash",
            reasoning: "medium",
            usage: { input_tokens: 1200, output_tokens: 100 },
        },
    ];

    it("keeps what the answer ran on hidden by default", () => {
        render(<AssistantMessage events={answer()} />);
        expect(screen.getByText("Here is the answer.")).toBeVisible();
        expect(screen.queryByText(/tokens/)).toBeNull();
    });

    it("shows the model, reasoning and tokens beside the copy button when asked to", () => {
        profileState.responseDetailsVisible = true;
        render(<AssistantMessage events={answer()} />);
        const details = screen.getByText("Gemini 3.8 Flash (Medio): 1,3 K tokens");
        expect(details.parentElement).toContainElement(
            screen.getByRole("button", { name: "Copiar respuesta" }),
        );
        // The details never open a timeline of their own.
        expect(screen.queryByRole("button", { name: /^Terminado en/ })).toBeNull();
    });

    it("adds what the answer's subagents used between them", () => {
        profileState.responseDetailsVisible = true;
        const subagent = (id: string, input_tokens: number): AssistantEvent => ({
            type: "delegation",
            delegation_id: id,
            title: `Task ${id}`,
            task: "Review.",
            status: "completed",
            events: [],
            model: "claude-haiku-4-5",
            effort: "standard",
            usage: { input_tokens, output_tokens: 0 },
        });
        render(<AssistantMessage events={[subagent("d1", 400_000), subagent("d2", 208_000), ...answer()]} />);
        expect(
            screen.getByText("Principal: Gemini 3.8 Flash (Medio): 1,3 K tokens. Subagentes, en total: 608 k tokens."),
        ).toBeVisible();
    });

    it("waits for the answer to finish", () => {
        profileState.responseDetailsVisible = true;
        render(<AssistantMessage isStreaming events={answer()} />);
        expect(screen.queryByText(/1,3 K tokens/)).toBeNull();
    });
});

describe("AssistantMessage citations", () => {
    beforeEach(() => {
        vi.stubGlobal("ResizeObserver", class {
            observe() {}
            disconnect() {}
            unobserve() {}
        });
    });
    afterEach(() => {
        vi.unstubAllGlobals();
    });

    const citation: DocumentCitation = {
        type: "citation_data",
        kind: "document",
        ref: 1,
        doc_id: "doc-0",
        document_id: "document-0",
        filename: "Lease.pdf",
        page: 2,
        quote: "Either party may terminate",
    };
    const events: AssistantEvent[] = [
        {
            type: "citations_recorded",
            refs: [1, 2],
            sources: [
                { name: "Lease.pdf", type: "pdf", ref: 1 },
                { name: "Companies Act 2006", type: "legislation", ref: 2 },
            ],
            quotes_not_found: 1,
            rejected: 0,
        },
        { type: "content", text: "Either party may terminate [1]." },
    ];

    it("shows the recorded citations as a step, and the list only once the answer is finished", () => {
        const { rerender } = render(
            <AssistantMessage isStreaming events={events} citations={[citation]} />,
        );
        // Like every step, it folds away once the answer starts.
        fireEvent.click(screen.getByRole("button", { name: /1 paso/ }));
        expect(screen.getByText("Se registraron 2 citas de")).toBeVisible();
        expect(screen.getByText("Lease.pdf")).toBeVisible();
        expect(screen.getByText("Companies Act 2006")).toBeVisible();
        expect(screen.getByText("1 texto citado no está en la fuente")).toBeVisible();
        expect(screen.queryByRole("heading", { name: "Citas" })).toBeNull();

        rerender(<AssistantMessage events={events} citations={[citation]} />);
        expect(screen.getByRole("heading", { name: "Citas" })).toBeVisible();
    });

    it("opens only the current recording when the same ref changes sources", () => {
        const onOpenCitationSource = vi.fn();
        const step = (name: string): AssistantEvent => ({
            type: "citations_recorded", refs: [1], sources: [{ name, type: "pdf", ref: 1 }],
            rejected: 0, quotes_not_found: 0,
        });
        render(<AssistantMessage isStreaming events={[step("Old.pdf"), step("Lease.pdf"), events[1]]}
            citations={[citation]} onOpenCitationSource={onOpenCitationSource} />);
        fireEvent.click(screen.getByRole("button", { name: /2 pasos/ }));
        expect(screen.getByText("Old.pdf")).toBeVisible();
        expect(screen.queryByRole("button", { name: "Old.pdf" })).toBeNull();
        fireEvent.click(screen.getByRole("button", { name: "Lease.pdf" }));
        expect(onOpenCitationSource).toHaveBeenCalledExactlyOnceWith(citation);
    });

    it("keeps a delegated recording with ref 1 separate from the parent", () => {
        const child: AssistantEvent = {
            type: "delegation", delegation_id: "d", title: "Research", task: "Read memo", status: "completed",
            effort: "standard", model: "test", events: [{ type: "citations_recorded", refs: [1],
                sources: [{ name: "Memo.pdf", type: "pdf", ref: 1 }], rejected: 0, quotes_not_found: 0 }],
        };
        render(<AssistantMessage isStreaming events={[child, ...events]} citations={[citation]} onOpenCitationSource={vi.fn()} />);
        fireEvent.click(screen.getByRole("button", { name: /2 pasos.*1 subagente/ }));
        fireEvent.click(screen.getByRole("button", { name: /^Research,/ }));
        expect(screen.getByText("Memo.pdf")).toBeVisible();
        expect(screen.queryByRole("button", { name: "Memo.pdf" })).toBeNull();
        expect(screen.getByRole("button", { name: "Lease.pdf" })).toBeVisible();
    });

    it("opens a cited source through the citation that cites it", () => {
        const onOpenCitationSource = vi.fn();
        render(
            <AssistantMessage
                isStreaming
                events={events}
                citations={[citation]}
                onOpenCitationSource={onOpenCitationSource}
            />,
        );
        fireEvent.click(screen.getByRole("button", { name: /1 paso/ }));
        fireEvent.click(screen.getByRole("button", { name: "Lease.pdf" }));
        expect(onOpenCitationSource).toHaveBeenCalledExactlyOnceWith(citation);
        // No citation with ref 2 has arrived yet, so the statute is not a button.
        expect(screen.queryByRole("button", { name: "Companies Act 2006" })).toBeNull();
        expect(screen.getByText("Companies Act 2006")).toBeVisible();
    });

    it("labels a withdrawal and keeps its former source out of the action buttons", () => {
        const removal = {
            type: "citations_recorded" as const, refs: [], sources: [], removed_refs: [1],
            quotes_not_found: 0, rejected: 0,
        };
        render(<AssistantMessage isStreaming events={[events[0], removal, events[1]]} citations={[]} onOpenCitationSource={vi.fn()} />);
        fireEvent.click(screen.getByRole("button", { name: /2 pasos/ }));
        expect(screen.getByText("Se quitó 1 cita")).toBeVisible();
        expect(screen.queryByRole("button", { name: citation.filename })).toBeNull();
    });

    it("says in one step what a recording withdrew and what it recorded", () => {
        const mixed = { ...events[0], removed_refs: [3] } as AssistantEvent;
        render(<AssistantMessage isStreaming events={[mixed, events[1]]} citations={[citation]} />);
        fireEvent.click(screen.getByRole("button", { name: /1 paso/ }));
        expect(screen.getByText("Se quitó 1 cita y se registraron 2 de")).toBeVisible();
    });

    it("shows a citations step in progress, and one the turn stopped", () => {
        const step = (state: { isStreaming?: boolean; interrupted?: boolean }): AssistantEvent => ({
            type: "citations_recorded", refs: [], sources: [], quotes_not_found: 0, rejected: 0, ...state,
        });
        const { rerender } = render(<AssistantMessage isStreaming events={[step({ isStreaming: true })]} />);
        expect(screen.getByText("Registrando las citas...")).toBeVisible();
        expect(screen.queryByText("No se pudieron registrar las citas")).toBeNull();

        rerender(<AssistantMessage events={[step({ interrupted: true })]} />);
        expect(screen.getByText("Registro de citas detenido")).toBeVisible();
        expect(screen.queryByText("No se pudieron registrar las citas")).toBeNull();
    });

    it("says when a call recorded nothing", () => {
        render(
            <AssistantMessage
                isStreaming
                events={[{ type: "citations_recorded", refs: [], sources: [], quotes_not_found: 0, rejected: 2 }]}
            />,
        );
        expect(screen.getByText("No se pudieron registrar las citas")).toBeVisible();
        expect(screen.getByText("2 citas rechazadas")).toBeVisible();
    });
});
