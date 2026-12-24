export function normalizeSearchTerm(value: unknown): string | null {
    if (typeof value !== "string") return null;
    const normalized = value.trim();
    return normalized.length > 0 ? normalized : null;
}

const MAX_SEARCH_VALUES = 50;

/** A query parameter that may be repeated: its distinct values, trimmed. */
export function normalizeSearchValues(value: unknown): string[] {
    const values = (Array.isArray(value) ? value : [value])
        .map(normalizeSearchTerm)
        .filter((item): item is string => item !== null);
    return [...new Set(values)].slice(0, MAX_SEARCH_VALUES);
}
