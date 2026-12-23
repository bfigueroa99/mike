import type { ColumnFormat } from "../shared/types";
import { isChileanJurisdiction } from "@/app/lib/jurisdictions";
import { t } from "@/app/lib/i18n";

export interface ColumnPreset {
    name: string;
    matches: RegExp;
    prompt: string;
    format: ColumnFormat;
    tags?: string[];
}

/**
 * The general presets. `matches` knows each one's Spanish name too, so a title
 * picked from the menu and then edited keeps its own prompt and format. The
 * names stay clear of the Chilean presets, which the menu lists beside them.
 */
export const PROMPT_PRESETS: ColumnPreset[] = [
    {
        name: t("Parties"),
        matches: /\bpart(y|ies)\b|\bpartes del contrato\b/i,
        format: "bulleted_list",
        prompt: 'List all parties to this agreement. For each party, state their full legal name, entity type, and defined role, e.g.:\n• ABC Corp, a Delaware corporation ("Company")\n• John Smith ("Shareholder")\nOne party per bullet. No additional commentary.',
    },
    {
        name: t("Governing Law"),
        matches: /\bgoverning law\b|\bjurisdiction\b|\bley que rige\b/i,
        format: "text",
        prompt: 'State only the governing law of this agreement using the short-form jurisdiction name, e.g. "New York Law", "English Law", "Indian Law", "PRC Law". No other text.',
    },
    {
        name: t("Effective Date"),
        matches: /\beffective date\b|\bfecha de entrada en vigencia\b/i,
        format: "date",
        prompt: 'State only the effective date of this agreement in DD Mon YYYY format, e.g. "2 Jan 2026". If not explicitly stated, write "Not specified".',
    },
    {
        name: t("Term"),
        matches: /\bterm\b|\bduration\b|\bduraci[oó]n\b/i,
        format: "text",
        prompt: 'State only the duration or term of this agreement in a concise form, e.g. "3 years", "24 months", "perpetual". No other text.',
    },
    {
        name: t("Termination"),
        matches: /\bterminat(e|ion|ing)\b|\bcausales de t[eé]rmino\b(?! anticipado)/i,
        format: "text",
        prompt: "Extract the termination provisions. State who may terminate, the trigger events, required notice period, any cure period, and the key consequences of termination. Be concise.",
    },
    {
        name: t("Change of Control"),
        matches: /\bchange of control\b|\bcambio de control\b/i,
        format: "text",
        prompt: "Identify any change of control provisions. Summarize the trigger events, consequences, consent requirements, and any related termination or acceleration rights. Be concise.",
    },
    {
        name: t("Confidentiality"),
        matches: /\bconfidential(ity)?\b|\bnon-?disclosure\b|\bconfidencialidad\b/i,
        format: "text",
        prompt: "Summarize the confidentiality obligations: scope of confidential information, permitted disclosures, use restrictions, duration, and key carve-outs or exceptions.",
    },
    {
        name: t("Assignment"),
        matches: /\bassign(ment|ability)?\b|\bcesi[oó]n\b/i,
        format: "yes_no",
        prompt: "Is assignment of this agreement permitted without the other party's consent?",
    },
    {
        name: t("Payment & Fees"),
        matches: /\bpayment\b|\bfees?\b|\bpagos y honorarios\b/i,
        format: "text",
        prompt: 'State the key payment obligations concisely: amount, timing, and currency, e.g. "USD 10,000 payable within 30 days of invoice". Note any late payment consequences.',
    },
    {
        name: t("Amendment"),
        matches: /\bamendment\b|\bvariation\b|\bmodificaci[oó]n(es)?\b/i,
        format: "text",
        prompt: "Summarize the amendment provisions: how amendments may be made, who must consent, and any formality requirements such as writing or signature.",
    },
    {
        name: t("Indemnity"),
        matches: /\bindemni(ty|ties|fication)\b|\bindemnidad(es)?\b/i,
        format: "text",
        prompt: "Summarize the indemnity provisions: who indemnifies whom, the scope of indemnified losses, any liability caps or exclusions, and key claims procedures.",
    },
    {
        name: t("Warranties"),
        matches: /\bwarrant(y|ies|ing)\b|\brepresentations?\b|\bdeclaraciones y garant[ií]as\b/i,
        format: "text",
        prompt: "Identify and describe key representations and warranties provided by any party, including the scope of such assurances and any specific time periods or conditions applicable to them. In particular highlight any non-standard warranties.",
    },
    {
        name: t("Force Majeure"),
        matches: /\bforce majeure\b|\bfuerza mayor\b/i,
        format: "yes_no",
        prompt: "Does this agreement contain a force majeure clause?",
    },
];

/**
 * Presets for agreements governed by Chilean law, written in Spanish because
 * the documents and the people reviewing them are. The menus list them for a
 * user whose jurisdiction is Chile; a column titled in Spanish picks one up by
 * name for anyone.
 */
