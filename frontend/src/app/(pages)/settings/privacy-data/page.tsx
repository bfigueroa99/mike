"use client";

import { useState } from "react";
import { Download, Trash2 } from "lucide-react";
import { PillButtonUI, GlassCardUI } from "@mike/ui";
import {
  SettingsDescription,
  SettingsLabel,
} from "@/app/components/settings/SettingsText";
import { SettingsHeading } from "@/app/components/settings/SettingsHeading";
import { SettingsRow } from "@/app/components/settings/SettingsRow";
import { useChatHistoryContext } from "@/app/contexts/ChatHistoryContext";
import {
  PERSONAL_WORKSPACE,
  PERSONAL_WORKSPACE_LABEL,
  useWorkspace,
} from "@/app/contexts/WorkspaceContext";
import { useHasMultipleWorkspaces } from "@/app/hooks/useHasMultipleWorkspaces";
import { useMemberDataActions } from "@/app/hooks/useMemberDataActions";
import { EmptyState } from "@/app/components/ui/empty-state";
import { ConfirmPopup } from "@/app/components/popups/ConfirmPopup";
import {
  MfaVerificationPopup,
  needsMfaVerification,
} from "@/app/components/popups/MfaVerificationPopup";
import {
  deleteAllChats,
  deleteAllMemories,
  deleteAllProjects,
  deleteAllTabularReviews,
  downloadUserExport,
  getUserExportStatus,
  isMfaRequiredError,
  startUserExport,
  type UserExportType,
} from "@/app/lib/mikeApi";
import { UserVisibleError, notifyError } from "@/app/lib/userFacingError";
import { t } from "@/app/lib/i18n";

type DeleteDataAction = "chats" | "tabular-reviews" | "projects" | "memory";
type ExportDataAction =
  | "export-chats"
  | "export-tabular-reviews"
  | "export-account"
  | "export-memory";
type MfaRetryAction = DeleteDataAction | ExportDataAction;

const isDev = process.env.NODE_ENV !== "production";
const devLog = (...args: Parameters<typeof console.log>) => {
  if (isDev) console.log(...args);
};

/**
 * The confirmation for deleting data in one workspace. Each "Delete all"
 * reaches the active workspace only. `workspaceName` is set when the person
 * has more than one workspace, and the confirmation then names it, so an
 * irreversible delete says where it lands; with only Personal there is
 * nothing to tell apart, and it names none.
 */
function deleteDataCopy(
  action: DeleteDataAction,
  personal: boolean,
  workspaceName: string | null,
): { title: string; message: string } {
  const workspace = workspaceName;
  const undo = t("This action cannot be undone.");
  const titleAndMessage = (title: string, consequence: string) => ({
    title,
    message: `${consequence} ${undo}`,
  });
  switch (action) {
    case "chats":
      return workspace
        ? titleAndMessage(
            t("Delete all chats in {workspace}?", { workspace }),
            t(
              "This will permanently delete your assistant and tabular review chat history in {workspace}.",
              { workspace },
            ),
          )
        : titleAndMessage(
            t("Delete all chats?"),
            t(
              "This will permanently delete your assistant and tabular review chat history.",
            ),
          );
    case "tabular-reviews":
      return workspace
        ? titleAndMessage(
            t("Delete all tabular reviews in {workspace}?", { workspace }),
            t(
              "This will permanently delete all tabular reviews you own in {workspace}, including their cells and review chats.",
              { workspace },
            ),
          )
        : titleAndMessage(
            t("Delete all tabular reviews?"),
            t(
              "This will permanently delete all tabular reviews you own, including their cells and review chats.",
            ),
          );
    case "projects":
      if (!workspace) {
        return titleAndMessage(
          t("Delete all projects?"),
          t(
            "This will permanently delete all projects you own, including their documents, chats, and tabular reviews.",
          ),
        );
      }
      return titleAndMessage(
        t("Delete all projects in {workspace}?", { workspace }),
        personal
          ? t(
              "This will permanently delete all projects you own in {workspace}, including their documents, chats, and tabular reviews.",
              { workspace },
            )
          : t(
              "This will permanently delete all projects you created in {workspace}, including their documents, chats, and tabular reviews. Colleagues lose them too.",
              { workspace },
            ),
      );
    case "memory":
      if (!workspace) {
        return titleAndMessage(
          t("Delete all memory?"),
          t(
            "This permanently deletes your app memory and memories for private projects you created. Project collaborators will also lose those memories. Memory remains enabled and can be rebuilt from future conversations.",
          ),
        );
      }
      return titleAndMessage(
        t("Delete all memory in {workspace}?", { workspace }),
        personal
          ? t(
              "This permanently deletes your {workspace} memory and memories for private projects you created. Project collaborators will also lose those memories. Memory remains enabled and can be rebuilt from future conversations.",
              { workspace },
            )
          : t(
              "This permanently deletes your memory in {workspace}. Project memories there are not affected. Memory remains enabled and can be rebuilt from future conversations.",
              { workspace },
            ),
      );
  }
}

