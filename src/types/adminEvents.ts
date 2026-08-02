import type { EventStatus } from '@/lib/api';

export const EVENT_STATUS_LABELS: Record<EventStatus, string> = {
    UPCOMING: 'Upcoming',
    PRE_WAITING: 'Pre-Waiting',
    LIVE: 'Live',
    ENDED: 'Ended',
    CANCELLED: 'Cancelled',
};

export const EVENT_STATUS_TABS: { key: EventStatus | 'ALL'; label: string }[] = [
    { key: 'ALL', label: 'All' },
    { key: 'UPCOMING', label: 'Upcoming' },
    { key: 'PRE_WAITING', label: 'Pre-Waiting' },
    { key: 'LIVE', label: 'Live' },
    { key: 'ENDED', label: 'Ended' },
];

export const EVENT_CATEGORIES = ['Concert', 'Festival', 'Sports', 'Theatre', 'Conference'] as const;
export type EventCategory = (typeof EVENT_CATEGORIES)[number];

export interface AdminZoneRow {
    id: string;
    name: string;
    type: 'SEATED' | 'STANDING';
    price: number;
    totalCapacity: number;
    sold: number;
}

/** Venue catalog row — mirrors the seeded PostgreSQL `venues` table. */
export interface AdminVenue {
    id: string;
    name: string;
    location: string;
    capacity: number;
}

export interface AdminEventRow {
    id: string;
    title: string;
    description: string;
    bannerUrl: string;
    /** EventCategory for mock rows; empty string for real backend rows (no category column exists yet). */
    category: EventCategory | '';
    venue: AdminVenue;
    eventDate: string;
    status: EventStatus;
    zones: AdminZoneRow[];
    ticketsSold: number;
    totalCapacity: number;
    revenue: number;
    createdAt: string;
}

/** Draft shape used by the create wizard before it's translated into `CreateEventPayload`. */
export interface EventZoneDraft {
    localId: string;
    name: string;
    type: 'SEATED' | 'STANDING';
    price: string;
    totalCapacity: string;
}
