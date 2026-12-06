// System-authored guidance for the jurisdiction of the user or of the work.
//
// A profile's jurisdiction reaches the model twice: as a fenced profile fact
// (contextBuilders.ts), which is data only, and, when it names a
// jurisdiction we have guidance for, as that guidance, which is written by us
// and so goes in unfenced. Recognising the jurisdiction only selects our
// text: whatever the user typed is never copied into it.

import {
  anyChileanJurisdiction,
  chileanLegalContext,
  isChileanJurisdiction,
} from "../../../lib/chileJurisdiction";
import type { ChatMessage, WorkflowStore } from "./types";

/** The guidance for the user's own jurisdiction, or "". */
export function buildJurisdictionGuidancePrompt(
  jurisdiction: string | null | undefined,
): string {
  return isChileanJurisdiction(jurisdiction)
    ? chileanLegalContext("profile")
    : "";
}

/**
 * The guidance for the work itself: when a workflow the user attached in this
 * conversation is marked for a jurisdiction we have guidance for, and the
 * user's profile did not already bring that guidance in. Returns "" otherwise.
 */
export function buildWorkJurisdictionGuidancePrompt(args: {
  profileJurisdiction: string | null | undefined;
  messages: readonly Pick<ChatMessage, "role" | "workflow">[];
  workflowStore: WorkflowStore;
}): string {
  if (isChileanJurisdiction(args.profileJurisdiction)) return "";
  const jurisdictions = args.messages.flatMap((message) =>
    message.role === "user" && message.workflow
      ? (args.workflowStore.get(message.workflow.id)?.jurisdictions ?? [])
      : [],
  );
  return anyChileanJurisdiction(jurisdictions)
    ? chileanLegalContext("workflow")
    : "";
}
