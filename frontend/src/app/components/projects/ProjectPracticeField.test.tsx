import { useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ProjectPracticeField } from "./ProjectPracticeField";

function renderField(initial = "") {
    const onChange = vi.fn();
    function Field() {
        const [value, setValue] = useState(initial);
        return (
            <ProjectPracticeField
                id="practice"
                value={value}
                onChange={(next) => {
                    onChange(next);
                    setValue(next);
                }}
            />
        );
    }
    render(<Field />);
    return onChange;
}

describe("ProjectPracticeField", () => {
    it("reads in Spanish and saves the stored English value", async () => {
        const user = userEvent.setup();
        const onChange = renderField("Litigation");

        const select = screen.getByRole("button", { name: /Litigios/ });
        await user.click(select);
        await user.click(screen.getByRole("menuitem", { name: "Tributario" }));

        expect(onChange).toHaveBeenLastCalledWith("Tax");
        expect(
            screen.getByRole("button", { name: /Tributario/ }),
        ).toBeInTheDocument();
    });

    it("asks for the name of a practice that is not in the list", async () => {
        const user = userEvent.setup();
        const onChange = renderField();

        await user.click(screen.getByRole("button", { name: /Ninguna/ }));
        await user.click(screen.getByRole("menuitem", { name: "Otra" }));
        expect(onChange).toHaveBeenLastCalledWith("Other");

        await user.type(
            screen.getByPlaceholderText("Escribe el área de práctica..."),
            "M",
        );
        expect(onChange).toHaveBeenLastCalledWith("M");
    });
});
