/** Mirrors the backend's real `user_role` enum (scripts/init.sql). The UI labels GATE_STAFF
 * as "Staff Scanner" — the PATCH endpoint also accepts "STAFF_SCANNER" as a write-side alias
 * for this same value, but reads always return the canonical GATE_STAFF. */
export type AdminUserRole = 'ADMIN' | 'USER' | 'GATE_STAFF';
export type AdminUserStatus = 'ACTIVE' | 'SUSPENDED';

export const ADMIN_USER_ROLE_LABELS: Record<AdminUserRole, string> = {
    ADMIN: 'Admin',
    USER: 'User',
    GATE_STAFF: 'Staff Scanner',
};

export const ADMIN_USER_ROLES: AdminUserRole[] = ['USER', 'GATE_STAFF', 'ADMIN'];

export const ADMIN_USER_ROLE_TABS: { key: AdminUserRole | 'ALL'; label: string }[] = [
    { key: 'ALL', label: 'All' },
    { key: 'USER', label: 'User' },
    { key: 'GATE_STAFF', label: 'Staff Scanner' },
    { key: 'ADMIN', label: 'Admin' },
];

export interface AdminUserLoginEvent {
    id: string;
    timestamp: string;
    ipAddress: string;
    device: string;
    success: boolean;
}

export interface AdminUserRow {
    id: string;
    fullName: string;
    email: string;
    role: AdminUserRole;
    status: AdminUserStatus;
    memberTier: 'REGULAR' | 'VIP' | 'VVIP';
    createdAt: string;
    lastLoginAt: string | null;
    totalOrders: number;
    loginHistory: AdminUserLoginEvent[];
}
