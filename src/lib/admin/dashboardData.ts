import type {
    AdminOrderRow,
    AdminOrderStatus,
    DashboardData,
    DashboardRange,
    KPICardData,
    SalesPoint,
    SystemHealthMetric,
    ZoneBreakdown,
} from '@/types/dashboard';

/**
 * Structured mock data source for the executive dashboard. No `GET /api/v1/admin/dashboard`
 * endpoint exists on the backend yet — this generator stands in for it so the widgets below
 * can be built against a realistic, range-aware shape today. Swapping in the real endpoint
 * later only means replacing the body of `getDashboardData`; every consumer already awaits
 * a `Promise<DashboardData>`.
 */

function seedFromString(input: string): number {
    let h = 1779033703 ^ input.length;
    for (let i = 0; i < input.length; i++) {
        h = Math.imul(h ^ input.charCodeAt(i), 3432918353);
        h = (h << 13) | (h >>> 19);
    }
    return h >>> 0;
}

/** Deterministic PRNG so a given range renders the same mock numbers across re-fetches. */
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

export function formatBaht(amount: number): string {
    return `฿${Math.round(amount).toLocaleString('en-US')}`;
}

export function formatCompactBaht(amount: number): string {
    if (amount >= 1_000_000) return `฿${(amount / 1_000_000).toFixed(2)}M`;
    if (amount >= 1_000) return `฿${(amount / 1_000).toFixed(1)}K`;
    return formatBaht(amount);
}

const ZONE_TEMPLATE: { id: string; name: string; capacity: number; price: number }[] = [
    { id: 'vip', name: 'VIP', capacity: 400, price: 8500 },
    { id: 'cat1', name: 'CAT 1', capacity: 1800, price: 4200 },
    { id: 'cat2', name: 'CAT 2', capacity: 2600, price: 2600 },
    { id: 'ga', name: 'GA Standing', capacity: 2700, price: 1500 },
];

const RANGE_PROGRESS: Record<DashboardRange, number> = {
    today: 0.58,
    '7d': 0.71,
    '30d': 0.86,
    ytd: 0.93,
};

function buildZones(range: DashboardRange, rng: () => number): ZoneBreakdown[] {
    const progress = RANGE_PROGRESS[range];
    return ZONE_TEMPLATE.map((zone) => {
        const sold = Math.round(zone.capacity * Math.min(1, progress + randRange(rng, -0.06, 0.06)));
        return {
            id: zone.id,
            name: zone.name,
            sold,
            capacity: zone.capacity,
            revenue: sold * zone.price,
        };
    });
}

function buildSalesSeries(range: DashboardRange, rng: () => number): SalesPoint[] {
    const now = new Date();
    const points: SalesPoint[] = [];

    if (range === 'today') {
        for (let hour = 0; hour <= 22; hour += 2) {
            const peak = hour >= 12 && hour <= 20 ? 1.6 : 0.7;
            points.push({
                label: `${String(hour).padStart(2, '0')}:00`,
                revenue: Math.round(randRange(rng, 18000, 42000) * peak),
                ticketsSold: Math.round(randRange(rng, 12, 34) * peak),
            });
        }
    } else if (range === '7d') {
        for (let i = 6; i >= 0; i--) {
            const d = new Date(now);
            d.setDate(d.getDate() - i);
            const weekend = d.getDay() === 0 || d.getDay() === 6;
            points.push({
                label: d.toLocaleDateString('en-US', { weekday: 'short' }),
                revenue: Math.round(randRange(rng, 180000, 420000) * (weekend ? 1.5 : 1)),
                ticketsSold: Math.round(randRange(rng, 90, 260) * (weekend ? 1.5 : 1)),
            });
        }
    } else if (range === '30d') {
        for (let i = 29; i >= 0; i--) {
            const d = new Date(now);
            d.setDate(d.getDate() - i);
            const weekend = d.getDay() === 0 || d.getDay() === 6;
            points.push({
                label: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
                revenue: Math.round(randRange(rng, 150000, 380000) * (weekend ? 1.4 : 1)),
                ticketsSold: Math.round(randRange(rng, 70, 210) * (weekend ? 1.4 : 1)),
            });
        }
    } else {
        for (let i = now.getMonth(); i >= 0; i--) {
            const d = new Date(now.getFullYear(), i, 1);
            const seasonal = [0, 1].includes(i) ? 1.3 : [10, 11].includes(i) ? 1.5 : 1;
            points.push({
                label: d.toLocaleDateString('en-US', { month: 'short' }),
                revenue: Math.round(randRange(rng, 3_200_000, 6_800_000) * seasonal),
                ticketsSold: Math.round(randRange(rng, 1800, 3600) * seasonal),
            });
        }
    }

    return points;
}

