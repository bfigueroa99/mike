import { t } from "@/app/lib/i18n";

/**
 * Warning for a PDF whose pages carry no text layer (scanned without OCR). The
 * assistant reads PDFs through their text layer only, so those pages are
 * invisible to it even though the viewer shows them. Null when there is
 * nothing to warn about, including versions that were never measured.
 */
export function textLayerWarning(
    pageCount: number | null | undefined,
    textlessPageCount: number | null | undefined,
): string | null {
    if (!textlessPageCount || textlessPageCount < 1) return null;
    if (pageCount != null && textlessPageCount >= pageCount) {
        return t(
            "No text layer: this PDF looks scanned, so the assistant cannot read it. Run OCR on it and upload it again.",
        );
    }
    if (pageCount != null) {
        return t.plural(
            textlessPageCount,
            {
                one: "{count} of {total} pages has no text layer (likely scanned), so the assistant cannot read it.",
                other: "{count} of {total} pages have no text layer (likely scanned), so the assistant cannot read them.",
            },
            { total: pageCount },
        );
    }
    return t.plural(textlessPageCount, {
        one: "{count} page has no text layer (likely scanned), so the assistant cannot read it.",
        other: "{count} pages have no text layer (likely scanned), so the assistant cannot read them.",
    });
}

/**
 * The same warning as a notice: a short title and the sentence under it, for
 * a panel that shows it as a card rather than as a tooltip.
 */
export function textLayerNotice(
    pageCount: number | null | undefined,
    textlessPageCount: number | null | undefined,
): { title: string; message: string } | null {
    if (!textlessPageCount || textlessPageCount < 1) return null;
    if (pageCount != null && textlessPageCount >= pageCount) {
        return {
            title: t("No text layer"),
            message: t(
                "This PDF looks scanned, so the assistant cannot read it. Run OCR on it and upload it again.",
            ),
        };
    }
    return {
        title:
            textlessPageCount === 1
                ? t("A page has no text layer")
                : t("Some pages have no text layer"),
        message:
            pageCount != null
                ? t.plural(
                      textlessPageCount,
                      {
                          one: "{count} of {total} pages looks scanned, so the assistant cannot read it.",
                          other: "{count} of {total} pages look scanned, so the assistant cannot read them.",
                      },
                      { total: pageCount },
                  )
                : t.plural(textlessPageCount, {
                      one: "{count} page looks scanned, so the assistant cannot read it.",
                      other: "{count} pages look scanned, so the assistant cannot read them.",
                  }),
    };
}
