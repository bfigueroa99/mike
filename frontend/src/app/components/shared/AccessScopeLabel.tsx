import type { ResourceAccessScope } from "./types";
import { t } from "@/app/lib/i18n";

interface AccessScopeLabelProps {
  scope?: ResourceAccessScope;
  organizationName?: string | null;
  directGrantCount?: number;
}

// The Access column says one of three things, and the first word answers the
// question people scan it for: is this open to everyone, or not?
//
//   Public            every member of its organization can open it
//   Private           its creator only (and, in an organization, its owners)
//   Private (Shared)  not public, but shared with at least one other person
const ACCESS_SCOPE_LABELS: Record<ResourceAccessScope, string> = {
  organization: t("Public"),
  private: t("Private"),
  shared: t("Private (Shared)"),
};

export function AccessScopeLabel({
  scope = "private",
  organizationName,
  directGrantCount,
}: AccessScopeLabelProps) {
  const hasDirectGrantCount =
    scope === "shared" &&
    typeof directGrantCount === "number" &&
    Number.isInteger(directGrantCount) &&
    directGrantCount >= 0;
  // The detail the label leaves out, for anyone who hovers: who "everyone"
  // is, or how many people a private item is shared with.
  const description =
    scope === "organization"
      ? organizationName
        ? t("Shared with everyone in {organization}", {
            organization: organizationName,
          })
        : t("Shared with everyone in the organisation")
      : hasDirectGrantCount
        ? t.plural(directGrantCount + 1, {
            one: "Shared with {count} user",
            other: "Shared with {count} users",
          })
        : scope === "shared"
          ? t("Shared with individuals")
          : t("Private");

  return (
    <span
      aria-label={description}
      className="inline-flex min-w-0 items-center text-xs text-gray-600"
      title={description}
    >
      <span className="truncate">{ACCESS_SCOPE_LABELS[scope]}</span>
    </span>
  );
}