/** Imperative, lower case: "Couldn't delete your chats". */
const DELETE_ACTION_LABELS: Record<DeleteDataAction, string> = {
  chats: t("delete your chats"),
  "tabular-reviews": t("delete your tabular reviews"),
  projects: t("delete your projects"),
  memory: t("delete your memory"),
};

// Exports and deletion work on the active workspace, and in an organization
// only as far as its owners allow members. Keyed by workspace, so switching
// drops a confirmation or verification still open for the old one rather
// than carrying it into the new one.
export default function PrivacyDataPage() {
  const { workspaceId, activeOrganization } = useWorkspace();
  const multipleWorkspaces = useHasMultipleWorkspaces();
  const { canExport, canDelete } = useMemberDataActions();
  const workspace = workspaceId ?? PERSONAL_WORKSPACE;
  if (!canExport && !canDelete) {
    return (
      <EmptyState
        title={t("Managed by your organization")}
        description={
          activeOrganization?.name
            ? t(
                "Exporting and bulk-deleting your data in {organization} is managed by its owners and is not available to members.",
                { organization: activeOrganization.name },
              )
            : t(
                "Exporting and bulk-deleting your data in this organization is managed by its owners and is not available to members.",
              )
        }
      />
    );
  }
  return (
    <PrivacyData
      key={workspace}
      workspace={workspace}
      workspaceName={
        multipleWorkspaces
          ? (activeOrganization?.name ?? PERSONAL_WORKSPACE_LABEL)
          : null
      }
      canExport={canExport}
      canDelete={canDelete}
    />
  );
}

