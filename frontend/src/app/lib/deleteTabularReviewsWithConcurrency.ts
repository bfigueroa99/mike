import { notifyPartialFailure } from "@/app/lib/userFacingError";
import {
    BULK_REQUEST_CONCURRENCY,
    settleBulkRequests,
} from "@/app/lib/bulkRequests";
import { t } from "@/app/lib/i18n";

export interface BulkDeleteResult {
    deletedIds: string[];
    failedIds: string[];
}

export async function deleteTabularReviewsWithConcurrency(
    reviewIds: string[],
    deleteReview: (reviewId: string) => Promise<void>,
    concurrency = BULK_REQUEST_CONCURRENCY,
): Promise<BulkDeleteResult> {
    const { succeeded, failed } = await settleBulkRequests(
        [...new Set(reviewIds)],
        deleteReview,
        { concurrency },
    );
    return { deletedIds: succeeded, failedIds: failed };
}

/**
 * Report a bulk review delete that skipped or failed some rows: one notice
 * for the batch, shared by the workspace and project review lists. Retry
 * (only when a request failed) re-runs the delete on the rows that are still
 * selected, which are exactly the ones that failed.
 */
export function notifyBulkReviewDeleteOutcome({
    blocked,
    failedCount,
    retry,
}: {
    blocked: number;
    failedCount: number;
    retry: () => void;
}): void {
    const notices = [
        blocked > 0
            ? t.plural(blocked, {
                  one: "{count} selected review was skipped because only a review owner can delete it.",
                  other: "{count} selected reviews were skipped because only a review owner can delete them.",
              })
            : null,
        failedCount > 0
            ? t.plural(failedCount, {
                  one: "{count} review was not deleted because the request failed. It remains selected so you can try again.",
                  other: "{count} reviews were not deleted because the request failed. They remain selected so you can try again.",
              })
            : null,
    ].filter((notice): notice is string => notice !== null);
    if (notices.length === 0) return;
    notifyPartialFailure(notices.join(" "), {
        action: t("delete those reviews"),
        onRetry: failedCount > 0 ? retry : undefined,
    });
}
