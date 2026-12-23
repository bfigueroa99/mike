import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ProjectWorkspaceTips } from "./ProjectWorkspaceTips";

describe("ProjectWorkspaceTips", () => {
    afterEach(() => {
        vi.restoreAllMocks();
    });

    it("loads a random tip and rotates in both directions", async () => {
        vi.spyOn(Math, "random").mockReturnValue(0.45);
        render(<ProjectWorkspaceTips />);

        await waitFor(() =>
            expect(
                screen.getByText(/Pídele al chat que edite un documento del proyecto/),
            ).toBeVisible(),
        );
        expect(screen.getByText("Consejo:").tagName).toBe("STRONG");
        expect(screen.getByText("3/5")).toBeVisible();

        fireEvent.click(screen.getByRole("button", { name: "Consejo siguiente" }));
        expect(
            screen.getByText(/El chat puede crear un documento nuevo del proyecto/),
        ).toBeVisible();
        expect(screen.getByText("4/5")).toBeVisible();

        fireEvent.click(
            screen.getByRole("button", { name: "Consejo anterior" }),
        );
        expect(
            screen.getByText(/Pídele al chat que edite un documento del proyecto/),
        ).toBeVisible();
    });
});
