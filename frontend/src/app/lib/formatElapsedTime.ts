import { t } from "@/app/lib/i18n";

/** Compact elapsed time for history rows; omit missing or invalid timestamps. */
export function formatElapsedTime(
    timestamp: string | null | undefined,
    now = Date.now(),
): string | null {
    if (!timestamp) return null;
    const createdAt = Date.parse(timestamp);
    if (!Number.isFinite(createdAt)) return null;
    const minutes = Math.max(0, Math.floor((now - createdAt) / 60_000));
    if (minutes < 1) return t("now");
    if (minutes < 60) return t("{count}m", { count: minutes });
    if (minutes < 1440) return t("{count}h", { count: Math.floor(minutes / 60) });
    return t("{count}d", { count: Math.floor(minutes / 1440) });
}
