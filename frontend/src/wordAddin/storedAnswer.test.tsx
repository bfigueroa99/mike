/**
 * A cloud chat reopened in Word: the server stores its own sentences in
 * English, and the pane shows them in the interface's language (UI-ES-K6).
 */
import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { AssistantMessage } from "../../../word-addin/src/taskpane/components/assistant/AssistantMessage";
import type { Message } from "../../../word-addin/src/taskpane/types";

const show = (events: unknown[]) =>
    render(
        <AssistantMessage
            {...({
                message: { id: "m1", role: "assistant", content: "", events } as unknown as Message,
                isStreaming: false,
                editStateByKey: {},
            } as unknown as React.ComponentProps<typeof AssistantMessage>)}
        />,
    );

it("shows a stored failure in Spanish", () => {
    show([{ type: "error", message: "The response was generated but could not be saved. Keep this document open and review its tracked changes in Word." }]);
    expect(screen.getByRole("alert")).toHaveTextContent(
        "La respuesta se generó, pero no se pudo guardar. Deja abierto este documento",
    );
});

it("shows a stopped answer in Spanish", () => {
    show([{ type: "content", text: "Cancelled by user." }]);
    expect(screen.getByText("Respuesta detenida.")).toBeInTheDocument();
    expect(screen.queryByText("Cancelled by user.")).toBeNull();
});
