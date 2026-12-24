"use client";

import { useId } from "react";
import type { ContentVisibility } from "@/app/components/shared/types";
import { t } from "@/app/lib/i18n";
import { FieldLabel } from "@/app/components/ui/form-field";
import { ModalSegmentedToggle } from "./ModalSegmentedToggle";

const OPTIONS: { value: ContentVisibility; label: string }[] = [
    { value: "private", label: t("Private") },
    { value: "organization", label: t("Public") },
];

/**
 * The "Organisational Access" choice for an organization's project or
 * workflow, as it appears among the item's details. The label names what
 * Private and Public are relative to: "Public" is public to the
 * organization, not to the world.
 *
 *   Private  only the individuals it is shared with can open it (the default)
 *   Public   every member of the organization can open and edit it; a
 *            public playbook can be viewed and run, and is edited only by
 *            the people given that role
 *
 * It is not offered for a personal item, which has no "everyone" to be opened
 * to and is always shared by naming people.
 */
export function AccessVisibilityField({
    visibility,
    onChange,
    organizationName,
    resourceNoun,
    disabled = false,
}: {
    visibility: ContentVisibility;
    onChange: (visibility: ContentVisibility) => void;
    organizationName?: string | null;
    resourceNoun: "project" | "workflow" | "playbook";
    disabled?: boolean;
}) {
    const labelId = useId();
    const descriptionId = useId();
    const organization = organizationName || t("the organisation");
    const meaning = {
        project: {
            open: t("Everyone in {organization} can open and edit this project.", { organization }),
            private: t("Only the people you share this project with can open it."),
        },
        workflow: {
            open: t("Everyone in {organization} can open and edit this workflow.", { organization }),
            private: t("Only the people you share this workflow with can open it."),
        },
        playbook: {
            open: t("Everyone in {organization} can view and run this playbook.", { organization }),
            private: t("Only the people you share this playbook with can open it."),
        },
    }[resourceNoun];

    return (
        <div
            data-slot="access-visibility-field"
            role="group"
            aria-labelledby={labelId}
            aria-describedby={descriptionId}
        >
            <FieldLabel as="p" id={labelId}>
                {t("Organisational Access")}
            </FieldLabel>
            {/* The choice, and beside it what the choice means. The text takes
                the room the toggle leaves and wraps within it; where there is
                too little for a few words it drops onto its own line. */}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                <ModalSegmentedToggle
                    value={visibility}
                    onChange={onChange}
                    options={OPTIONS}
                    disabled={disabled}
                    className="shrink-0"
                />
                <p
                    id={descriptionId}
                    data-slot="access-visibility-description"
                    className="min-w-0 flex-[1_1_8rem] text-xs leading-4 text-gray-500"
                >
                    {visibility === "organization"
                        ? meaning.open
                        : meaning.private}
                </p>
            </div>
        </div>
    );
}
