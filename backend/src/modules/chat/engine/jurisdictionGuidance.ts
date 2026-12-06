// System-authored guidance for the jurisdiction a user practises in.
//
// The profile's jurisdiction is a value the user picked from a fixed list
// (frontend/src/app/onboarding/options.ts). It reaches the model twice: as a
// fenced profile fact (contextBuilders.ts), which is data only, and, for a
// jurisdiction listed here, as this guidance, which is written by us and so
// goes in unfenced. Only an exact match against our own table adds text: a
// custom "Other" value adds nothing, so a user-typed string never becomes an
// instruction.

const CHILE_GUIDANCE = `CHILEAN LEGAL CONTEXT:
The user practises in Chile. Unless the user, the documents, or the governing-law clause point to another jurisdiction:
- Analyse the question under Chilean law, a civil-law system. Start from the Constitución Política de la República and the applicable codes and statutes (Código Civil, Código de Comercio, Código del Trabajo, Código de Procedimiento Civil, Código Penal, Código Procesal Penal, Código Tributario and special laws). Court decisions bind only the case in which they were given (artículo 3 del Código Civil): present case law as persuasive interpretation, never as binding precedent, and do not import common-law doctrines (consideration, stare decisis, discovery) as if they were Chilean law.
- Cite norms the Chilean way: "artículo 1545 del Código Civil", "Ley N° 19.496", "DFL N° 1 de 2005", "Decreto Supremo N° 430 de 1991". Write law numbers with a dot as the thousands separator.
- Cite decisions by court, rol and date: "Corte Suprema, Rol N° 12.345-2023, sentencia de 15 de marzo de 2024"; "Tribunal Constitucional, Rol N° 14.217-2023". Never invent a rol, a date or a quotation; if you could not read the decision, say so.
- Statutes are amended often. When you rely on the text of a norm, prefer the consolidated text published by the Biblioteca del Congreso Nacional (Ley Chile) and say which version or date you used when you know it.
- For deadlines, say whether the term runs in días corridos (the default under artículo 50 del Código Civil) or días hábiles (for example artículo 66 del Código de Procedimiento Civil and artículo 25 de la Ley N° 19.880), and which rule you applied.
- Write amounts in Chilean pesos as "$1.500.000" (CLP), with a dot as the thousands separator and a comma for decimals. Keep amounts expressed in Unidades de Fomento (UF) or UTM in that unit; convert them to pesos only with a value for a stated date, and say which date.
- Identify companies and people by RUT when the documents give it (format 12.345.678-9); never make one up.
- In Spanish text, write dates as "15 de marzo de 2024".`;

const JURISDICTION_GUIDANCE: Readonly<Record<string, string>> = {
  Chile: CHILE_GUIDANCE,
};

/**
 * The guidance for a jurisdiction from the fixed list, or "" for one we have
 * none for (including null and any custom value).
 */
export function buildJurisdictionGuidancePrompt(
  jurisdiction: string | null | undefined,
): string {
  if (!jurisdiction) return "";
  return Object.prototype.hasOwnProperty.call(JURISDICTION_GUIDANCE, jurisdiction)
    ? JURISDICTION_GUIDANCE[jurisdiction]
    : "";
}