function buildKpis(sales: SalesPoint[], zones: ZoneBreakdown[], rng: () => number): KPICardData[] {
    const totalRevenue = sales.reduce((sum, p) => sum + p.revenue, 0);
    const totalTickets = zones.reduce((sum, z) => sum + z.sold, 0);
    const totalCapacity = zones.reduce((sum, z) => sum + z.capacity, 0);
    const revenueDeltaPct = randRange(rng, 6, 32);
    const activeHolds = Math.round(randRange(rng, 60, 420));
    const scanRate = Math.round(randRange(rng, 6, 38));
    const checkedInShare = randRange(rng, 0.35, 0.78);

    return [
        {
            id: 'revenue',
            label: 'Gross Revenue',
            value: formatCompactBaht(totalRevenue),
            delta: {
                percent: Math.round(revenueDeltaPct * 10) / 10,
                direction: 'up',
                positiveIsUp: true,
                comparedTo: 'prior period',
            },
        },
        {
            id: 'tickets',
            label: 'Tickets Issued',
            value: `${totalTickets.toLocaleString('en-US')} / ${totalCapacity.toLocaleString('en-US')}`,
            progress: { current: totalTickets, total: totalCapacity },
        },
        {
            id: 'holds',
            label: 'Redis Active Holds',
            value: activeHolds.toLocaleString('en-US'),
            caption: 'Pending reservations in 10-min countdown',
        },
        {
            id: 'scanVelocity',
            label: 'Gate Scan Velocity',
            value: `${scanRate}/min`,
            caption: `${Math.round(checkedInShare * 100)}% of issued tickets checked in`,
        },
    ];
}

function buildHealth(rng: () => number): SystemHealthMetric[] {
    const queueDepth = Math.round(randRange(rng, 60, 420));
    const kafkaLag = Math.round(randRange(rng, 0, 6));
    const pgLatency = randRange(rng, 1.1, 4.8);
    const pgActive = Math.round(randRange(rng, 12, 44));

    return [
        {
            id: 'redisQueue',
            label: 'Redis Queue Depth',
            status: queueDepth > 350 ? 'warning' : 'good',
            headline: `${queueDepth.toLocaleString('en-US')} active holds`,
            detail: 'order:expire:* TTL keys currently tracked',
        },
        {
            id: 'kafkaLag',
            label: 'Kafka Consumer Lag',
            status: kafkaLag > 4 ? 'warning' : 'good',
            headline: kafkaLag === 0 ? 'Fully synced' : `${kafkaLag} msgs behind`,
            detail: 'ticketpulse.order.paid consumer group',
        },
        {
            id: 'postgresPool',
            label: 'PostgreSQL Pool Health',
            status: pgLatency > 5 ? 'critical' : pgLatency > 4 ? 'warning' : 'good',
            headline: `${pgActive} / 100 connections`,
            detail: `p99 query latency ${pgLatency.toFixed(1)}ms`,
        },
    ];
}

