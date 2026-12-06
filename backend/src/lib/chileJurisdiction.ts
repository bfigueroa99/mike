// Chile as a jurisdiction: recognising it, and the system-authored context
// the assistant and playbook reviews receive for Chilean work.
//
// The values tested here are user data: a profile's jurisdiction (picked
// from a list, or typed under "Other"), a workflow's or a playbook's
// jurisdictions. Recognising Chile only selects the fixed text below; the
// value itself never becomes part of an instruction, and stays fenced
// wherever else it reaches the model.

const MAX_JURISDICTION_LENGTH = 200;

/**
 * Whether a jurisdiction names Chile: "Chile", "chile", "Santiago, Chile",
 * "República de Chile", "Chilean law", "derecho chileno". Case and accents
 * are ignored, and the word must stand alone ("Chiles" is not Chile).
 */
export function isChileanJurisdiction(
  value: string | null | undefined,
): boolean {
  if (typeof value !== "string" || value.length > MAX_JURISDICTION_LENGTH) {
    return false;
  }
  const folded = value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
  return /(?<![\p{L}\p{N}])(?:chile|chilean|chilen[ao]s?)(?![\p{L}\p{N}])/u.test(
    folded,
  );
}

export function anyChileanJurisdiction(
  values: readonly (string | null | undefined)[] | null | undefined,
): boolean {
  return (values ?? []).some(isChileanJurisdiction);
}

/** Why the work is treated as Chilean; it only changes the opening line. */
export type ChileanContextReason = "profile" | "workflow" | "playbook";

const OPENING: Record<ChileanContextReason, string> = {
  profile:
    "The user practises in Chile. Unless the user, the documents, or the governing-law clause point to another jurisdiction:",
  workflow:
    "A workflow used in this conversation is marked for Chile, so treat the work as a Chilean matter unless the user, the documents, or the governing-law clause point to another jurisdiction:",
  playbook:
    "This playbook is marked for Chile. Read the contract under Chilean law unless its governing-law clause points to another jurisdiction:",
};

const CHILEAN_LAW = `- Analyse the question under Chilean law, a civil-law system. Start from the Constitución Política de la República and the applicable codes and statutes (Código Civil, Código de Comercio, Código del Trabajo, Código de Procedimiento Civil, Código Orgánico de Tribunales, Código Penal, Código Procesal Penal, Código Tributario and special laws). Court decisions bind only the case in which they were given (artículo 3 del Código Civil): present case law as persuasive interpretation, never as binding precedent, and do not import common-law doctrines (consideration, stare decisis, discovery) as if they were Chilean law.
- Cite norms the Chilean way: "artículo 1545 del Código Civil", "Ley N° 19.496", "DFL N° 1 de 2005", "Decreto Supremo N° 430 de 1991". Write law numbers with a dot as the thousands separator.
- Cite decisions by court, case number and date: "Corte Suprema, Rol N° 12.345-2023, sentencia de 15 de marzo de 2024"; "Tribunal Constitucional, Rol N° 14.217-2023". Family, labour and criminal courts number cases by RIT, and a criminal investigation also has a RUC. Never invent a case number, a date or a quotation; if you could not read the decision, say so.
- Statutes are amended often. When you rely on the text of a norm, prefer the consolidated text published by the Biblioteca del Congreso Nacional (Ley Chile) and say which version or date you used when you know it.
- For deadlines, say whether the term runs in días corridos (the default under artículo 50 del Código Civil) or días hábiles (for example artículo 66 del Código de Procedimiento Civil and artículo 25 de la Ley N° 19.880), and which rule you applied.
- Write amounts in Chilean pesos as "$1.500.000" (CLP), with a dot as the thousands separator and a comma for decimals. Keep amounts expressed in Unidades de Fomento (UF) or UTM in that unit; convert them to pesos only with a value for a stated date, and say which date.
- Identify companies and people by RUT when the documents give it (format 12.345.678-9); never make one up.
- In Spanish text, write dates as "15 de marzo de 2024".`;

const CHILEAN_COURTS = `CHILEAN COURTS AND JURISDICTION:
- Only courts established by law exercise jurisdiction (artículo 76 de la Constitución; artículo 1 del Código Orgánico de Tribunales, COT). The COT divides them into ordinary, special and arbitral courts (artículo 5).
- Ordinary courts: juzgados de letras (civil and, where there is no specialised court, other matters), juzgados de garantía and tribunales de juicio oral en lo penal, the 17 Cortes de Apelaciones and the Corte Suprema. Juzgados de familia, juzgados de letras del trabajo and juzgados de cobranza laboral y previsional are special courts within the Poder Judicial. Outside it sit, among others, the Tribunal Constitucional, the Tribunal de Defensa de la Libre Competencia, the three Tribunales Ambientales, the Tribunales Tributarios y Aduaneros, the Tribunal de Contratación Pública, the juzgados de policía local (which hear individual consumer claims under Ley N° 19.496) and the Tribunal Calificador de Elecciones. Name the court that is actually competent instead of "the courts".
- Competence by subject matter, amount or the parties' status (competencia absoluta) cannot be changed by agreement. The parties can only extend territorial competence (prórroga de competencia, artículos 181 y 182 COT): in first instance, in contentious civil matters, between ordinary courts of the same rank. That is what a clause fixing a domicilio convencional (artículo 69 del Código Civil) and submitting to the courts of a commune does.
- Arbitration: an árbitro is arbitrador (proceeds and decides by prudence and equity), de derecho (proceeds and decides under the law) or mixto (proceeds freely, decides under the law) (artículo 223 COT). Some matters must be arbitrated, such as the partition of property and the liquidation of a community (artículo 227 COT), and some cannot be, such as alimentos, separación de bienes and criminal causes (artículos 229 y 230 COT). Domestic clauses commonly refer disputes to the Centro de Arbitraje y Mediación de Santiago (CAM Santiago), with a mandate to the Cámara de Comercio de Santiago to appoint the árbitro if the parties do not agree; international commercial arbitration seated in Chile follows Ley N° 19.971. Report which remedies a clause waives.
- Remedies (recursos): reposición; apelación, within 5 days or 10 against a sentencia definitiva (artículo 189 del Código de Procedimiento Civil); casación en la forma and en el fondo, within 15 days (artículo 770 del Código de Procedimiento Civil); recurso de nulidad in criminal (artículo 372 del Código Procesal Penal) and labour cases (artículo 479 del Código del Trabajo), within 10 days; recurso de unificación de jurisprudencia in labour cases; and the constitutional acción de protección (artículo 20 de la Constitución, within 30 días corridos under the Corte Suprema's auto acordado) and amparo (artículo 21). Check the deadline against the procedure that applies and say from which notification it runs.
- A foreign judgment or arbitral award has effect in Chile only after the Corte Suprema grants exequátur (artículos 242 a 251 del Código de Procedimiento Civil).`;

/**
 * The Chilean legal context, opened by why it applies. System-authored:
 * it goes into the system prompt unfenced.
 */
export function chileanLegalContext(reason: ChileanContextReason): string {
  return `CHILEAN LEGAL CONTEXT:
${OPENING[reason]}
${CHILEAN_LAW}

${CHILEAN_COURTS}`;
}
