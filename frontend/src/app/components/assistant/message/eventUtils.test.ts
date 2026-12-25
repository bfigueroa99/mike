import { describe, expect, it } from "vitest";
import { connectorCallLabel, toolCallLabel } from "./eventUtils";

describe("connector calls in the chat", () => {
    it("names a Chilean law call in Spanish, running and finished", () => {
        const event = {
            connector_name: "Chilean law",
            tool_name: "read_legislation",
            tool_title: "Read legislation",
            openai_tool_name: "chile_read_legislation",
        };
        expect(connectorCallLabel(event)).toBe("Derecho chileno: Leer legislación");
        expect(toolCallLabel("chile_read_legislation")).toBe("Leer legislación...");
    });

    it("keeps the words of somebody else's connector", () => {
        expect(connectorCallLabel({
            connector_name: "Chilean law",
            tool_name: "read_legislation",
            tool_title: "Read legislation",
            openai_tool_name: "mcp_c1_read_legislation",
        })).toBe("Chilean law: Read legislation");
    });
});
