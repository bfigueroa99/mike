import { describe, expect, it } from "vitest";
import {
    chatTitleForDisplay,
    chatTitleForEditing,
    chatTitleToStore,
    UNTITLED_CHAT,
} from "./untitledChat";

describe("the untitled chat placeholder", () => {
    it("shows a missing or stored placeholder title translated", () => {
        expect(chatTitleForDisplay(null)).toBe("Chat sin título");
        expect(chatTitleForDisplay(UNTITLED_CHAT)).toBe("Chat sin título");
        expect(chatTitleForDisplay("Untitled Chat")).toBe("Chat sin título");
        expect(chatTitleForDisplay("Lease")).toBe("Lease");
        expect(chatTitleForDisplay("New Chat")).toBe("Chat nuevo");
        expect(chatTitleForDisplay(null, "new")).toBe("Chat nuevo");
    });

    it("pre-fills a rename with the translated placeholder", () => {
        expect(chatTitleForEditing(undefined)).toBe("Chat sin título");
        expect(chatTitleForEditing("  ")).toBe("Chat sin título");
        expect(chatTitleForEditing(UNTITLED_CHAT)).toBe("Chat sin título");
        expect(chatTitleForEditing("New Chat")).toBe("Chat nuevo");
        expect(chatTitleForEditing(" Lease ")).toBe("Lease");
    });

    it("saves the unchanged placeholder in English and anything else as typed", () => {
        expect(chatTitleToStore("Chat sin título")).toBe(UNTITLED_CHAT);
        expect(chatTitleToStore("Chat nuevo")).toBe("New Chat");
        expect(chatTitleToStore("Lease")).toBe("Lease");
    });
});
