/**
 * Whether a jurisdiction names Chile: "Chile", "chile", "Santiago, Chile",
 * "República de Chile", "Chilean law", "derecho chileno". Case and accents
 * are ignored, and the word must stand alone ("Chiles" is not Chile).
 *
 * The backend recognises Chile the same way
 * (backend/src/lib/chileJurisdiction.ts).
 */
export function isChileanJurisdiction(
    value: string | null | undefined,
): boolean {
    if (typeof value !== "string" || value.length > 200) return false;
    const folded = value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
    return /(?<![\p{L}\p{N}])(?:chile|chilean|chilen[ao]s?)(?![\p{L}\p{N}])/u.test(
        folded,
    );
}