function PrivacyData({
  workspace,
  workspaceName,
  canExport,
  canDelete,
}: {
  /** "personal" or an organization id. */
  workspace: string;
  /** The workspace's name when the person has more than one, else null. */
  workspaceName: string | null;
  canExport: boolean;
  canDelete: boolean;
}) {
  const { loadChats, setCurrentChatId } = useChatHistoryContext();
  const [pendingDeleteAction, setPendingDeleteAction] =
    useState<DeleteDataAction | null>(null);
  const [deletingAction, setDeletingAction] = useState<DeleteDataAction | null>(
    null,
  );
  const [pendingMfaAction, setPendingMfaAction] =
    useState<MfaRetryAction | null>(null);
  const [isExportingAccount, setIsExportingAccount] = useState(false);
  const [isExportingChats, setIsExportingChats] = useState(false);
  const [isExportingTabularReviews, setIsExportingTabularReviews] =
    useState(false);
  const [isExportingMemory, setIsExportingMemory] = useState(false);

  const downloadBlob = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  // Exports run as durable backend jobs: schedule, poll until built, then
  // download the artifact. A double click dedupes onto the running job
  // server-side, and a build that outlives this tab can be re-downloaded by
  // clicking the button again (the poll finds the finished job).
  const EXPORT_POLL_MS = process.env.NODE_ENV === "test" ? 10 : 2000;
  const EXPORT_POLL_LIMIT = 150; // ~5 minutes
  const runAsyncExport = async (
    type: UserExportType,
    fallbackFilename: string,
  ) => {
    const { export_id } = await startUserExport(type, { workspace });
    for (let i = 0; i < EXPORT_POLL_LIMIT; i++) {
      await new Promise((resolve) => setTimeout(resolve, EXPORT_POLL_MS));
      const status = await getUserExportStatus(export_id);
      if (status.status === "failed") {
        throw new UserVisibleError(
          t(
            "Mike couldn't build the export. Try again, and contact support if it keeps happening.",
          ),
          { retryable: true },
        );
      }
      if (status.status === "done") {
        const { blob, filename } = await downloadUserExport(export_id);
        downloadBlob(blob, filename ?? status.filename ?? fallbackFilename);
        return;
      }
    }
    throw new UserVisibleError(
      t(
        "The export is taking longer than expected. It may still be building, so try again in a few minutes.",
      ),
      { retryable: true },
    );
  };

  const handleExportAccountData = async () => {
    devLog("[privacy-data/mfa] export account requested");
    setIsExportingAccount(true);
    try {
      if (await needsMfaVerification()) {
        setPendingMfaAction("export-account");
        return;
      }
      await runAsyncExport("account", t("mike-account-export.json"));
    } catch (error) {
      devLog("[privacy-data/mfa] export account failed", {
        isMfaRequired: isMfaRequiredError(error),
        error,
      });
      if (isMfaRequiredError(error)) {
        setPendingMfaAction("export-account");
        return;
      }
      notifyError(error, {
        action: t("export your account data"),
        onRetry: () => void handleExportAccountData(),
      });
    } finally {
      setIsExportingAccount(false);
    }
  };

  const handleExportChatData = async () => {
    devLog("[privacy-data/mfa] export chats requested");
    setIsExportingChats(true);
    try {
      if (await needsMfaVerification()) {
        setPendingMfaAction("export-chats");
        return;
      }
      await runAsyncExport("chats", t("mike-chat-export.json"));
    } catch (error) {
      devLog("[privacy-data/mfa] export chats failed", {
        isMfaRequired: isMfaRequiredError(error),
        error,
      });
      if (isMfaRequiredError(error)) {
        setPendingMfaAction("export-chats");
        return;
      }
      notifyError(error, {
        action: t("export your chats"),
        onRetry: () => void handleExportChatData(),
      });
    } finally {
      setIsExportingChats(false);
    }
  };

  const handleExportTabularReviewsData = async () => {
    devLog("[privacy-data/mfa] export tabular reviews requested");
    setIsExportingTabularReviews(true);
    try {
      if (await needsMfaVerification()) {
        setPendingMfaAction("export-tabular-reviews");
        return;
      }
      await runAsyncExport(
        "tabular-reviews",
        t("mike-tabular-reviews-export.json"),
      );
    } catch (error) {
      devLog("[privacy-data/mfa] export tabular reviews failed", {
        isMfaRequired: isMfaRequiredError(error),
        error,
      });
      if (isMfaRequiredError(error)) {
        setPendingMfaAction("export-tabular-reviews");
        return;
      }
      notifyError(error, {
        action: t("export your tabular reviews"),
        onRetry: () => void handleExportTabularReviewsData(),
      });
    } finally {
      setIsExportingTabularReviews(false);
    }
  };

  const handleExportMemoryData = async () => {
    devLog("[privacy-data/mfa] export memory requested");
    setIsExportingMemory(true);
    try {
      if (await needsMfaVerification()) {
        setPendingMfaAction("export-memory");
        return;
      }
      await runAsyncExport("memory-zip", t("mike-memory-export.zip"));
    } catch (error) {
      devLog("[privacy-data/mfa] export memory failed", {
        isMfaRequired: isMfaRequiredError(error),
        error,
      });
      if (isMfaRequiredError(error)) {
        setPendingMfaAction("export-memory");
        return;
      }
      notifyError(error, {
        action: t("export your memory"),
        onRetry: () => void handleExportMemoryData(),
      });
    } finally {
      setIsExportingMemory(false);
    }
  };

  const handleDeleteData = async (action: DeleteDataAction) => {
    devLog("[privacy-data/mfa] delete requested", { action });
    setDeletingAction(action);
    try {
      if (await needsMfaVerification()) {
        setPendingDeleteAction(null);
        setPendingMfaAction(action);
        return;
      }
      if (action === "chats") {
        await deleteAllChats(workspace);
        setCurrentChatId(null);
        await loadChats();
      } else if (action === "tabular-reviews") {
        await deleteAllTabularReviews(workspace);
      } else if (action === "memory") {
        await deleteAllMemories(workspace);
      } else {
        await deleteAllProjects(workspace);
        setCurrentChatId(null);
        await loadChats();
      }
      setPendingDeleteAction(null);
    } catch (error) {
      devLog("[privacy-data/mfa] delete failed", {
        action,
        isMfaRequired: isMfaRequiredError(error),
        error,
      });
      if (isMfaRequiredError(error)) {
        setPendingDeleteAction(null);
        setPendingMfaAction(action);
        return;
      }
      notifyError(error, {
        action: DELETE_ACTION_LABELS[action],
        // Re-open the confirmation rather than deleting again from the
        // notice: this erases data permanently, so it is always the dialog
        // that starts it.
        onRetry: () => setPendingDeleteAction(action),
      });
    } finally {
      setDeletingAction(null);
    }
  };

  const handleMfaVerified = async () => {
    const action = pendingMfaAction;
    devLog("[privacy-data/mfa] verification callback", { action });
    setPendingMfaAction(null);
    if (!action) return;

    if (action === "export-account") {
      await handleExportAccountData();
    } else if (action === "export-chats") {
      await handleExportChatData();
    } else if (action === "export-tabular-reviews") {
      await handleExportTabularReviewsData();
    } else if (action === "export-memory") {
      await handleExportMemoryData();
    } else {
      await handleDeleteData(action);
    }
  };

  const personal = workspace === PERSONAL_WORKSPACE;
  const pendingDeleteCopy = pendingDeleteAction
    ? deleteDataCopy(pendingDeleteAction, personal, workspaceName)
    : null;

  return (
    <div className="space-y-8">
      {canExport && (
        <section className="space-y-3">
          <SettingsHeading id="export-data">{t("Export data")}</SettingsHeading>
          <GlassCardUI>
            <SettingsRow>
              <div className="space-y-1">
                <SettingsLabel>{t("Export chats")}</SettingsLabel>
                <SettingsDescription>
                  {t("Download assistant and tabular review chat history as JSON.")}
                </SettingsDescription>
              </div>
              <PillButtonUI
                tone="black"
                size="sm"
                onClick={handleExportChatData}
                disabled={isExportingChats}
                loading={isExportingChats}
                className="shrink-0"
              >
                <Download className="h-4 w-4 shrink-0" />
                {isExportingChats ? t("Exporting...") : t("Export")}
              </PillButtonUI>
            </SettingsRow>
            <SettingsRow>
              <div className="space-y-1">
                <SettingsLabel>{t("Export tabular reviews")}</SettingsLabel>
                <SettingsDescription>
                  {t("Download all owned tabular reviews, cells, and review chat records as JSON.")}
                </SettingsDescription>
              </div>
              <PillButtonUI
                tone="black"
                size="sm"
                onClick={handleExportTabularReviewsData}
                disabled={isExportingTabularReviews}
                loading={isExportingTabularReviews}
                className="shrink-0"
              >
                <Download className="h-4 w-4 shrink-0" />
                {isExportingTabularReviews ? t("Exporting...") : t("Export")}
              </PillButtonUI>
            </SettingsRow>
            <SettingsRow>
              <div className="space-y-1">
                <SettingsLabel>{t("Export account JSON")}</SettingsLabel>
                <SettingsDescription>
                  {workspace === PERSONAL_WORKSPACE
                    ? t("Download account metadata, projects, document metadata, workflows, playbooks, and review data as JSON.")
                    : t("Download your projects, document metadata, workflows, playbooks, and review data here as JSON.")}
                </SettingsDescription>
              </div>
              <PillButtonUI
                tone="black"
                size="sm"
                onClick={handleExportAccountData}
                disabled={isExportingAccount}
                loading={isExportingAccount}
                className="shrink-0"
              >
                <Download className="h-4 w-4 shrink-0" />
                {isExportingAccount ? t("Exporting...") : t("Export")}
              </PillButtonUI>
            </SettingsRow>
            <SettingsRow>
              <div className="space-y-1">
                <SettingsLabel>{t("Export memory")}</SettingsLabel>
                <SettingsDescription>
                  {t("Download your app memory and every project memory you can access as Markdown files in a ZIP archive.")}
                </SettingsDescription>
              </div>
              <PillButtonUI
                tone="black"
                size="sm"
                aria-label={t("Export memory")}
                onClick={handleExportMemoryData}
                disabled={isExportingMemory}
                loading={isExportingMemory}
                className="shrink-0"
              >
                <Download className="h-4 w-4 shrink-0" />
                {isExportingMemory ? t("Exporting...") : t("Export")}
              </PillButtonUI>
            </SettingsRow>
          </GlassCardUI>
        </section>
      )}

      {canDelete && (
        <section className="space-y-3">
          <SettingsHeading id="delete-data">{t("Delete data")}</SettingsHeading>
          <GlassCardUI>
            <SettingsRow>
              <div className="space-y-1">
                <SettingsLabel>{t("Delete all chats")}</SettingsLabel>
                <SettingsDescription>
                  {t("Permanently delete your assistant and tabular review chat history.")}
                </SettingsDescription>
              </div>
              <PillButtonUI
                tone="danger"
                size="sm"
                onClick={() => setPendingDeleteAction("chats")}
                disabled={!!deletingAction}
                loading={deletingAction === "chats"}
                className="w-full shrink-0 sm:w-auto"
              >
                <Trash2 className="h-4 w-4 shrink-0" />
                {t("Delete")}
              </PillButtonUI>
            </SettingsRow>
            <SettingsRow>
              <div className="space-y-1">
                <SettingsLabel>{t("Delete all tabular reviews")}</SettingsLabel>
                <SettingsDescription>
                  {t("Permanently delete all tabular reviews you own, including cells and review chats.")}
                </SettingsDescription>
              </div>
              <PillButtonUI
                tone="danger"
                size="sm"
                onClick={() => setPendingDeleteAction("tabular-reviews")}
                disabled={!!deletingAction}
                loading={deletingAction === "tabular-reviews"}
                className="w-full shrink-0 sm:w-auto"
              >
                <Trash2 className="h-4 w-4 shrink-0" />
                {t("Delete")}
              </PillButtonUI>
            </SettingsRow>
            <SettingsRow>
              <div className="space-y-1">
                <SettingsLabel>{t("Delete all projects")}</SettingsLabel>
                <SettingsDescription>
                  {personal
                    ? t("Permanently delete all projects you own, including documents, chats, and tabular reviews.")
                    : t("Permanently delete all projects you created here, including documents, chats, and tabular reviews.")}
                </SettingsDescription>
              </div>
              <PillButtonUI
                tone="danger"
                size="sm"
                onClick={() => setPendingDeleteAction("projects")}
                disabled={!!deletingAction}
                loading={deletingAction === "projects"}
                className="w-full shrink-0 sm:w-auto"
              >
                <Trash2 className="h-4 w-4 shrink-0" />
                {t("Delete")}
              </PillButtonUI>
            </SettingsRow>
            <SettingsRow>
              <div className="space-y-1">
                <SettingsLabel>{t("Delete all memory")}</SettingsLabel>
                <SettingsDescription>
                  {personal
                    ? t("Permanently delete your app memory and memories for private projects you created.")
                    : t("Permanently delete your memory.")}
                </SettingsDescription>
              </div>
              <PillButtonUI
                tone="danger"
                size="sm"
                aria-label={t("Delete all memory")}
                onClick={() => setPendingDeleteAction("memory")}
                disabled={!!deletingAction}
                loading={deletingAction === "memory"}
                className="w-full shrink-0 sm:w-auto"
              >
                <Trash2 className="h-4 w-4 shrink-0" />
                {t("Delete")}
              </PillButtonUI>
            </SettingsRow>
          </GlassCardUI>
        </section>
      )}
      <ConfirmPopup
        open={!!pendingDeleteAction}
        title={pendingDeleteCopy?.title}
        message={pendingDeleteCopy?.message}
        confirmLabel={t("Delete")}
        confirmVariant="danger"
        confirmStatus={deletingAction ? "loading" : "idle"}
        cancelLabel={t("Cancel")}
        onCancel={() => {
          if (deletingAction) return;
          setPendingDeleteAction(null);
        }}
        onConfirm={() => {
          if (!pendingDeleteAction) return;
          void handleDeleteData(pendingDeleteAction);
        }}
      />
      <MfaVerificationPopup
        open={!!pendingMfaAction}
        onCancel={() => setPendingMfaAction(null)}
        onVerified={() => void handleMfaVerified()}
        title={t("Two-factor verification required")}
        message={t("This action is sensitive. Enter a code from your authenticator app to continue.")}
      />
    </div>
  );
}
