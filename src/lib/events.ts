import type { EventSummary, EventStatus } from "@/lib/api";

export type EventCategory =
  | "Concert"
  | "Sports"
  | "Theatre & Arts"
  | "Festival"
  | "Workshop"
  | "Exhibition";

export type QueueState = "on-sale" | "high-traffic" | "coming-soon" | "sold-out";

export const CATEGORIES: { label: EventCategory; icon: string }[] = [
  { label: "Concert", icon: "Music" },
  { label: "Sports", icon: "Trophy" },
  { label: "Theatre & Arts", icon: "Drama" },
  { label: "Festival", icon: "PartyPopper" },
  { label: "Workshop", icon: "GraduationCap" },
  { label: "Exhibition", icon: "Palette" },
];

/** Presentation-ready event shape used by the home page carousel/cards — derived from the
 * backend's EventSummary, filling in display-only concerns (poster gradient, date label,
 * queue-traffic badge) that aren't part of the DB schema. */
export interface DisplayEvent {
  id: string;
  title: string;
  venueName: string;
  venueLocation: string;
  dateLabel: string;
  eventDateISO: string;
  priceFrom: number;
  category: EventCategory;
  queueState: QueueState;
  /** CSS `background` value — either the admin-set banner image or a deterministic gradient. */
  poster: string;
}

const POSTER_GRADIENTS = [
  "linear-gradient(135deg,#FF2D78 0%,#8B2FD4 55%,#241B4F 100%)",
  "linear-gradient(135deg,#4F39F6 0%,#2A6DF4 55%,#12102A 100%)",
  "linear-gradient(135deg,#F2A93B 0%,#E1522F 55%,#241B4F 100%)",
  "linear-gradient(135deg,#1F9E6B 0%,#0E7C86 55%,#12102A 100%)",
  "linear-gradient(135deg,#E1527A 0%,#F2A93B 55%,#241B4F 100%)",
  "linear-gradient(135deg,#2A6DF4 0%,#1F9E6B 55%,#12102A 100%)",
];

function posterForID(id: string): string {
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  return POSTER_GRADIENTS[hash % POSTER_GRADIENTS.length];
}

function queueStateForStatus(status: EventStatus): QueueState {
  switch (status) {
    case "LIVE":
      return "on-sale";
    case "PRE_WAITING":
      return "high-traffic";
    case "ENDED":
      return "sold-out";
    case "UPCOMING":
    default:
      return "coming-soon";
  }
}

export function formatDateLabel(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "TBA";
  return d
    .toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })
    .toUpperCase();
}

export function toDisplayEvent(e: EventSummary): DisplayEvent {
  return {
    id: e.id,
    title: e.title,
    venueName: e.venue_name,
    venueLocation: e.venue_location,
    dateLabel: formatDateLabel(e.event_date),
    eventDateISO: e.event_date,
    priceFrom: e.min_price,
    category: "Concert",
    queueState: queueStateForStatus(e.status),
    poster: e.banner_url ? `url(${e.banner_url}) center/cover` : posterForID(e.id),
  };
}

export function formatTHB(value: number) {
  return `฿${value.toLocaleString("en-US")}`;
}
