import type { EventStatus } from '@/lib/api';
import type { AdminEventRow, AdminVenue, AdminZoneRow, EventCategory } from '@/types/adminEvents';
import { EVENT_CATEGORIES } from '@/types/adminEvents';

/**
 * Structured mock data source for the Events Management table. No `GET /api/v1/admin/events`
 * (list) endpoint exists on the backend yet — this generator stands in for it. The list is
 * built once at module load (not reseeded per call) so event IDs stay stable across
 * navigation into `/admin/events/[id]/seats`.
 */

function seedFromString(input: string): number {
    let h = 1779033703 ^ input.length;
    for (let i = 0; i < input.length; i++) {
        h = Math.imul(h ^ input.charCodeAt(i), 3432918353);
        h = (h << 13) | (h >>> 19);
    }
    return h >>> 0;
}

function mulberry32(seed: number) {
    let state = seed;
    return function next() {
        state |= 0;
        state = (state + 0x6d2b79f5) | 0;
        let t = Math.imul(state ^ (state >>> 15), 1 | state);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

function randRange(rng: () => number, min: number, max: number) {
    return min + rng() * (max - min);
}

function pick<T>(arr: readonly T[], rng: () => number): T {
    return arr[Math.floor(rng() * arr.length)];
}

/** Static venue catalog matching the seeded PostgreSQL `venues` table (scripts/init.sql). */
export const ADMIN_VENUES: AdminVenue[] = [
    { id: 'a1111111-1111-1111-1111-111111111111', name: 'Rajamangala National Stadium', location: 'Bangkok, Thailand', capacity: 65000 },
    { id: 'a2222222-2222-2222-2222-222222222222', name: 'Impact Arena, Muang Thong Thani', location: 'Nonthaburi, Thailand', capacity: 12000 },
    { id: 'a3333333-3333-3333-3333-333333333333', name: 'Thailand Cultural Centre', location: 'Bangkok, Thailand', capacity: 2000 },
    { id: 'a4444444-4444-4444-4444-444444444444', name: 'The Fields, Siam Country Club', location: 'Chonburi, Thailand', capacity: 20000 },
];

const EVENT_TITLES = [
    'NEON WAVE Festival 2026',
    "Cocktail's Encore Live in Bangkok",
    'Bangkok Jazz Weekender',
    'Silk Sonic Asia Tour',
    'Monowave: The Final Signal',
    'Cat Radio Fest 15',
    'Muay Thai Legends Championship',
    'Bangkok International Motor Expo',
    'Siam Symphony Orchestra Gala',
    'Startup Nation Conference 2026',
    'Lumpini Boxing Night',
    'Songkran Water Wars Finale',
];

const ZONE_TEMPLATE: { key: string; name: string; type: 'SEATED' | 'STANDING'; capacityShare: number; price: number }[] = [
    { key: 'vip', name: 'VIP', type: 'SEATED', capacityShare: 0.08, price: 8500 },
    { key: 'cat1', name: 'CAT 1', type: 'SEATED', capacityShare: 0.3, price: 4200 },
    { key: 'ga', name: 'GA Standing', type: 'STANDING', capacityShare: 0.62, price: 1500 },
];

function statusForIndex(i: number): EventStatus {
    const cycle: EventStatus[] = ['ENDED', 'ENDED', 'LIVE', 'UPCOMING', 'UPCOMING', 'PRE_WAITING'];
    return cycle[i % cycle.length];
}

function dateForStatus(status: EventStatus, rng: () => number): string {
    const now = Date.now();
    const day = 24 * 60 * 60 * 1000;
    if (status === 'ENDED') return new Date(now - randRange(rng, 5, 120) * day).toISOString();
    if (status === 'LIVE') return new Date(now - randRange(rng, 0, 0.3) * day).toISOString();
    if (status === 'PRE_WAITING') return new Date(now + randRange(rng, 1, 5) * day).toISOString();
    return new Date(now + randRange(rng, 6, 90) * day).toISOString();
}

function soldRatioForStatus(status: EventStatus, rng: () => number): number {
    if (status === 'ENDED') return randRange(rng, 0.7, 1);
    if (status === 'LIVE') return randRange(rng, 0.85, 1);
    if (status === 'PRE_WAITING') return randRange(rng, 0, 0.05);
    return randRange(rng, 0.1, 0.65);
}

function buildEvent(index: number, rng: () => number): AdminEventRow {
    const id = `evt-${String(index + 1).padStart(3, '0')}`;
    const venue = pick(ADMIN_VENUES, rng);
    const status = statusForIndex(index);
    const soldRatio = soldRatioForStatus(status, rng);

    const zones: AdminZoneRow[] = ZONE_TEMPLATE.map((zt) => {
        const totalCapacity = Math.max(20, Math.round((venue.capacity * zt.capacityShare) / 10));
        const sold = Math.round(totalCapacity * Math.min(1, soldRatio + randRange(rng, -0.05, 0.05)));
        return {
            id: `${id}-${zt.key}`,
            name: zt.name,
            type: zt.type,
            price: zt.price,
            totalCapacity,
            sold: Math.max(0, Math.min(totalCapacity, sold)),
        };
    });

    const ticketsSold = zones.reduce((sum, z) => sum + z.sold, 0);
    const totalCapacity = zones.reduce((sum, z) => sum + z.totalCapacity, 0);
    const revenue = zones.reduce((sum, z) => sum + z.sold * z.price, 0);

    return {
        id,
        title: EVENT_TITLES[index % EVENT_TITLES.length],
        description: 'Full production event with tiered seating, on-site F&B, and live broadcast rights.',
        bannerUrl: `https://picsum.photos/seed/${id}/640/360`,
        category: pick(EVENT_CATEGORIES, rng) as EventCategory,
        venue,
        eventDate: dateForStatus(status, rng),
        status,
        zones,
        ticketsSold,
        totalCapacity,
        revenue,
        createdAt: new Date(Date.now() - randRange(rng, 10, 200) * 24 * 60 * 60 * 1000).toISOString(),
    };
}

function buildAdminEvents(): AdminEventRow[] {
    const rng = mulberry32(seedFromString('ticketpulse-admin-events-v1'));
    return Array.from({ length: EVENT_TITLES.length }, (_, i) => buildEvent(i, rng)).sort(
        (a, b) => new Date(a.eventDate).getTime() - new Date(b.eventDate).getTime()
    );
}

const ADMIN_EVENTS: AdminEventRow[] = buildAdminEvents();

function delay<T>(value: T, ms = 420): Promise<T> {
    return new Promise((resolve) => setTimeout(() => resolve(value), ms));
}

export function getAdminEvents(): Promise<AdminEventRow[]> {
    return delay(ADMIN_EVENTS);
}

export function getAdminEventById(id: string): Promise<AdminEventRow | null> {
    return delay(ADMIN_EVENTS.find((e) => e.id === id) ?? null, 320);
}
