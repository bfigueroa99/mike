import { uiLanguage } from "./uiLanguage";

// The commonest words, and the endings and letters only one of the two has: a
// slide or a table of fees may hold no article at all.
const SPANISH =
  /(?<!\p{L})(?:el|la|los|las|del|de|que|por|para|con|una|se|su|según|entre|y|\p{L}+(?:ción|ciones|dad|miento)|\p{L}*[áéíóúñ]\p{L}*)(?!\p{L})/giu;
const ENGLISH =
  /(?<!\p{L})(?:the|of|and|to|shall|this|by|for|with|any|is|be|or|which|between|up|down|not|fees?|amount|date|name|signature|\p{L}+(?:ing|tion|tions|ment|ments|ved|ght|ly))(?!\p{L})/giu;

/**
 * The language tag of a document the assistant writes, so that Word and
 * PowerPoint check its spelling in it. Told by its commonest words; a text too
 * short to tell, or in a third language, takes the deployment's.
 */
export function textLanguage(text: string): "es-CL" | "en-US" {
  const sample = text.slice(0, 20_000);
  const spanish = sample.match(SPANISH)?.length ?? 0;
  const english = sample.match(ENGLISH)?.length ?? 0;
  if (spanish > english * 2) return "es-CL";
  if (english > spanish * 2) return "en-US";
  return uiLanguage() === "en" ? "en-US" : "es-CL";
}
