"use client";

import { useEffect, useMemo, useState } from "react";
import { ChevronDown } from "lucide-react";
import { Modal } from "@/app/components/modals/Modal";
import { ModalSelect } from "@/app/components/modals/ModalSelect";
import { SkeletonLine } from "@/app/components/shared/TablePrimitive";
import { textButtonUIClassName } from "@mike/ui";
import {
  getOrgMemberHandover,
  listOrgMembers,
  removeOrgMember,
  type OrgMember,
  type OrgMemberHandover,
} from "@/app/lib/mikeApi";
import { chatTitleForDisplay } from "@/app/lib/untitledChat";
import { nameForDisplay } from "@/app/lib/storedNames";
import { t } from "@/app/lib/i18n";

// Shared work is handed to one successor; unshared work is archived for
// 30 days. Existing co-owned items stay with their remaining owners.

export interface DepartingMember {
  user_id: string;
  display_name?: string | null;
  email?: string | null;
}

export interface MemberDepartureResult {
  /** The members who are gone. */
  removedUserIds: string[];
  /** Why the first of the others is not, if any could not be removed. */
  error: unknown | null;
}

/** "2 projects, 1 workflow and 3 chats", in the interface language. */
function joinCounts(parts: (string | false)[]): string {
  const kept = parts.filter((part): part is string => part !== false);
  return kept.length <= 1
    ? (kept[0] ?? "")
    : t("{first} and {last}", {
        first: kept.slice(0, -1).join(", "),
        last: kept[kept.length - 1],
      });
}

const nameOf = (member: DepartingMember) =>
  member.display_name?.trim() || member.email || t("This member");

