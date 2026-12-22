"use client";

import Link from "next/link";
import { pillButtonUIClassName } from "@mike/ui";
import { CrashScreen } from "@/app/components/shared/CrashScreen";
import { t } from "@/app/lib/i18n";

export default function Error({
    error,
    reset,
}: {
    error: Error & { digest?: string };
    reset?: () => void;
}) {
    return (
        <CrashScreen
            error={error}
            reset={reset}
            component="route-error-boundary"
            secondaryAction={(tone) => (
                <Link
                    href="/"
                    className={pillButtonUIClassName({ tone, size: "normal" })}
                >
                    {t("Home")}
                </Link>
            )}
        />
    );
}
