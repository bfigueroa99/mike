import { describe, expect, it } from "vitest";
import { formatElapsedTime } from "./formatElapsedTime";

describe("formatElapsedTime", () => {
    const now = Date.parse("2026-09-15T12:00:00Z");

    it.each([
        [0, "ahora"],
        [59_999, "ahora"],
        [60_000, "1 min"],
        [120_000, "2 min"],
        [3_599_999, "59 min"],
        [3_600_000, "1 h"],
        [86_399_999, "23 h"],
        [86_400_000, "1 d"],
        [172_800_000, "2 d"],
        [-60_000, "ahora"],
    ])("formats an elapsed duration of %i ms as %s", (elapsed, expected) => {
        expect(
            formatElapsedTime(new Date(now - elapsed).toISOString(), now),
        ).toBe(expected);
    });

    it.each([null, undefined, "", "invalid"])(
        "omits unavailable timestamps (%s)",
        (timestamp) => {
            expect(formatElapsedTime(timestamp, now)).toBeNull();
        },
    );
});