export const CHILE_PROMPT_PRESETS: ColumnPreset[] = [
    {
        name: "Partes y RUT",
        matches: /\bpartes\b|\brut\b/i,
        format: "bulleted_list",
        prompt: 'Lista las partes del contrato. Para cada una indica su nombre completo o razón social, su RUT y la calidad en que comparece, por ejemplo:\n• Inversiones Andes SpA, RUT 76.123.456-7 ("la Arrendadora")\n• Juan Pérez Soto, RUT 12.345.678-9 ("el Arrendatario")\nUna parte por viñeta. Si el contrato no indica el RUT, escribe "RUT no indicado". Sin comentarios adicionales.',
    },
    {
        name: "Personería",
        matches: /\bpersoner[ií]a\b|\brepresentantes? legal(es)?\b/i,
        format: "bulleted_list",
        prompt: "Para cada persona jurídica, indica quién la representa y dónde consta su personería: escritura pública (fecha, notaría y número de repertorio) u otro instrumento. Una parte por viñeta. Si no se indica, escribe \"No indicada\".",
    },
    {
        name: "Ley aplicable y solución de controversias",
        matches: /\bley aplicable\b|\bjurisdicci[oó]n\b|\bcontroversias\b/i,
        format: "text",
        prompt: 'Indica la ley aplicable y cómo se resuelven las controversias: tribunales ordinarios (con la comuna o ciudad) o arbitraje (institución, como el CAM Santiago, y si el árbitro es arbitrador, mixto o de derecho). Por ejemplo: "Ley chilena; arbitraje CAM Santiago, árbitro mixto". Sin otro texto.',
    },
    {
        name: "Domicilio y tribunal competente",
        matches: /\bdomicilios?\b|\btribunal(es)?\b|\bcompetencia\b/i,
        format: "text",
        prompt: 'Indica el domicilio que fijan las partes para los efectos del contrato (comuna y ciudad) y los tribunales a cuya competencia se someten, con su comuna. Si las controversias van a arbitraje, escribe "Arbitraje" en vez del tribunal. Por ejemplo: "Santiago; tribunales ordinarios de justicia de la comuna de Santiago". Sin otro texto.',
    },
    {
        name: "Cláusula arbitral",
        matches: /(?<!\p{L})(?:arbitra(?:je|l|les)|[aá]rbitros?)(?!\p{L})/iu,
        format: "text",
        prompt: 'Si el contrato tiene cláusula arbitral, indica: la institución (por ejemplo, el CAM Santiago) o si el arbitraje es ad hoc; cómo se designa al árbitro (por ejemplo, por mandato a la Cámara de Comercio de Santiago); si el árbitro es arbitrador, de derecho o mixto; la sede; los recursos que las partes renuncian; y si es un arbitraje comercial internacional (Ley N° 19.971). Si no hay cláusula arbitral, escribe "Sin cláusula arbitral".',
    },
    {
        name: "Precio y reajustes (CLP/UF)",
        matches: /\bprecio\b|\bmontos?\b|\breajust(e|es|abilidad)\b|\bUF\b|\brenta\b/i,
        format: "text",
        prompt: 'Indica el precio o los montos con su moneda o unidad tal como aparecen (pesos chilenos, UF, UTM, dólares), la forma y la oportunidad de pago, los reajustes y los intereses por mora. Por ejemplo: "UF 35 mensuales, pagaderas dentro de los 5 primeros días de cada mes, en pesos según el valor de la UF del día de pago". No conviertas UF a pesos.',
    },
    {
        name: "Plazo y renovación",
        matches: /\bvigencia\b|\bplazo\b|\brenovaci[oó]n\b|\bpr[oó]rroga\b/i,
        format: "text",
        prompt: 'Indica la vigencia del contrato y si se renueva o prorroga en forma automática, con el aviso que se exige para impedirlo. Por ejemplo: "2 años, renovación automática por períodos de 1 año salvo aviso con 60 días de anticipación". Sin otro texto.',
    },
    {
        name: "Término anticipado",
        matches: /\bt[eé]rmino anticipado\b|\bterminaci[oó]n\b|\bresoluci[oó]n\b|\bdesahucio\b/i,
        format: "text",
        prompt: "Resume las causales de término anticipado, resolución o desahucio: quién puede ponerle término, por qué causas, con qué aviso y qué consecuencias tiene. Sé conciso.",
    },
    {
        name: "Multas y cláusula penal",
        matches: /\bmultas?\b|\bcl[aá]usula penal\b|\bpenas?\b/i,
        format: "text",
        prompt: "Identifica las multas y la cláusula penal: el incumplimiento que las hace exigibles, su monto o forma de cálculo, si son compatibles con la indemnización de perjuicios y cualquier tope.",
    },
];

/** The presets a menu offers, given the user's jurisdiction of practice. */
export function columnPresetsFor(
    jurisdiction: string | null | undefined,
): ColumnPreset[] {
    return isChileanJurisdiction(jurisdiction)
        ? [...CHILE_PROMPT_PRESETS, ...PROMPT_PRESETS]
        : PROMPT_PRESETS;
}

export function getPresetConfig(
    title: string,
): Pick<ColumnPreset, "prompt" | "format" | "tags"> | null {
    const trimmed = title.trim();
    if (!trimmed) return null;
    const preset = [...PROMPT_PRESETS, ...CHILE_PROMPT_PRESETS].find(
        ({ matches }) => matches.test(trimmed),
    );
    if (!preset) return null;
    return { prompt: preset.prompt, format: preset.format, tags: preset.tags };
}
