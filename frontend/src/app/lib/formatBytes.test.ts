import { describe, expect, it } from "vitest";
import { formatBytes } from "./formatBytes";

describe("formatBytes", () => {
    it.each([
        [0, "0 B"],
        [1023, "1.023 B"],
        [1024, "1,0 KB"],
        [1536, "1,5 KB"],
        [1024 * 1024 - 52, "1.023,9 KB"],
        [1024 * 1024 - 1, "1,0 MB"],
        [1024 * 1024, "1,0 MB"],
        [2.25 * 1024 * 1024, "2,3 MB"],
        [2048 * 1024 * 1024, "2.048,0 MB"],
    ])("writes %d bytes as %s", (bytes, text) => {
        expect(formatBytes(bytes)).toBe(text);
    });
});
