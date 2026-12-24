import { useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it } from "vitest";
import type { Project } from "../shared/types";
import { ProjectPickerModal } from "./ProjectPickerModal";

function Picker() {
    const [selectedId, setSelectedId] = useState<string | null>(null);
    return <ProjectPickerModal
        open
        onClose={() => {}}
        projects={[
            { id: "first", name: "First matter", document_count: 3 },
            { id: "second", name: "Second matter", document_count: 5 },
        ] as Project[]}
        loading={false}
        selectedId={selectedId}
        onSelect={setSelectedId}
        breadcrumbs={["IDE", "Open project"]}
    />;
}

it("selects from the row or native checkbox and supports keyboard deselection", async () => {
    const user = userEvent.setup();
    render(<Picker />);
    const first = screen.getByRole("checkbox", { name: "Seleccionar First matter" });
    const second = screen.getByRole("checkbox", { name: "Seleccionar Second matter" });
    await user.click(screen.getByText("First matter"));
    expect(first).toBeChecked();
    expect(second).not.toBeChecked();
    await user.click(second);
    expect(second).toBeChecked();
    expect(first).not.toBeChecked();
    expect(second).toHaveFocus();
    await user.keyboard(" ");
    expect(second).not.toBeChecked();
    expect(second.closest("button")).toBeNull();
});

it("tells an empty list from a search that found nothing", async () => {
    const user = userEvent.setup();
    const picker = (projects: Project[]) => (
        <ProjectPickerModal
            open
            onClose={() => {}}
            projects={projects}
            loading={false}
            selectedId={null}
            onSelect={() => {}}
            breadcrumbs={["IDE", "Open project"]}
        />
    );
    const { rerender } = render(picker([]));
    expect(screen.getByText("Aún no hay proyectos")).toBeInTheDocument();

    rerender(picker([{ id: "first", name: "First matter" }] as Project[]));
    await user.type(screen.getByPlaceholderText("Buscar proyectos…"), "zzz");
    expect(screen.getByText("No se encontraron coincidencias")).toBeInTheDocument();
});
