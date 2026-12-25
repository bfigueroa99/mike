/**
 * What the add-in's workflow and playbook pickers store, show and search
 * (UI-ES-K5): the values stay in English and the screen shows their Spanish.
 */
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { practiceLabel } from "@mike/client";
import {
    DEFAULT_WORKFLOW_LANGUAGE,
    JURISDICTION_CHOICES,
    LANGUAGE_CHOICES,
    PRACTICE_CHOICES,
    WORKFLOW_JURISDICTION_OPTIONS,
    WORKFLOW_LANGUAGE_OPTIONS,
    WORKFLOW_PRACTICE_OPTIONS,
    choicesFor,
    jurisdictionLabel,
} from "../../../word-addin/src/taskpane/lib/workflowMetadata";
import { playbookTitle } from "../../../word-addin/src/taskpane/components/playbooks/PlaybookModal";
import { WorkflowList } from "../../../word-addin/src/taskpane/components/workflows/WorkflowList";
import type { Workflow } from "../../../word-addin/src/taskpane/types";

const label = (choices: { value: string; label: string }[], value: string) =>
    choices.find((choice) => choice.value === value)?.label;

describe("the choices of a workflow", () => {
    it("store the English values and show the Spanish", () => {
        for (const [choices, values] of [
            [LANGUAGE_CHOICES, WORKFLOW_LANGUAGE_OPTIONS],
            [PRACTICE_CHOICES, WORKFLOW_PRACTICE_OPTIONS],
            [JURISDICTION_CHOICES, WORKFLOW_JURISDICTION_OPTIONS],
        ] as const) {
            expect(choices.map((choice) => choice.value).sort()).toEqual([...values].sort());
            expect(choices.at(-1)?.value).toBe("Other");
        }
        expect(DEFAULT_WORKFLOW_LANGUAGE).toBe("English");
        expect(label(LANGUAGE_CHOICES, "English")).toBe("Inglés");
        expect(label(PRACTICE_CHOICES, "Litigation")).toBe("Litigios");
        expect(label(JURISDICTION_CHOICES, "Germany")).toBe("Alemania");
    });

    it("name a saved area the list lacks, instead of its English in a text field", () => {
        const saved = choicesFor("Banking and Finance", PRACTICE_CHOICES, practiceLabel);
        expect(saved).toMatchObject({ selected: "Banking and Finance", custom: "" });
        expect(saved.choices).toHaveLength(PRACTICE_CHOICES.length + 1);
        expect(label(saved.choices, "Banking and Finance")).toBe("Banca y finanzas");
    });

    it("leave what a person typed in the text field", () => {
        expect(choicesFor("Derecho minero", PRACTICE_CHOICES, practiceLabel)).toEqual({
            choices: PRACTICE_CHOICES, selected: "Other", custom: "Derecho minero",
        });
        expect(choicesFor("Germany, France", JURISDICTION_CHOICES, jurisdictionLabel)).toMatchObject({
            selected: "Other", custom: "Germany, France",
        });
    });
});

describe("the workflow list", () => {
    const workflow = {
        id: "w1", skill_md: "Do it.", metadata: { title: "Memo", practice: "Private Credit" },
    } as unknown as Workflow;

    it.each(["credito", "Crédito", "private credit", "memo"])("finds a workflow by %s", (search) => {
        render(
            <WorkflowList
                workflows={[workflow]} search={search}
                onSearchChange={() => {}} onSelect={() => {}}
            />,
        );
        expect(screen.getByText("Memo")).toBeInTheDocument();
        expect(screen.getByText("Crédito privado")).toBeInTheDocument();
    });
});

it("a playbook nobody named goes to the model under its English name", () => {
    expect(playbookTitle({ name: " " })).toBe("Untitled playbook");
});
