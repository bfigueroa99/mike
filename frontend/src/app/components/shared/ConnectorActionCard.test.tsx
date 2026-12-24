import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { ConnectorActionCard } from "./ConnectorActionCard";

it("names a Google action and where it runs in the interface's language", () => {
    render(<ConnectorActionCard item={{
        id: "approval", kind: "approval", title: "Send email", connector_name: "Gmail",
        tool_name: "gmail_send", arguments: {},
        binding: { type: "google", provider: "gmail", grant_id: "g" },
    }} />);
    expect(screen.getByRole("article", { name: "Enviar correo en Gmail" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Enviar correo" })).toBeInTheDocument();
});

it("renders prototype-named MCP argument keys literally at every depth", () => {
    render(<ConnectorActionCard item={{
        id: "approval", kind: "approval", title: "Custom action", connector_name: "MCP",
        tool_name: "custom", binding: { type: "mcp", connector_id: "c", tool_id: "t" },
        arguments: JSON.parse('{"constructor":"outer","toString":"text","__proto__":{"constructor":"nested","toString":"inner","__proto__":"literal"}}'),
    }} />);
    expect(screen.getByText("constructor", { selector: "dt" })).toBeInTheDocument();
    expect(screen.getByText("toString", { selector: "dt" })).toBeInTheDocument();
    expect(screen.getByText("__proto__", { selector: "dt" })).toBeInTheDocument();
    expect(screen.getByText(/constructor: nested/)).toHaveTextContent("toString: inner");
    expect(screen.getByText(/constructor: nested/)).toHaveTextContent("__proto__: literal");
});
