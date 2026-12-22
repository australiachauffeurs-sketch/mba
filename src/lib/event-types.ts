// One list of event categories for the organisation form, the API and the student feed.
// The category is stored in events.event_type; older rows may only have events.type.

export const EVENT_TYPES = [
  { value: "networking", label: "Networking", emoji: "🤝" },
  { value: "workshop", label: "Workshop", emoji: "🔧" },
  { value: "seminar", label: "Seminar", emoji: "🎓" },
  { value: "hackathon", label: "Hackathon", emoji: "💻" },
  { value: "recruitment", label: "Recruitment", emoji: "💼" },
  { value: "webinar", label: "Webinar", emoji: "🖥" },
  { value: "conference", label: "Conference", emoji: "🎤" },
  { value: "social", label: "Social", emoji: "🎉" },
  { value: "other", label: "Other", emoji: "📅" },
] as const;

export type EventType = (typeof EVENT_TYPES)[number]["value"];

const LEGACY: Record<string, EventType> = { event: "other", club: "social", competition: "hackathon", scholarship: "other" };

/** The category to show for an event row, whichever column it was saved in. */
export function eventCategory(row: { event_type?: string | null; type?: string | null }): EventType {
  const raw = (row.event_type || row.type || "other").toLowerCase();
  if (EVENT_TYPES.some((t) => t.value === raw)) return raw as EventType;
  return LEGACY[raw] ?? "other";
}

export function eventTypeInfo(value: string) {
  return EVENT_TYPES.find((t) => t.value === value) ?? EVENT_TYPES[EVENT_TYPES.length - 1];
}
