import { t } from "@mike/client";
import { reportFault } from "./notify";

/**
 * What the document layer reports about an edit, in the interface's language.
 *
 * Those sentences are written in English and stay so: they also go back to the
 * model as a tool result and are saved with the chat. Only the card translates
 * them, when it shows them. editMessages.test.ts reads the files that write
 * them and fails on one without an entry.
 */
const EDIT_MESSAGES: ReadonlyMap<string, string> = new Map([
  [
    "Skipped — the source text could not be found in the document.",
    t("Skipped — the source text could not be found in the document."),
  ],
  [
    "Skipped — this passage cannot be safely located in the document.",
    t("Skipped — this passage cannot be safely located in the document."),
  ],
  [
    "The source text could not be found in the document.",
    t("The source text could not be found in the document."),
  ],
  [
    "Word couldn't check whether this change can be applied.",
    t("Word couldn't check whether this change can be applied."),
  ],
  ["Word couldn't apply this change.", t("Word couldn't apply this change.")],
  [
    "Word did not report a result for this change.",
    t("Word did not report a result for this change."),
  ],
  ["Word did not return an edit result.", t("Word did not return an edit result.")],
  [
    "This change was already applied to the document.",
    t("This change was already applied to the document."),
  ],
  [
    "Mike couldn't confirm whether this change was applied — check the document before retrying.",
    t("Mike couldn't confirm whether this change was applied — check the document before retrying."),
  ],
  [
    "Word no longer reports a revision for this change. Review it from Word’s Review tab.",
    t("Word no longer reports a revision for this change. Review it from Word’s Review tab."),
  ],
  [
    "The revisions in this passage changed after Mike applied the edit. Review them directly in Word.",
    t("The revisions in this passage changed after Mike applied the edit. Review them directly in Word."),
  ],
  [
    "Word refreshed this change. Please try the action again.",
    t("Word refreshed this change. Please try the action again."),
  ],
  [
    "Word couldn’t update this change. Review it directly in Word before retrying.",
    t("Word couldn’t update this change. Review it directly in Word before retrying."),
  ],
  [
    "Word couldn’t scroll to this change. Find it in Word’s Review tab.",
    t("Word couldn’t scroll to this change. Find it in Word’s Review tab."),
  ],
  [
    "Word couldn’t restore this tracked change. Review it from Word’s Review tab.",
    t("Word couldn’t restore this tracked change. Review it from Word’s Review tab."),
  ],
  [
    "Word couldn’t scroll to this tracked change.",
    t("Word couldn’t scroll to this tracked change."),
  ],
  [
    "Word couldn’t check whether this change can be applied.",
    t("Word couldn’t check whether this change can be applied."),
  ],
  [
    "Word couldn’t scroll to this proposed change.",
    t("Word couldn’t scroll to this proposed change."),
  ],
  [
    "This passage cannot be searched in Word.",
    t("This passage cannot be searched in Word."),
  ],
  [
    "The passage is no longer in the document.",
    t("The passage is no longer in the document."),
  ],
  [
    "Word couldn’t accept the pending changes.",
    t("Word couldn’t accept the pending changes."),
  ],
  [
    "The change is reviewable now, but its View link may not survive reopening the add-in.",
    t("The change is reviewable now, but its View link may not survive reopening the add-in."),
  ],
  [
    "The change is reviewable now, but its View link may not survive reopening the document.",
    t("The change is reviewable now, but its View link may not survive reopening the document."),
  ],
  [
    "Applied in Word, but Mike couldn’t retain its review controls. Review it from Word’s Review tab.",
    t("Applied in Word, but Mike couldn’t retain its review controls. Review it from Word’s Review tab."),
  ],
  ["Word couldn’t apply this change.", t("Word couldn’t apply this change.")],
  [
    "Word couldn’t restore the previous change-tracking mode.",
    t("Word couldn’t restore the previous change-tracking mode."),
  ],
  [
    "The change was applied, but a leftover marker could not be removed. It is safe to ignore.",
    t("The change was applied, but a leftover marker could not be removed. It is safe to ignore."),
  ],
  [
    "The change was applied, but its saved View link could not be cleared. It is safe to ignore.",
    t("The change was applied, but its saved View link could not be cleared. It is safe to ignore."),
  ],
  [
    "The change was applied, but a leftover marker could not be removed and its saved View link could not be cleared. It is safe to ignore.",
    t("The change was applied, but a leftover marker could not be removed and its saved View link could not be cleared. It is safe to ignore."),
  ],
  [
    "The change was applied, but its saved View link could not be cleared and a leftover marker could not be removed. It is safe to ignore.",
    t("The change was applied, but its saved View link could not be cleared and a leftover marker could not be removed. It is safe to ignore."),
  ],
  [
    "Word no longer reports a pending revision for this change.",
    t("Word no longer reports a pending revision for this change."),
  ],
  [
    "Some of this edit’s tracked changes are no longer available. Review them from Word’s Review tab.",
    t("Some of this edit’s tracked changes are no longer available. Review them from Word’s Review tab."),
  ],
  [
    "Word couldn't update the tracked change.",
    t("Word couldn't update the tracked change."),
  ],
  [
    "Word couldn't update the tracked changes.",
    t("Word couldn't update the tracked changes."),
  ],
  ["The tracked change is no longer available.", t("The tracked change is no longer available.")],
]);

export function editMessage(message: string): string {
  const known = EDIT_MESSAGES.get(message);
  if (known) return known;
  const partial = /^Applied (\d+) of (\d+) occurrences; the rest couldn’t be applied\.$/.exec(message);
  if (partial) {
    return t("Applied {count} of {total} occurrences; the rest couldn’t be applied.", {
      count: Number(partial[1]),
      total: Number(partial[2]),
    });
  }
  const found = /^Found (\d+) exact matches; (nothing was accepted|no edit was applied)\.$/.exec(message);
  if (!found) return message;
  const count = Number(found[1]);
  return found[2] === "nothing was accepted"
    ? t("Found {count} exact matches; nothing was accepted.", { count })
    : t("Found {count} exact matches; no edit was applied.", { count });
}

/**
 * A failed edit in two readings: `error` goes back to the model and is saved
 * with the chat, so it stays in English; the card shows `viewError`, which is
 * in the interface's language and may say more.
 */
export function editFault(
  error: unknown,
  fallback: string,
  operation: "word.edit_apply" | "word.edit_resolve",
): { error: string; viewError: string } {
  return {
    error: fallback,
    viewError: reportFault(error, { fallback, operation }).message,
  };
}
