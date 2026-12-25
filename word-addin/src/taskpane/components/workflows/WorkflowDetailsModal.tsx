import React, { useEffect, useRef, useState } from "react";
import { WorkflowSlashCommandUI } from "@mike/ui";
import type { Workflow } from "../../types";
import { deleteWorkflow, updateWorkflow } from "../../api/mikeApi";
import { Modal } from "../primitives/Modal";
import {
  ModalFieldLabel,
  ModalSelect,
  ModalTextInput,
} from "../primitives/ModalForm";
import {
  DEFAULT_WORKFLOW_JURISDICTION,
  DEFAULT_WORKFLOW_LANGUAGE,
  DEFAULT_WORKFLOW_PRACTICE,
  JURISDICTION_CHOICES,
  LANGUAGE_CHOICES,
  PRACTICE_CHOICES,
  choicesFor,
  jurisdictionLabel,
} from "../../lib/workflowMetadata";
import { reportFault } from "../../lib/notify";
import { languageLabel, practiceLabel, t } from "@mike/client";

/** What the form offers and picks for what the workflow holds. */
function savedChoices({ metadata }: Workflow) {
  return {
    language: choicesFor(
      metadata.language || DEFAULT_WORKFLOW_LANGUAGE,
      LANGUAGE_CHOICES,
      languageLabel,
    ),
    practice: choicesFor(
      metadata.practice || DEFAULT_WORKFLOW_PRACTICE,
      PRACTICE_CHOICES,
      practiceLabel,
    ),
    jurisdiction: choicesFor(
      metadata.jurisdictions?.length
        ? metadata.jurisdictions.join(", ")
        : DEFAULT_WORKFLOW_JURISDICTION,
      JURISDICTION_CHOICES,
      jurisdictionLabel,
    ),
  };
}

interface WorkflowDetailsModalProps {
  open: boolean;
  workflow: Workflow | null;
  onClose: () => void;
  onUpdated: (workflow: Workflow) => void;
  onDeleted: (workflowId: string) => void;
  deleteConfirmOpen: boolean;
  onDeleteConfirmOpenChange: (open: boolean) => void;
}

