"use client";

import { NoticeCardUI, noticeActionClassName } from "@mike/ui";
import type { MemoryAutosaveStatus } from "./useMemoryAutosave";
import type { MemoryCurrent } from "@/app/lib/mikeApi";
import { t } from "@/app/lib/i18n";

export function memoryActivityLabel(memory: MemoryCurrent) {
  if (memory.status === "scheduled") return t("Memory review scheduled");
  if (memory.status === "processing") return t("Updating memory…");
  return null;
}

export function MemoryConflictNotice({
  project = false,
  onReload,
  onKeepDraft,
}: {
  project?: boolean;
  onReload: () => void;
  onKeepDraft: () => void;
}) {
  // No close button: the draft cannot save until one of the two is chosen.
  return (
    <NoticeCardUI
      tone="info"
      role="alert"
      title={
        project
          ? t("Project memory changed while you were editing")
          : t("Memory changed while you were editing")
      }
      message={t("Reload what is saved now, or keep your draft and let it save over the change.")}
      actions={
        <>
          <button
            type="button"
            className={noticeActionClassName("secondary")}
            onClick={onReload}
          >
            {t("Reload latest")}
          </button>
          <button
            type="button"
            className={noticeActionClassName("primary")}
            onClick={onKeepDraft}
          >
            {t("Keep my draft")}
          </button>
        </>
      }
    />
  );
}

export function MemorySaveStatus({
  error,
  status,
  onRetry,
  compact = false,
}: {
  error: string | null;
  status: MemoryAutosaveStatus;
  onRetry: () => void;
  compact?: boolean;
}) {
  if (error) {
    return (
      <span
        className={`inline-flex items-center gap-2 ${compact ? "text-xs" : "text-sm"}`}
      >
        <span className="text-red-600" role="alert">
          {error}
        </span>
        <button
          type="button"
          className="font-medium text-gray-700 hover:text-gray-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40 focus-visible:ring-offset-2"
          onClick={onRetry}
        >
          {t("Retry")}
        </button>
      </span>
    );
  }
  if (status === "idle") return null;
  return (
    <span className="text-xs text-gray-500" role="status" aria-live="polite">
      {status === "saving" ? t("Saving…") : t("Saved")}
    </span>
  );
}
