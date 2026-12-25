// The numbering a model types by hand ("2.1 Precio", "(a) El arrendador…") in
// a document Word will number by itself. It is taken out only when it is
// surely a numbering: a figure or an abbreviation that opens a clause ("30
// días corridos", "Sr. Pérez") is part of what the contract says. In doubt it
// stays: a number typed twice is seen, a lost one is not.

/** Before one of these a number is an amount ("2.5 UF por mes"), unless the unit has its own: "2.1 UF 500 se pagan". */
const UNIT =
  /^(?:U\.?F|U\.?T\.?[MA]|IPC|USD?|US\$|EUR|CLP|GBP|MM|M|KM|HA|unidad(?:es)?|mil(?:es)?|mill[oó]n(?:es)?|millions?|thousand|billions?|d[ií]as?|meses|mes|años?|horas?|hrs?|business|days?|months?|years?|hours?|weeks?|semanas?|metros?|hect[aá]reas?|pesos|puntos?|veces|kil[oó]metros?|times|points?|toneladas?|tons?|kilos?|litros?|d[oó]lares|dollars?|euros?|por ciento|percent)(?![\p{L}\d])(?!\.?\s*\$?\s*\d)/iu;
/** No amount goes before one of these; before a single number, only before an article ("1 al 5 de cada mes"). */
const ARTICLE = /^(?:the|el|la|los|las)\s/i;
const OPENING = /^(?:the|an|each|any|all|if|in|either|neither|no|el|la|los|las|un|una|cada|si|se|en|al|todo|toda)\s/i;

const ORDINAL_UNITS = ["primer", "segund", "tercer", "cuart", "quint", "sext", "septim", "octav", "noven"];
const ORDINAL_TENS: Record<string, number> = { decim: 10, vigesim: 20, trigesim: 30 };
const ORDINAL = new RegExp(`^(?:(${Object.keys(ORDINAL_TENS).join("|")})[oa]?\\s?)?(?:(${ORDINAL_UNITS.join("|")})[oa])?$`);
/** "primero" → 1, "décima segunda" → 12, "vigesimoprimera" → 21; null for any other word. */
function ordinalValue(written: string): number | null {
  const words = written.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
  if (/^undecim[oa]$/.test(words)) return 11;
  if (/^duodecim[oa]$/.test(words)) return 12;
  const match = words.match(ORDINAL);
  if (!match || (!match[1] && !match[2])) return null;
  return (match[1] ? ORDINAL_TENS[match[1]] : 0) + (match[2] ? ORDINAL_UNITS.indexOf(match[2]) + 1 : 0);
}

function readOrdinal(heading: string): { value: number; text: string } | null {
  const match = heading
    .trim()
    .match(/^(?:\d{1,2}[.)]-?\s+)?(?:cl[aá]usula\s+)?(\p{L}+(?:[\s-]\p{L}+)?)\s*(?:[.:)][-–—]?\s*|\s[-–—]\s+)(\S.*)$/isu);
  const value = match && ordinalValue(match[1].replace("-", " "));
  return match && value ? { value, text: match[2] } : null;
}

/**
 * Reads the main headings of a contract that names its clauses, "PRIMERO:
 * Objeto", "CLÁUSULA SEGUNDA.- Precio". Each one comes back without the
 * ordinal, which Word's number replaces; null means that it is not the next
 * clause (a preamble, an annex that starts again) and stays without a number,
 * so that Word's count and the ordinals agree. Null when it names none.
 */
export function manualOrdinals(headings: string[]): ((heading: string) => string | null) | null {
  const values = headings.map((heading) => readOrdinal(heading)?.value);
  if (!values.includes(1) || !values.includes(2)) return null;
  let last = 0;
  return (heading) => {
    const ordinal = readOrdinal(heading);
    if (ordinal?.value !== last + 1) return null;
    last += 1;
    return ordinal.text;
  };
}

type Numbered = { text: string; levelFromPrefix: number | null };

/**
 * Reads the numbers of a document in order. "2. Precio" and "2) Precio" are
 * numbers by their mark. "2.1 Precio" and, in a heading, "2 Precio" are only
 * when they start a run or go on with it.
 */
