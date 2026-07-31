export type EventCategory =
  | "Concert"
  | "Sports"
  | "Theatre & Arts"
  | "Festival"
  | "Workshop"
  | "Exhibition";

export type QueueState = "on-sale" | "high-traffic" | "coming-soon" | "sold-out";

export interface TicketEvent {
  id: string;
  title: string;
  artist: string;
  venue: string;
  city: string;
  date: string;
  dateRange: string;
  priceFrom: number;
  priceTo: number;
  category: EventCategory;
  queueState: QueueState;
  /** CSS gradient used for the poster-card background (no external images required). */
  poster: string;
  viewers?: number;
  /** Key into VENUES in @/lib/venues — drives the dynamic seat picker layout. */
  venueId: string;
}

export const CATEGORIES: { label: EventCategory; icon: string }[] = [
  { label: "Concert", icon: "Music" },
  { label: "Sports", icon: "Trophy" },
  { label: "Theatre & Arts", icon: "Drama" },
  { label: "Festival", icon: "PartyPopper" },
  { label: "Workshop", icon: "GraduationCap" },
  { label: "Exhibition", icon: "Palette" },
];

export const EVENTS: TicketEvent[] = [
  {
    id: "11111111-1111-1111-1111-111111111111",
    title: "World Tour in Bangkok",
    artist: "NOVA BLACK",
    venue: "Rajamangala National Stadium",
    city: "Bangkok",
    date: "26",
    dateRange: "26–27 SEP 2026",
    priceFrom: 2800,
    priceTo: 9800,
    category: "Concert",
    queueState: "high-traffic",
    poster: "linear-gradient(135deg,#FF2D78 0%,#8B2FD4 55%,#241B4F 100%)",
    viewers: 18400,
    venueId: "rajamangala-stadium",
  },
  {
    id: "22222222-2222-2222-2222-222222222222",
    title: "Music of the Spheres",
    artist: "COLDPLAY",
    venue: "Impact Arena, Muang Thong Thani",
    city: "Nonthaburi",
    date: "14",
    dateRange: "14 NOV 2026",
    priceFrom: 3500,
    priceTo: 12500,
    category: "Concert",
    queueState: "on-sale",
    poster: "linear-gradient(135deg,#4F39F6 0%,#2A6DF4 55%,#12102A 100%)",
    viewers: 9200,
    venueId: "impact-arena",
  },
  {
    id: "33333333-3333-3333-3333-333333333333",
    title: "Muay Thai Legends Grand Final",
    artist: "RAJADAMNERN STADIUM",
    venue: "Rajadamnern Stadium",
    city: "Bangkok",
    date: "05",
    dateRange: "05 OCT 2026",
    priceFrom: 1200,
    priceTo: 5000,
    category: "Sports",
    queueState: "on-sale",
    poster: "linear-gradient(135deg,#F2A93B 0%,#E1522F 55%,#241B4F 100%)",
    viewers: 3100,
    venueId: "rajamangala-stadium",
  },
  {
    id: "44444444-4444-4444-4444-444444444444",
    title: "The Lion King — Bangkok Engagement",
    artist: "DISNEY THEATRICAL",
    venue: "Thailand Cultural Centre",
    city: "Bangkok",
    date: "12",
    dateRange: "12–20 DEC 2026",
    priceFrom: 1500,
    priceTo: 6500,
    category: "Theatre & Arts",
    queueState: "coming-soon",
    poster: "linear-gradient(135deg,#1F9E6B 0%,#0E7C86 55%,#12102A 100%)",
    venueId: "siam-pic-ganesha",
  },
  {
    id: "55555555-5555-5555-5555-555555555555",
    title: "Wonderfruit Festival 2026",
    artist: "VARIOUS ARTISTS",
    venue: "The Fields, Siam Country Club",
    city: "Chonburi",
    date: "11",
    dateRange: "11–14 DEC 2026",
    priceFrom: 4200,
    priceTo: 15900,
    category: "Festival",
    queueState: "on-sale",
    poster: "linear-gradient(135deg,#E1527A 0%,#F2A93B 55%,#241B4F 100%)",
    viewers: 5600,
    venueId: "rajamangala-stadium",
  },
  {
    id: "66666666-6666-6666-6666-666666666666",
    title: "Studio Ghibli: Art of the Score",
    artist: "BANGKOK SYMPHONY ORCHESTRA",
    venue: "Thailand Cultural Centre",
    city: "Bangkok",
    date: "01",
    dateRange: "01 NOV 2026",
    priceFrom: 1000,
    priceTo: 4500,
    category: "Concert",
    queueState: "on-sale",
    poster: "linear-gradient(135deg,#2A6DF4 0%,#1F9E6B 55%,#12102A 100%)",
    venueId: "siam-pic-ganesha",
  },
];

export const FEATURED = EVENTS[0];
export const ON_SALE = EVENTS.filter((e) => e.queueState !== "coming-soon");
export const COMING_SOON = EVENTS.filter((e) => e.queueState === "coming-soon");

export function formatTHB(value: number) {
  return `฿${value.toLocaleString("en-US")}`;
}