export function MemberDepartureDialog({
  orgId,
  departing,
  leaving = false,
  areaName = t("Organization"),
  members,
  onCancel,
  onDone,
}: {
  orgId: string;
  /** Who is going: one person, or several removed together. */
  departing: DepartingMember[];
  /** The one person going is the signed-in user. */
  leaving?: boolean;
  /** What the caller calls the organization's area (organizationAreaName). */
  areaName?: string;
  /** The organization's members, when the caller already has them. */
  members?: OrgMember[];
  onCancel: () => void;
  onDone: (result: MemberDepartureResult) => void;
}) {
  const [handover, setHandover] = useState<OrgMemberHandover | null>(null);
  const [loadedMembers, setLoadedMembers] = useState<OrgMember[] | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [successor, setSuccessor] = useState("");
  const [working, setWorking] = useState(false);

  const departingIds = departing.map((member) => member.user_id).join(",");
  const hasRoster = members !== undefined;
  useEffect(() => {
    let cancelled = false;
    const ids = departingIds.split(",").filter(Boolean);
    Promise.all([
      ids.length > 1
        ? getOrgMemberHandover(orgId, ids[0], ids)
        : getOrgMemberHandover(orgId, ids[0]),
      hasRoster ? Promise.resolve(null) : listOrgMembers(orgId),
    ]).then(
      ([loaded, roster]) => {
        if (cancelled) return;
        setHandover(loaded);
        setLoadedMembers(roster);
      },
      () => {
        if (!cancelled) setLoadFailed(true);
      },
    );
    return () => {
      cancelled = true;
    };
  }, [orgId, departingIds, hasRoster]);

  const roster = members ?? loadedMembers;
  const candidates = useMemo(
    () =>
      (roster ?? [])
        .filter(
          (member) =>
            !departing.some((gone) => gone.user_id === member.user_id),
        )
        .map((member) => {
          const name = member.display_name?.trim();
          return {
            value: member.user_id,
            label: name || member.email || t("Unnamed member"),
            suffix: name && member.email ? `(${member.email})` : undefined,
          };
        }),
    [roster, departing],
  );

  const projects = handover?.projects ?? [];
  const workflows = handover?.workflows ?? [];
  const privateProjects = handover?.privateProjects ?? 0;
  const privateWorkflows = handover?.privateWorkflows ?? 0;
  const chats = handover?.chats ?? 0;
  const reviews = handover?.reviews ?? 0;
  const documents = handover?.documents ?? 0;
  const sharedChats = handover?.sharedChats ?? 0;
  const sharedReviews = handover?.sharedReviews ?? 0;
  const sharedDocuments = handover?.sharedDocuments ?? 0;
  const owed = projects.length + workflows.length + sharedChats + sharedReviews + sharedDocuments;
  const defaultSuccessor = (roster ?? []).find((member) => member.role === "owner" &&
    !departing.some((gone) => gone.user_id === member.user_id))?.user_id ?? "";
  const selectedSuccessor = successor || defaultSuccessor;
  const titles = [...projects, ...workflows]
    .map((item) => nameForDisplay(chatTitleForDisplay(item.title.trim()))).filter(Boolean);

  const several = departing.length > 1;
  const lead = leaving
    ? t("You will lose access to this organization's shared resources.")
    : several
      ? t("{count} selected members will lose access to this organization.", {
          count: departing.length,
        })
      : t("{name} will lose organization access.", {
          name: nameOf(departing[0] ?? { user_id: "" }),
        });
  const owedSummary = joinCounts([
    projects.length > 0 &&
      t.plural(projects.length, {
        one: "{count} project",
        other: "{count} projects",
      }),
    workflows.length > 0 &&
      t.plural(workflows.length, {
        one: "{count} workflow",
        other: "{count} workflows",
      }),
    sharedChats > 0 &&
      t.plural(sharedChats, {
        one: "{count} shared chat",
        other: "{count} shared chats",
      }),
    sharedReviews > 0 &&
      t.plural(sharedReviews, {
        one: "{count} shared tabular review",
        other: "{count} shared tabular reviews",
      }),
    sharedDocuments > 0 &&
      t.plural(sharedDocuments, {
        one: "{count} document",
        other: "{count} documents",
      }),
  ]);
  const archivedSummary = joinCounts([
    privateProjects > 0 &&
      t.plural(privateProjects, {
        one: "{count} private project",
        other: "{count} private projects",
      }),
    privateWorkflows > 0 &&
      t.plural(privateWorkflows, {
        one: "{count} private workflow",
        other: "{count} private workflows",
      }),
    chats > 0 &&
      t.plural(chats, {
        one: "{count} private chat",
        other: "{count} private chats",
      }),
    reviews > 0 &&
      t.plural(reviews, {
        one: "{count} tabular review",
        other: "{count} tabular reviews",
      }),
    documents > 0 &&
      t.plural(documents, {
        one: "{count} document",
        other: "{count} documents",
      }),
  ]);

  const ready = handover !== null && roster !== null && !loadFailed;
  const canConfirm = ready && !working && (owed === 0 || selectedSuccessor !== "");

  async function confirm() {
    if (!canConfirm) return;
    setWorking(true);
    // Remove one at a time: an item retained for a selected co-owner must
    // be rechecked when that final owner is removed as well.
    const results: PromiseSettledResult<void>[] = [];
    for (const member of departing) {
      try {
        await removeOrgMember(orgId, member.user_id, owed > 0 ? selectedSuccessor : undefined);
        results.push({ status: "fulfilled", value: undefined });
      } catch (reason) {
        results.push({ status: "rejected", reason });
      }
    }
    const failure = results.find(
      (result): result is PromiseRejectedResult => result.status === "rejected",
    );
    onDone({
      removedUserIds: departing
        .filter((_, index) => results[index]?.status === "fulfilled")
        .map((member) => member.user_id),
      error: failure ? failure.reason : null,
    });
  }

  return (
    <Modal
      open
      onClose={() => {
        if (!working) onCancel();
      }}
      breadcrumbs={[areaName, t("Members"), leaving ? t("Leave") : t("Remove")]}
      size="sm"
      className="h-auto max-h-[calc(100vh-2rem)]"
      cancelAction={{
        label: t("Cancel"),
        disabled: working,
        onClick: onCancel,
      }}
      primaryAction={{
        label: working
          ? leaving
            ? t("Leaving...")
            : t("Removing...")
          : leaving
            ? t("Leave")
            : t("Remove"),
        variant: "danger",
        disabled: !canConfirm,
        onClick: () => void confirm(),
      }}
    >
      <div
        data-modal-scroll="vertical"
        className="min-h-0 min-w-0 space-y-5 overflow-y-auto pb-4"
      >
        <p className="text-sm text-gray-700 [overflow-wrap:anywhere]">{lead}</p>

        {loadFailed ? (
          <p role="alert" className="text-sm text-red-600">
            {t("Could not check what would be transferred or archived. Close this and try again.")}
          </p>
        ) : !ready ? (
          <div
            role="status"
            aria-label={t("Checking what would be transferred or archived")}
            className="space-y-5"
          >
            <div className="space-y-2">
              <SkeletonLine className="w-32" />
              <SkeletonLine className="w-3/4" />
              <SkeletonLine className="w-24" />
              <span className="block h-10 w-full animate-pulse rounded-xl bg-gray-100" />
            </div>
            <div className="space-y-2">
              <SkeletonLine className="w-24" />
              <SkeletonLine className="w-full" />
              <SkeletonLine className="w-1/2" />
            </div>
          </div>
        ) : (
          <>
            {owed > 0 ? (
              <section
                className="space-y-2"
                aria-labelledby="member-departure-transfer"
              >
                <h2
                  id="member-departure-transfer"
                  className="text-sm font-medium text-gray-700"
                >
                  {t("Transfer ownership")}
                </h2>
                <p className="text-sm text-gray-500">
                  {t.plural(
                    owed,
                    {
                      one: "{items} needs a new owner. Shared and public work will transfer together.",
                      other:
                        "{items} need a new owner. Shared and public work will transfer together.",
                    },
                    { items: owedSummary },
                  )}
                </p>
                {titles.length === 0 ? null : titles.length === 1 ? (
                  <p className="text-xs text-gray-500 [overflow-wrap:anywhere]">
                    {titles[0]}
                  </p>
                ) : (
                  <details className="group/items">
                    <summary
                      className={textButtonUIClassName({
                        className:
                          "list-none px-0 [&::-webkit-details-marker]:hidden",
                      })}
                    >
                      {t("View items")}
                      <ChevronDown className="h-3.5 w-3.5 transition-transform group-open/items:rotate-180" />
                    </summary>
                    <ul className="mt-2 space-y-1 text-xs text-gray-500">
                      {titles.map((title, index) => (
                        <li
                          key={`${index}-${title}`}
                          className="[overflow-wrap:anywhere]"
                        >
                          {title}
                        </li>
                      ))}
                    </ul>
                  </details>
                )}
                {candidates.length > 0 ? (
                  <ModalSelect
                    id="member-departure-successor"
                    aria-label={t("Hand over to")}
                    value={selectedSuccessor}
                    onChange={setSuccessor}
                    options={candidates}
                    placeholder={t("Choose a member")}
                    disabled={working}
                    wrapLabels
                  />
                ) : (
                  <p role="alert" className="text-sm text-red-600">
                    {t("There is no other member to hand this to.")}
                  </p>
                )}
              </section>
            ) : null}

            {archivedSummary ? (
              <section
                className="space-y-2"
                aria-labelledby="member-departure-private-activity"
              >
                <h2
                  id="member-departure-private-activity"
                  className="text-sm font-medium text-gray-700"
                >
                  {t("Private work retained for 30 days")}
                </h2>
                <p className="text-sm text-gray-500">
                  {t("{items} will be archived for 30 days.", {
                    items: archivedSummary,
                  })}
                </p>
                <p className="text-xs text-gray-500">
                  {t("Only organization owners can recover, reassign or delete this work. Anything not recovered within 30 days will be permanently deleted, including its contents.")}
                </p>
              </section>
            ) : null}
          </>
        )}
      </div>
    </Modal>
  );
}
