"use client";

import { useCallback, useEffect, useState } from "react";
import {
  listDeletedOrganizations,
  restoreOrganization,
  isMfaRequiredError,
  type DeletedOrganization,
} from "@/app/lib/mikeApi";
import { userFacingApiError } from "@/app/lib/userFacingError";
import { useWorkspace } from "@/app/contexts/WorkspaceContext";
import {
  MfaVerificationPopup,
  needsMfaVerification,
} from "@/app/components/popups/MfaVerificationPopup";
import { WarningPopup } from "@/app/components/popups/WarningPopup";
import { SettingsHeading } from "@/app/components/settings/SettingsHeading";
import {
  SettingsDescription,
  SettingsLabel,
} from "@/app/components/settings/SettingsText";
import { SettingsRow } from "@/app/components/settings/SettingsRow";
import { GlassCardUI, PillButtonUI } from "@mike/ui";
import { t } from "@/app/lib/i18n";

export function DeletedOrganizations({
  onRestored,
}: {
  onRestored: () => Promise<void>;
}) {
  const { refreshOrganizations } = useWorkspace();
  const [orgs, setOrgs] = useState<DeletedOrganization[] | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [mfaOrg, setMfaOrg] = useState<string | null>(null);
  const load = useCallback(async () => {
    try {
      setOrgs(await listDeletedOrganizations());
      setLoadError(false);
    } catch {
      setLoadError(true);
    }
  }, []);
  useEffect(() => {
    void load();
  }, [load]);

  async function restore(id: string) {
    if (busy) return;
    setBusy(id);
    try {
      if (await needsMfaVerification()) {
        setMfaOrg(id);
        return;
      }
      await restoreOrganization(id);
      setOrgs((current) => current?.filter((org) => org.id !== id) ?? []);
    } catch (err) {
      if (isMfaRequiredError(err)) setMfaOrg(id);
      else
        setError(
          userFacingApiError(err, t("Could not restore the organization.")),
        );
      return;
    } finally {
      setBusy(null);
    }
    // A refresh failure must not report a successful restore as a failed one.
    await Promise.allSettled([load(), onRestored(), refreshOrganizations()]);
  }

  // Shown only once there is something to restore, or the list could not be
  // read: while it loads, the page's skeleton does not include it, since most
  // people have no deleted organizations.
  if (!loadError && (orgs === null || orgs.length === 0)) return null;
  return (
    <section
      aria-labelledby="deleted-organizations-heading"
      className="space-y-3"
    >
      <SettingsHeading id="deleted-organizations-heading">
        {t("Recently deleted")}
      </SettingsHeading>
      <SettingsDescription>
        {t("Owners can restore an organization within 30 days of deletion.")}
      </SettingsDescription>
      {loadError ? (
        <PillButtonUI tone="white" size="sm" onClick={() => void load()}>
          {t("Retry deleted organizations")}
        </PillButtonUI>
      ) : orgs === null ? null : (
        <GlassCardUI>
          {orgs.map((org) => (
            <SettingsRow key={org.id}>
              <div className="min-w-0 space-y-1 [overflow-wrap:anywhere]">
                <SettingsLabel>{org.name}</SettingsLabel>
                <SettingsDescription>
                  {t("Recover before {date}.", {
                    date: new Date(org.purge_after).toLocaleString(t.locale),
                  })}
                </SettingsDescription>
              </div>
              <PillButtonUI
                tone="black"
                size="sm"
                disabled={busy !== null}
                loading={busy === org.id}
                aria-label={t("Restore {name}", { name: org.name })}
                onClick={() => void restore(org.id)}
              >
                {t("Restore")}
              </PillButtonUI>
            </SettingsRow>
          ))}
        </GlassCardUI>
      )}
      <MfaVerificationPopup
        open={mfaOrg !== null}
        onCancel={() => setMfaOrg(null)}
        onVerified={() => {
          const id = mfaOrg;
          setMfaOrg(null);
          if (id) void restore(id);
        }}
      />
      <WarningPopup
        open={error !== null}
        title={t("Restore failed")}
        message={error}
        onClose={() => setError(null)}
      />
    </section>
  );
}