export function WorkflowDetailsModal({
  open,
  workflow,
  onClose,
  onUpdated,
  onDeleted,
  deleteConfirmOpen,
  onDeleteConfirmOpenChange,
}: WorkflowDetailsModalProps): React.ReactElement | null {
  const [title, setTitle] = useState("");
  const [language, setLanguage] = useState(DEFAULT_WORKFLOW_LANGUAGE);
  const [customLanguage, setCustomLanguage] = useState("");
  const [practice, setPractice] = useState(DEFAULT_WORKFLOW_PRACTICE);
  const [customPractice, setCustomPractice] = useState("");
  const [jurisdiction, setJurisdiction] = useState(
    DEFAULT_WORKFLOW_JURISDICTION,
  );
  const [customJurisdiction, setCustomJurisdiction] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const initializedWorkflowIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (!open || !workflow) {
      initializedWorkflowIdRef.current = null;
      return;
    }
    if (initializedWorkflowIdRef.current === workflow.id) return;
    initializedWorkflowIdRef.current = workflow.id;
    setTitle(workflow.metadata.title);

    const saved = savedChoices(workflow);
    setLanguage(saved.language.selected);
    setCustomLanguage(saved.language.custom);
    setPractice(saved.practice.selected);
    setCustomPractice(saved.practice.custom);
    setJurisdiction(saved.jurisdiction.selected);
    setCustomJurisdiction(saved.jurisdiction.custom);
    setError(null);
    setDeleting(false);
    setDeleteError(null);
  }, [open, workflow]);

  useEffect(() => {
    if (deleteConfirmOpen) setDeleteError(null);
  }, [deleteConfirmOpen]);

  if (!workflow) return null;
  const saved = savedChoices(workflow);

  const readOnly = workflow.is_system || workflow.allow_edit === false;
  const effectiveLanguage =
    language === "Other" ? customLanguage.trim() : language;
  const effectivePractice =
    practice === "Other" ? customPractice.trim() : practice;
  const effectiveJurisdiction =
    jurisdiction === "Other" ? customJurisdiction : jurisdiction;
  const jurisdictions = effectiveJurisdiction
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);
  const initialLanguage =
    workflow.metadata.language || DEFAULT_WORKFLOW_LANGUAGE;
  const initialPractice =
    workflow.metadata.practice || DEFAULT_WORKFLOW_PRACTICE;
  const initialJurisdictions = workflow.metadata.jurisdictions ?? [];
  const hasChanges =
    title.trim() !== workflow.metadata.title.trim() ||
    effectiveLanguage !== initialLanguage ||
    effectivePractice !== initialPractice ||
    JSON.stringify(jurisdictions) !== JSON.stringify(initialJurisdictions);

  const handleSave = async (): Promise<void> => {
    if (readOnly || !title.trim() || saving || !hasChanges) return;
    setSaving(true);
    setError(null);
    try {
      const updated = await updateWorkflow(workflow.id, {
        metadata: {
          title: title.trim(),
          language: effectiveLanguage || null,
          practice: effectivePractice || null,
          jurisdictions: jurisdictions.length ? jurisdictions : null,
        },
      });
      onUpdated({
        ...workflow,
        ...updated,
        metadata: { ...workflow.metadata, ...updated.metadata },
      });
      onClose();
    } catch (reason) {
      setError(
        reportFault(reason, {
          fallback: t("Mike couldn't save this workflow. Try again."),
          operation: "workflows.run",
        }).message,
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (): Promise<void> => {
    if (readOnly || deleting) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      await deleteWorkflow(workflow.id);
      onDeleted(workflow.id);
      onDeleteConfirmOpenChange(false);
      onClose();
    } catch (reason) {
      setDeleteError(
        reportFault(reason, {
          fallback: t("Mike couldn't delete this workflow. Try again."),
          operation: "workflows.run",
        }).message,
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <Modal
        open={open}
        onClose={onClose}
        parentLabel={t("Workflows")}
        title={t("View and Edit details")}
        primaryAction={
          readOnly
            ? undefined
            : {
                label: saving ? t("Saving…") : t("Save"),
                onClick: () => void handleSave(),
                disabled: !title.trim() || saving || !hasChanges,
              }
        }
      >
        <div data-modal-scroll="vertical" className="flex min-h-0 flex-1 flex-col overflow-y-auto pb-5">
          <div className="space-y-6">
            <div>
              <ModalFieldLabel htmlFor="workflow-details-title">
                {t("Title")}
              </ModalFieldLabel>
              <ModalTextInput
                id="workflow-details-title"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder={t("Add workflow name")}
                variant="minimal"
                disabled={readOnly}
              />
              <WorkflowSlashCommandUI title={title} />
            </div>

            <div>
              <ModalFieldLabel htmlFor="workflow-details-language">
                {t("Language")}
              </ModalFieldLabel>
              <ModalSelect
                id="workflow-details-language"
                value={language}
                options={saved.language.choices}
                disabled={readOnly}
                onChange={(value) => {
                  setLanguage(value);
                  if (value !== "Other") setCustomLanguage("");
                }}
              />
              {language === "Other" && (
                <ModalTextInput
                  value={customLanguage}
                  onChange={(event) => setCustomLanguage(event.target.value)}
                  placeholder={t("Enter language…")}
                  disabled={readOnly}
                  className="mt-2"
                />
              )}
            </div>

            <div>
              <ModalFieldLabel htmlFor="workflow-details-practice">
                {t("Practice area")}
              </ModalFieldLabel>
              <ModalSelect
                id="workflow-details-practice"
                value={practice}
                options={saved.practice.choices}
                disabled={readOnly}
                onChange={(value) => {
                  setPractice(value);
                  if (value !== "Other") setCustomPractice("");
                }}
              />
              {practice === "Other" && (
                <ModalTextInput
                  value={customPractice}
                  onChange={(event) => setCustomPractice(event.target.value)}
                  placeholder={t("Enter practice area…")}
                  disabled={readOnly}
                  className="mt-2"
                />
              )}
            </div>

            <div>
              <ModalFieldLabel htmlFor="workflow-details-jurisdiction">
                {t("Jurisdiction")}
              </ModalFieldLabel>
              <ModalSelect
                id="workflow-details-jurisdiction"
                value={jurisdiction}
                options={saved.jurisdiction.choices}
                disabled={readOnly}
                onChange={(value) => {
                  setJurisdiction(value);
                  if (value !== "Other") setCustomJurisdiction("");
                }}
              />
              {jurisdiction === "Other" && (
                <ModalTextInput
                  value={customJurisdiction}
                  onChange={(event) =>
                    setCustomJurisdiction(event.target.value)
                  }
                  placeholder={t("Enter jurisdiction…")}
                  disabled={readOnly}
                  className="mt-2"
                />
              )}
            </div>

            {error && (
              <p role="alert" className="text-sm text-red-500">
                {error}
              </p>
            )}
          </div>
        </div>
      </Modal>

      <Modal
        open={deleteConfirmOpen}
        onClose={() => !deleting && onDeleteConfirmOpenChange(false)}
        parentLabel={t("Workflows")}
        title={t("Delete workflow?")}
        primaryAction={{
          label: deleting ? t("Deleting…") : t("Delete"),
          tone: "danger",
          disabled: deleting,
          onClick: () => void handleDelete(),
        }}
        secondaryAction={{
          label: t("Cancel"),
          disabled: deleting,
          onClick: () => onDeleteConfirmOpenChange(false),
        }}
      >
        <div className="pb-5 text-sm leading-6 text-gray-600">
          <p>
            {workflow.is_default
              ? t("Deleting this default workflow also permanently deletes its corresponding Quick Action. It will not be recreated automatically.")
              : t("This workflow will be permanently deleted.")}
          </p>
          {deleteError && (
            <p role="alert" className="mt-3 text-red-500">
              {deleteError}
            </p>
          )}
        </div>
      </Modal>
    </>
  );
}
