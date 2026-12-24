// The web's words for the Google tools (UI-ES-I7): every tool the server
// offers has its entry, and only Google's tools are renamed.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { approvalTitle, GOOGLE_TOOLS } from "./googleTools";
import { ES } from "./i18n/es";

const INTEGRATIONS = resolve(__dirname, "../../../../backend/src/lib/integrations");
const read = (file: string) => readFileSync(resolve(INTEGRATIONS, file), "utf8");

/** Tool name to the English title the server sends with it. */
function serverTools(): Map<string, string> {
    const drive = read("googleDrive.ts");
    const titles = drive.slice(
        drive.indexOf("const GOOGLE_DRIVE_TOOL_TITLES"),
        drive.indexOf("function googleDriveToolList"),
    );
    const tools = [
        ...titles.matchAll(/^\s+(google_drive_\w+): "([^"]+)"/gm),
        ...read("googleDriveWrites.ts").matchAll(
            /name: "(google_drive_\w+)",\s+title: "([^"]+)"/g,
        ),
        ...read("googleWorkspaceApi.ts").matchAll(
            /definition\(\s+"[^"]+",\s+"(\w+)",\s+"([^"]+)"/g,
        ),
    ];
    return new Map(tools.map((match) => [match[1], match[2]]));
}

/** Every tool name the server declares, however it is written. */
function declaredNames(): string[] {
    const names = ["googleDrive.ts", "googleDriveWrites.ts", "googleWorkspaceApi.ts"]
        .flatMap((file) => [
            ...read(file).matchAll(
                /(?:name: |definition\(\s+"[^"]+",\s+)"((?:google_|gmail_)\w+)"/g,
            ),
        ])
        .map((match) => match[1]);
    return [...new Set(names)].sort();
}

describe("the Google tools", () => {
    const server = serverTools();

    it("reads the server's tools", () => {
        expect(server.size).toBe(26);
        expect([...server.keys()].sort()).toEqual(declaredNames());
    });

    it("have an entry each, and no entry outlives its tool", () => {
        expect([...GOOGLE_TOOLS.keys()].sort()).toEqual(declaredNames());
    });

    it("translate the title the server sends, not another one", () => {
        for (const [name, title] of server) {
            expect(GOOGLE_TOOLS.get(name)?.title, name).toBe(ES[title]);
        }
    });
});

describe("approvalTitle", () => {
    const google = { type: "google", provider: "gmail", grant_id: "g1" } as const;

    it("names a Google action in the interface's language", () => {
        expect(
            approvalTitle({ binding: google, tool_name: "gmail_send", title: "Send email" }),
        ).toBe("Enviar correo");
    });

    it("keeps a connector's own words, even for a tool of the same name", () => {
        expect(
            approvalTitle({
                binding: { type: "mcp", connector_id: "c1", tool_id: "t1" },
                tool_name: "gmail_send",
                title: "Send email",
            }),
        ).toBe("Send email");
    });

    it("keeps the server's title for a Google tool it does not know", () => {
        expect(
            approvalTitle({ binding: google, tool_name: "gmail_new", title: "New tool" }),
        ).toBe("New tool");
    });
});
