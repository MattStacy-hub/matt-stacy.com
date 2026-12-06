import { SERVICES } from "./services";

/** Copy for the contact page, from the current site. */
export const CONTACT_PAGE = {
  heading: "Let's collaborate.",
  lead: "Expeditions, brand campaigns, athlete documentation. Tell me what you're planning.",
  messageLabel: "Tell me about it",
  messageHint: "What you're making, and what you need from me.",
  sentHeading: "Thanks, it's on its way.",
};

/**
 * The project types in the form's dropdown: the four services, in menu order,
 * then two that aren't services. The value doubles as the ?service= a service
 * page links with, so arriving from one preselects it.
 */
export const PROJECT_TYPES = [
  ...SERVICES.map((service) => ({ value: service.slug, label: service.navLabel })),
  { value: "licensing-prints", label: "Image Licensing or Prints" },
  { value: "other", label: "Something Else" },
];

export function projectTypeLabel(value: string | undefined): string | undefined {
  return PROJECT_TYPES.find((type) => type.value === value)?.label;
}

/**
 * Budget brackets for the optional budget question. The route resolves the
 * posted value against this list, so only these labels reach the email.
 */
export const BUDGET_RANGES = [
  { value: "under-1k", label: "Under $1,000" },
  { value: "1k-5k", label: "$1,000 to $5,000" },
  { value: "5k-15k", label: "$5,000 to $15,000" },
  { value: "over-15k", label: "Over $15,000" },
  { value: "unsure", label: "Not sure yet" },
];

export function budgetLabel(value: string | undefined): string | undefined {
  return BUDGET_RANGES.find((range) => range.value === value)?.label;
}

/**
 * Upper bounds for each field, in characters. The form sets the same values as
 * maxLength, but anything can post to the route, so it checks them again.
 * 254 is the longest valid email address.
 */
export const FIELD_LIMITS = {
  name: 100,
  email: 254,
  company: 200,
  location: 200,
  message: 5000,
} as const;
