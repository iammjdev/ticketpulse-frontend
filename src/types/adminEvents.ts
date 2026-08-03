import type { EventStatus, Venue, CategorySummary } from '@/lib/api';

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

export interface AdminZoneRow {
    id: string;
    name: string;
    type: 'SEATED' | 'STANDING';
    price: number;
    totalCapacity: number;
    sold: number;
}

export interface AdminEventRow {
    id: string;
    title: string;
    description: string;
    bannerUrl: string;
    category: CategorySummary | null;
    venue: Venue;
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
