import { countryLabel, languageLabel, practiceLabel, sortByLabel, t } from "@mike/client";

export const DEFAULT_WORKFLOW_LANGUAGE = "English";
export const DEFAULT_WORKFLOW_PRACTICE = "General Transactions";
export const DEFAULT_WORKFLOW_JURISDICTION = "General";

export const WORKFLOW_LANGUAGE_OPTIONS = [
  "English",
  "Chinese",
  "Spanish",
  "French",
  "German",
  "Japanese",
  "Korean",
  "Portuguese",
  "Italian",
  "Dutch",
  "Arabic",
  "Hebrew",
  "Persian",
  "Urdu",
  "Hindi",
  "Bengali",
  "Tamil",
  "Telugu",
  "Indonesian",
  "Malay",
  "Filipino",
  "Vietnamese",
  "Thai",
  "Burmese",
  "Khmer",
  "Lao",
  "Russian",
  "Ukrainian",
  "Turkish",
  "Polish",
  "Czech",
  "Romanian",
  "Greek",
  "Danish",
  "Finnish",
  "Norwegian",
  "Swedish",
  "Afrikaans",
  "Swahili",
  "Other",
] as const;

export const WORKFLOW_PRACTICE_OPTIONS = [
  "General Transactions",
  "Corporate",
  "Finance",
  "Litigation",
  "Real Estate",
  "Tax",
  "Employment",
  "IP",
  "Competition",
  "Tech Transactions",
  "Project Finance",
  "EC/VC",
  "Private Equity",
  "Private Credit",
  "ECM",
  "DCM",
  "Lev Fin",
  "Arbitration",
  "Other",
] as const;

export const WORKFLOW_JURISDICTION_OPTIONS = [
  "General",
  "United States",
  "England and Wales",
  "European Union",
  "Singapore",
  "Hong Kong",
  "Australia",
  "Canada",
  "India",
  "Malaysia",
  "Indonesia",
  "Philippines",
  "Thailand",
  "Vietnam",
  "Japan",
  "South Korea",
  "China",
  "Taiwan",
  "Germany",
  "France",
  "Netherlands",
  "Ireland",
  "Scotland",
  "Luxembourg",
  "Switzerland",
  "Cayman Islands",
  "British Virgin Islands",
  "United Arab Emirates",
  "Saudi Arabia",
  "Brazil",
  "Mexico",
  "Other",
] as const;

export const US_STATE_OPTIONS = [
  "Alabama",
  "Alaska",
  "Arizona",
  "Arkansas",
  "California",
  "Colorado",
  "Connecticut",
  "Delaware",
  "Florida",
  "Georgia",
  "Hawaii",
  "Idaho",
  "Illinois",
  "Indiana",
  "Iowa",
  "Kansas",
  "Kentucky",
  "Louisiana",
  "Maine",
  "Maryland",
  "Massachusetts",
  "Michigan",
  "Minnesota",
  "Mississippi",
  "Missouri",
  "Montana",
  "Nebraska",
  "Nevada",
  "New Hampshire",
  "New Jersey",
  "New Mexico",
  "New York",
  "North Carolina",
  "North Dakota",
  "Ohio",
  "Oklahoma",
  "Oregon",
  "Pennsylvania",
  "Rhode Island",
  "South Carolina",
  "South Dakota",
  "Tennessee",
  "Texas",
  "Utah",
  "Vermont",
  "Virginia",
  "Washington",
  "West Virginia",
  "Wisconsin",
  "Wyoming",
  "District of Columbia",
] as const;

export const CANADA_PROVINCE_OPTIONS = [
  "Alberta",
  "British Columbia",
  "Manitoba",
  "New Brunswick",
  "Newfoundland and Labrador",
  "Northwest Territories",
  "Nova Scotia",
  "Nunavut",
  "Ontario",
  "Prince Edward Island",
  "Quebec",
  "Saskatchewan",
  "Yukon",
] as const;

// The values are stored, and read by the model, in English. These are the
// names the form shows for them, in the order they read, with the open-ended
// choice last.
function labelled(
  values: readonly string[],
  labelOf: (value: string) => string,
  other: string,
): { value: string; label: string }[] {
  const [first, ...rest] = values.filter((value) => value !== "Other");
  return [
    { value: first!, label: labelOf(first!) },
    ...sortByLabel(rest.map((value) => ({ value, label: labelOf(value) }))),
    { value: "Other", label: other },
  ];
}

// Not countries, so the browser has no name for them.
const JURISDICTION_LABELS: Readonly<Record<string, string>> = {
  General: t("General"),
  "England and Wales": t("England and Wales"),
  Scotland: t("Scotland"),
};

export const jurisdictionLabel = (value: string): string =>
  JURISDICTION_LABELS[value] ?? countryLabel(value);

/**
 * The form's choices for a saved value. One the list lacks but the interface
 * has a name for (the web offers more) joins it, so the form shows that name;
 * any other goes in the text field of the open-ended choice.
 */
export function choicesFor(
  value: string,
  choices: { value: string; label: string }[],
  labelOf: (value: string) => string,
): { choices: { value: string; label: string }[]; selected: string; custom: string } {
  if (choices.some((choice) => choice.value === value)) {
    return { choices, selected: value, custom: "" };
  }
  const label = labelOf(value);
  return label === value
    ? { choices, selected: "Other", custom: value }
    : { choices: [{ value, label }, ...choices], selected: value, custom: "" };
}

export const LANGUAGE_CHOICES = labelled(
  WORKFLOW_LANGUAGE_OPTIONS,
  languageLabel,
  t("Other language"),
);

export const PRACTICE_CHOICES = labelled(
  WORKFLOW_PRACTICE_OPTIONS,
  practiceLabel,
  t("Other practice"),
);

export const JURISDICTION_CHOICES = labelled(
  WORKFLOW_JURISDICTION_OPTIONS,
  jurisdictionLabel,
  t("Other jurisdiction"),
);
