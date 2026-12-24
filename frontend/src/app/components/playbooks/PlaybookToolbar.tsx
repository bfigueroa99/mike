"use client";

import { Plus, Upload } from "lucide-react";
import { TableToolbar } from "@/app/components/shared/TableToolbar";
import { TabPillButtonUI } from "@mike/ui";
import { t } from "@/app/lib/i18n";

// A playbook's details are edited from a dialog, as in other features.
export const PLAYBOOK_VIEWS = ["rules", "references", "runs"] as const;
export type PlaybookView = (typeof PLAYBOOK_VIEWS)[number];

const VIEWS: { id: PlaybookView; label: string }[] = [
  { id: "rules", label: t("Rules") },
  { id: "references", label: t("References") },
  { id: "runs", label: t("Runs") },
];

export function PlaybookToolbar({
  disabled,
  canEdit,
  view,
  onViewChange,
  onUpload,
  onNewRun,
}: {
  disabled: boolean;
  canEdit: boolean;
  view: PlaybookView;
  onViewChange: (view: PlaybookView) => void;
  /** Adds a reference document; shown on References. */
  onUpload: () => void;
  /** Opens the new-run form; shown on Runs. */
  onNewRun: () => void;
}) {
  return (
    <nav aria-label={t("Playbook toolbar")} className="shrink-0">
      <TableToolbar
        leading={
          <div className="flex w-full flex-wrap items-center justify-between gap-1.5">
            <div
              role="group"
              aria-label={t("Playbook view")}
              className="flex flex-wrap items-center gap-1.5"
            >
              {VIEWS.map((entry) => (
                <TabPillButtonUI
                  key={entry.id}
                  active={view === entry.id}
                  onClick={() => onViewChange(entry.id)}
                >
                  {entry.label}
                </TabPillButtonUI>
              ))}
            </div>
            {/* Rules are added from the rule list's own + button. */}
            {view === "runs" && (
              <TabPillButtonUI disabled={disabled} onClick={onNewRun}>
                <Plus aria-hidden="true" className="h-3.5 w-3.5" />
                {t("New run")}
              </TabPillButtonUI>
            )}
            {view === "references" && (
              <TabPillButtonUI
                disabled={disabled || !canEdit}
                onClick={onUpload}
              >
                <Upload aria-hidden="true" className="h-3.5 w-3.5" />
                {t("Upload")}
              </TabPillButtonUI>
            )}
          </div>
        }
      />
    </nav>
  );
}