const FIRST_NAMES = ['Somchai', 'Nattapong', 'Suchada', 'Pimchanok', 'Kittipong', 'Ariya', 'Thanat', 'Warinthorn', 'Chanya', 'Kridtiya', 'James', 'Sarah', 'Wei Ling', 'Michael', 'Aom', 'Nong Bank', 'Preecha', 'Siriporn'];
const LAST_NAMES = ['Srisawat', 'Chaiyaporn', 'Wattanasin', 'Boonmee', 'Rattanakosin', 'Tantiwong', 'Phetcharat', 'Kunanuvatchaidach', 'Osathanugrah', 'Lee', 'Tan', 'Anderson'];
const EVENT_TITLES = ['NEON WAVE Festival 2026', "Cocktail's Encore Live in Bangkok", 'Bangkok Jazz Weekender', 'Silk Sonic Asia Tour', 'Monowave: The Final Signal', 'Cat Radio Fest 15'];

function pick<T>(arr: T[], rng: () => number): T {
    return arr[Math.floor(rng() * arr.length)];
}

function buildOrders(range: DashboardRange, zones: ZoneBreakdown[], rng: () => number): AdminOrderRow[] {
    const counts: Record<DashboardRange, number> = { today: 16, '7d': 32, '30d': 58, ytd: 82 };
    const windowMs: Record<DashboardRange, number> = {
        today: 24 * 60 * 60 * 1000,
        '7d': 7 * 24 * 60 * 60 * 1000,
        '30d': 30 * 24 * 60 * 60 * 1000,
        ytd: 220 * 24 * 60 * 60 * 1000,
    };
    const statusPool: AdminOrderStatus[] = ['PAID', 'PAID', 'PAID', 'CHECKED_IN', 'CHECKED_IN', 'PENDING', 'CANCELLED'];
    const now = Date.now();
    const orders: AdminOrderRow[] = [];

    for (let i = 0; i < counts[range]; i++) {
        const zone = pick(zones, rng);
        const status = pick(statusPool, rng);
        const createdAt = new Date(now - rng() * windowMs[range]);
        const quantity = 1 + Math.floor(rng() * 4);
        const pricePerTicket = zone.revenue / Math.max(zone.sold, 1) || 2000;
        const isValid = rng() > 0.05;
        const idHex = Array.from({ length: 16 }, () => Math.floor(rng() * 16).toString(16)).join('');

        orders.push({
            id: idHex,
            customerName: `${pick(FIRST_NAMES, rng)} ${pick(LAST_NAMES, rng)}`,
            customerEmail: `${pick(FIRST_NAMES, rng).toLowerCase()}.${pick(LAST_NAMES, rng).toLowerCase()}@mail.com`,
            eventTitle: pick(EVENT_TITLES, rng),
            zoneName: zone.name,
            quantity,
            amount: Math.round(pricePerTicket * quantity),
            status,
            createdAt: createdAt.toISOString(),
            checkedInAt: status === 'CHECKED_IN' ? new Date(createdAt.getTime() + randRange(rng, 3, 90) * 60000).toISOString() : null,
            signature: Array.from({ length: 64 }, () => Math.floor(rng() * 16).toString(16)).join(''),
            signatureValid: status === 'CANCELLED' ? isValid && rng() > 0.4 : isValid,
        });
    }

    return orders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

/** Simulated network latency so loading states are actually exercised. */
function delay<T>(value: T, ms = 480): Promise<T> {
    return new Promise((resolve) => setTimeout(() => resolve(value), ms));
}

export function getDashboardData(range: DashboardRange): Promise<DashboardData> {
    const rng = mulberry32(seedFromString(`ticketpulse-dashboard-${range}`) ^ Date.now());
    const zones = buildZones(range, rng);
    const sales = buildSalesSeries(range, rng);
    const kpis = buildKpis(sales, zones, rng);
    const health = buildHealth(rng);
    const orders = buildOrders(range, zones, rng);

    return delay({
        range,
        kpis,
        sales,
        zones,
        health,
        orders,
        generatedAt: new Date().toISOString(),
    });
}
