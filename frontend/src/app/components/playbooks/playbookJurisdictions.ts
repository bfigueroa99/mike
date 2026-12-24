import {
  CANADA_PROVINCE_OPTIONS,
  COUNTRY_OPTIONS,
  US_STATE_OPTIONS,
} from "@/app/onboarding/options";
import { t } from "@/app/lib/i18n";
import { countryLabel, sortByLabel } from "@/app/lib/i18n/names";

export type PlaybookListOption = {
  value: string;
  label: string;
  /** The English name, which a playbook may also have it saved under. */
  english?: string;
  /** Shown indented under the option before it, such as a state. */
  nested?: boolean;
};

// The legal systems of the United Kingdom, which a contract chooses between.
const UK_JURISDICTION_OPTIONS = [
  "England and Wales",
  "Scotland",
  "Northern Ireland",
] as const;

const SUBDIVISIONS: Record<string, { names: readonly string[]; tag: string }> = {
  "United Kingdom": { names: UK_JURISDICTION_OPTIONS, tag: "UK" },
  "United States": { names: US_STATE_OPTIONS, tag: "US" },
  Canada: { names: CANADA_PROVINCE_OPTIONS, tag: "Canada" },
};

const countries = new Set<string>(COUNTRY_OPTIONS);

const UK_LABELS: Record<string, string> = {
  "England and Wales": t("England and Wales"),
  Scotland: t("Scotland"),
  "Northern Ireland": t("Northern Ireland"),
};

/** How a saved jurisdiction reads on screen; one the person typed, as typed. */
export function jurisdictionLabel(value: string): string {
  return UK_LABELS[value] ?? countryLabel(value);
}

/**
 * Countries, each followed by its states, provinces, or legal systems. The
 * field is free text, so choosing an option writes the name as it reads on
 * screen. A subdivision sharing a country's name (Georgia) is stored with its
 * country.
 */
export const PLAYBOOK_JURISDICTION_OPTIONS: PlaybookListOption[] = sortByLabel(
  COUNTRY_OPTIONS.map((country) => ({ country, label: countryLabel(country) })),
).flatMap(({ country, label }) => [
  { value: label, label, english: country },
  ...(SUBDIVISIONS[country]?.names ?? []).map((name) => ({
    value: countries.has(name)
      ? `${name} (${SUBDIVISIONS[country].tag})`
      : jurisdictionLabel(name),
    label: jurisdictionLabel(name),
    english: countries.has(name) ? undefined : name,
    nested: true,
  })),
]);
