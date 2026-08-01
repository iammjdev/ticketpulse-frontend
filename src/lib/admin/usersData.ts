import type { AdminUserLoginEvent, AdminUserRole, AdminUserRow, AdminUserStatus } from '@/types/adminUsers';

/**
 * Structured mock data source for the User RBAC Management table. No admin user-listing
 * endpoint exists on the backend yet (only `/api/v1/auth/me` for the current user) — this
 * generator stands in for it. The list is built once at module load so IDs stay stable.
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

const FIRST_NAMES = ['Somchai', 'Nattapong', 'Suchada', 'Pimchanok', 'Kittipong', 'Ariya', 'Thanat', 'Warinthorn', 'Chanya', 'Kridtiya', 'James', 'Sarah', 'Wei Ling', 'Michael', 'Aom', 'Nong Bank', 'Preecha', 'Siriporn', 'Nattaya', 'Ekachai'];
const LAST_NAMES = ['Srisawat', 'Chaiyaporn', 'Wattanasin', 'Boonmee', 'Rattanakosin', 'Tantiwong', 'Phetcharat', 'Kunanuvatchaidach', 'Osathanugrah', 'Lee', 'Tan', 'Anderson'];
const DEVICES = ['Chrome / Windows 11', 'Safari / iOS 18', 'Chrome / Android 15', 'Firefox / macOS', 'Edge / Windows 11', 'Safari / macOS'];

function hexId(rng: () => number, length: number): string {
    return Array.from({ length }, () => Math.floor(rng() * 16).toString(16)).join('');
}

function buildLoginHistory(rng: () => number, count: number): AdminUserLoginEvent[] {
    const now = Date.now();
    const events: AdminUserLoginEvent[] = [];
    for (let i = 0; i < count; i++) {
        const timestamp = new Date(now - randRange(rng, i * 3, i * 3 + 20) * 24 * 60 * 60 * 1000);
        events.push({
            id: hexId(rng, 12),
            timestamp: timestamp.toISOString(),
            ipAddress: `${Math.floor(randRange(rng, 1, 223))}.${Math.floor(randRange(rng, 0, 255))}.${Math.floor(randRange(rng, 0, 255))}.${Math.floor(randRange(rng, 1, 254))}`,
            device: pick(DEVICES, rng),
            success: rng() > 0.08,
        });
    }
    return events.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
}

function roleForIndex(i: number): AdminUserRole {
    if (i % 11 === 0) return 'ADMIN';
    if (i % 4 === 0) return 'STAFF_SCANNER';
    return 'USER';
}

function statusForIndex(i: number, rng: () => number): AdminUserStatus {
    if (i % 11 === 0) return 'ACTIVE';
    return rng() > 0.88 ? 'SUSPENDED' : 'ACTIVE';
}

function buildUser(index: number, rng: () => number): AdminUserRow {
    const firstName = pick(FIRST_NAMES, rng);
    const lastName = pick(LAST_NAMES, rng);
    const role = roleForIndex(index);
    const status = statusForIndex(index, rng);
    const createdAt = new Date(Date.now() - randRange(rng, 15, 540) * 24 * 60 * 60 * 1000);
    const loginHistory = buildLoginHistory(rng, Math.floor(randRange(rng, 2, 6)));
    const memberTierRoll = rng();

    return {
        id: `usr-${String(index + 1).padStart(3, '0')}`,
        fullName: `${firstName} ${lastName}`,
        email: `${firstName.toLowerCase().replace(/\s+/g, '')}.${lastName.toLowerCase()}@mail.com`,
        role,
        status,
        memberTier: memberTierRoll > 0.92 ? 'VVIP' : memberTierRoll > 0.7 ? 'VIP' : 'REGULAR',
        createdAt: createdAt.toISOString(),
        lastLoginAt: loginHistory[0]?.timestamp ?? null,
        totalOrders: Math.floor(randRange(rng, 0, 42)),
        loginHistory,
    };
}

function buildAdminUsers(): AdminUserRow[] {
    const rng = mulberry32(seedFromString('ticketpulse-admin-users-v1'));
    return Array.from({ length: 28 }, (_, i) => buildUser(i, rng)).sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
}

const ADMIN_USERS: AdminUserRow[] = buildAdminUsers();

function delay<T>(value: T, ms = 420): Promise<T> {
    return new Promise((resolve) => setTimeout(() => resolve(value), ms));
}

export function getAdminUsers(): Promise<AdminUserRow[]> {
    return delay(ADMIN_USERS);
}
