"use client";

import { createPortal } from "react-dom";
import { useEffect, useId, type ReactNode } from "react";
import { Trash2 } from "lucide-react";
import {
  PillButtonUI,
  CloseButton,
  CONTENT_AREA_INSET_X_CLASS,
  LIQUID_GLASS_FLOAT_CLASS,
} from "@mike/ui";
import { cn } from "@/app/lib/utils";
import { t } from "@/app/lib/i18n";

type ConfirmStatus = "idle" | "loading" | "complete";

/**
 * What the button reads while its action runs, by the label it had. The words
 * cannot be built from the label ("Eliminar" plus "ing" is in no language);
 * any other label stays as it is, beside the button's spinner. The English
 * ones serve the dialogs of settings and organizations, which are not
 * translated yet.
 */
const RUNNING_LABELS: Record<string, string> = {
  Delete: "Deleting...",
  Remove: "Removing...",
  Leave: "Leaving...",
  Disable: "Disabling...",
  Continue: "Continuing...",
  [t("Delete")]: t("Deleting..."),
  [t("Delete file")]: t("Deleting..."),
  [t("Remove")]: t("Removing..."),
  [t("Replace")]: t("Replacing..."),
  [t("Leave")]: t("Leaving..."),
  [t("Disable")]: t("Disabling..."),
  [t("Continue")]: t("Continuing…"),
};

interface ConfirmPopupProps {
  open: boolean;
  title?: ReactNode;
  message?: ReactNode;
  confirmLabel?: ReactNode;
  confirmVariant?: "default" | "danger";
  confirmStatus?: ConfirmStatus;
  cancelLabel?: ReactNode;
  onConfirm: () => void;
  onCancel: () => void;
  confirmDisabled?: boolean;
  className?: string;
}

export function ConfirmPopup({
  open,
  title,
  message,
  confirmLabel = t("Confirm"),
  confirmVariant = "default",
  confirmStatus = "idle",
  cancelLabel = t("Cancel"),
  onConfirm,
  onCancel,
  confirmDisabled = false,
  className,
}: ConfirmPopupProps) {
  const titleId = useId();

  /**
   * Escape cancels.
   *
   * This popup asks a question and takes the keyboard's attention while it is
   * up, but it answered only to the mouse: there was no way to decline it
   * without finding and clicking Cancel, which is the one thing every other
   * dismissable surface in the app does with Escape. It is also announced as
   * a dialog now — a bare `div` gave screen readers a heading and two buttons
   * that appeared from nowhere, with nothing saying they belong together or
   * that an answer is being asked for.
   *
   * The key is claimed in the capture phase and stopped there. This popup is
   * routinely opened over a `ModalUI`, which closes itself on Escape from a
   * `window` listener in the bubble phase; without stopping propagation one
   * press answered both, so declining a delete confirmation also threw away
   * the settings modal underneath it along with any unsaved rename. The
   * topmost layer consumes the key, and the next press reaches the modal.
   */
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.stopPropagation();
      event.stopImmediatePropagation();
      onCancel();
    };
    document.addEventListener("keydown", handleKeyDown, true);
    return () => document.removeEventListener("keydown", handleKeyDown, true);
  }, [open, onCancel]);

  if (!open) return null;
  const confirmBusy = confirmStatus === "loading";
  const resolvedConfirmDisabled = confirmDisabled || confirmStatus !== "idle";
  const isDangerAction = confirmVariant === "danger";
  const resolvedConfirmLabel =
    confirmStatus === "loading" && typeof confirmLabel === "string"
      ? (RUNNING_LABELS[confirmLabel] ?? confirmLabel)
      : confirmStatus === "complete"
        ? t("Done")
        : confirmLabel;

  return createPortal(
    // Centred on the page beside the sidebar, not the window.
    <div
      className={`pointer-events-none fixed bottom-5 z-[230] flex justify-center px-4 ${CONTENT_AREA_INSET_X_CLASS}`}
    >
      <div
        role="dialog"
        aria-labelledby={title ? titleId : undefined}
        aria-label={title ? undefined : t("Confirm action")}
        className={cn(
          `pointer-events-auto relative w-[min(92vw,520px)] rounded-2xl p-2.5 pl-3 text-sm ${LIQUID_GLASS_FLOAT_CLASS}`,
          className,
        )}
      >
        <CloseButton
          onClick={onCancel}
          label={t("Close confirmation")}
          size="sm"
          className="absolute right-2.5 top-2.5"
        />
        {title && (
          <div id={titleId} className="pr-4 text-sm font-medium text-gray-950 mb-3">
            {title}
          </div>
        )}
        {message && (
          <div className={cn("pr-4 text-xs text-gray-700", title && "mt-1")}>
            {message}
          </div>
        )}
        <div className="mt-3 flex items-center justify-end gap-2">
          <PillButtonUI tone="white" size="sm" onClick={onCancel}>
            {cancelLabel}
          </PillButtonUI>
          <PillButtonUI
            tone={isDangerAction ? "danger" : "black"}
            size="sm"
            onClick={onConfirm}
            disabled={resolvedConfirmDisabled}
            loading={confirmBusy}
          >
            {isDangerAction && confirmStatus !== "complete" && (
              <Trash2 className="h-3 w-3 shrink-0" />
            )}
            {resolvedConfirmLabel}
          </PillButtonUI>
        </div>
      </div>
    </div>,
    document.body,
  );
}
