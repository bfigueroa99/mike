"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { OnboardingInvitations } from "@/app/components/auth/OnboardingInvitations";
import { OnboardingShell } from "@/app/components/auth/OnboardingShell";
import { FullScreenLoader } from "@/app/components/shared/FullScreenLoader";
import { useAuth } from "@/app/contexts/AuthContext";
import { useUserProfile } from "@/app/contexts/UserProfileContext";
import { PillButtonUI } from "@mike/ui";
import { onboardingStepLabel, rememberInvitationsStep } from "@/app/onboarding/invitationsStep";
import { t } from "@/app/lib/i18n";

export default function OnboardingInvitationsPage() {
    const router = useRouter();
    const { user, authLoading } = useAuth();
    const { profile, loading } = useUserProfile();

    useEffect(() => {
        if (!authLoading && !user) router.replace("/login");
    }, [authLoading, router, user]);

    if (authLoading || loading || !user || !profile) {
        return <FullScreenLoader />;
    }

    return <InvitationStep key={user.id} userId={user.id} />;
}

function InvitationStep({ userId }: { userId: string }) {
    const router = useRouter();
    const [invitationsBusy, setInvitationsBusy] = useState(true);

    // Reaching this step makes it one of the run: the model step counts it
    // and leads back here, even once every invitation has been answered.
    useEffect(() => {
        rememberInvitationsStep(userId);
    }, [userId]);

    return (
        <OnboardingShell
            step={onboardingStepLabel(3, 4)}
            title={t("Organization invitations")}
        >
            <OnboardingInvitations
                userId={userId}
                disabled={false}
                onBusyChange={setInvitationsBusy}
            />
            <div className="flex flex-wrap items-center justify-between gap-3 pt-6">
                <PillButtonUI
                    type="button"
                    tone="white"
                    size="normal"
                    disabled={invitationsBusy}
                    onClick={() => router.push("/onboarding/practice")}
                >
                    {t("Back")}
                </PillButtonUI>
                <PillButtonUI
                    type="button"
                    tone="black"
                    size="normal"
                    disabled={invitationsBusy}
                    onClick={() => router.push("/onboarding/models")}
                >
                    {t("Continue")}
                </PillButtonUI>
            </div>
        </OnboardingShell>
    );
}