export function manualNumbers(): (value: string, isHeading?: boolean) => Numbered {
  // The last number of each depth: "3.2" goes on with "3.1" past a list "1)", "2)" between them.
  const last = new Map<number, number[]>();
  const goesOn = (number: number[]) => {
    const step = number.at(-1)!;
    const before = last.get(number.length);
    return (
      step === 1 ||
      (before !== undefined && step === before.at(-1)! + 1 && number.slice(0, -1).every((part, index) => part === before[index]))
    );
  };
  return (value, isHeading = false) => {
    const whole = { text: value.trim(), levelFromPrefix: null };
    const match = whole.text.match(/^(\d{1,2}(?:\.\d{1,2})*)([.)]-?)?\s+(\S.*)$/s);
    if (!match) return whole;
    const number = match[1].split(".").map(Number);
    // "1.0 Purpose" is how some contracts write 1.
    if (isHeading && number.length > 1 && number.at(-1) === 0) number.pop();
    const text = match[3].trim();
    if (!match[2]) {
      if (!goesOn(number)) return whole;
      const deep = number.length > 1;
      // "2.1 (dos coma uno) UF" gives its amount in words: a parenthesis opens a clause only as "(a)".
      const opens =
        ARTICLE.test(text) ||
        (deep && OPENING.test(text)) ||
        ((deep || isHeading) && /^(?:["“«[$]*[\p{Lu}$]|\([a-z]\)\s)/u.test(text));
      if (!opens || UNIT.test(text)) {
        // It stays as written, and what follows may still go on from it.
        if (number.length > 1) last.set(number.length, number);
        return whole;
      }
    }
    last.set(number.length, number);
    return { text, levelFromPrefix: number.length - 1 };
  };
}

const ROMAN = /^x{0,3}(?:ix|iv|v?i{0,3})$/;
function romanValue(marker: string): number {
  if (!ROMAN.test(marker)) return 0;
  const digits = [...marker].map((digit) => ({ i: 1, v: 5, x: 10 })[digit]!);
  return digits.reduce((sum, digit, index) => sum + (digit < (digits[index + 1] ?? 0) ? -digit : digit), 0);
}
/** a → 1, z → 26, aa → 27. */
function letterValue(marker: string): number {
  return /^([a-z])\1?$/.test(marker) ? marker.charCodeAt(0) - 96 + (marker.length - 1) * 26 : 0;
}
function readMarker(value: string) {
  const match = value.trim().match(/^(?:\(([a-z]+)\)|([a-z]+)([.)]))\s+(\S.*)$/is);
  if (!match) return null;
  const written = match[1] ?? match[2];
  const marker = written.toLowerCase();
  const roman = romanValue(marker);
  const letter = letterValue(marker);
  if (!roman && !letter) return null;
  return { roman, letter, period: match[3] === ".", capital: written !== marker, text: match[4].trim() };
}

/**
 * Reads the markers of a section's lines. With a period, a letter may be an
 * abbreviation or an initial ("p. ej.", "D. Pedro Soto", "I. Municipalidad"),
 * so it counts only in a run: after the one before it or, for the first of a
 * list of capitals, when the second one follows.
 */
export function manualListMarkers(lines: string[]): (line: string) => { text: string; levelOffset: number | null } {
  const capitals = lines.map(readMarker).filter((marker) => marker?.period && marker.capital);
  const runs = { capital: { roman: 0, letter: 0 }, small: { roman: 0, letter: 0 } };
  return (line) => {
    const whole = { text: line.trim(), levelOffset: null };
    const marker = readMarker(line);
    // "a. m." is an hour's.
    if (!marker || (marker.period && /^m\./i.test(marker.text))) return whole;
    const last = marker.capital ? runs.capital : runs.small;
    const inRun = (kind: "roman" | "letter") => {
      const value = marker[kind];
      if (!value) return false;
      if (value > 1) return value === last[kind] + 1;
      return !marker.capital || capitals.some((other) => other![kind] === 2);
    };
    const doubled = marker.capital && !marker.roman && marker.letter > 26;
    if ((marker.period || doubled) && !inRun("roman") && !inRun("letter")) return whole;
    const isRoman = marker.roman > 0 && (inRun("roman") || !marker.letter);
    if (isRoman) last.roman = marker.roman;
    if (marker.letter && (!isRoman || marker.letter === last.letter + 1)) last.letter = marker.letter;
    return { text: marker.text, levelOffset: isRoman ? 3 : 2 };
  };
}
