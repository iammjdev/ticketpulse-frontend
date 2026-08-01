export type AdminUserRole = 'ADMIN' | 'USER' | 'STAFF_SCANNER';
export type AdminUserStatus = 'ACTIVE' | 'SUSPENDED';

export const ADMIN_USER_ROLE_LABELS: Record<AdminUserRole, string> = {
    ADMIN: 'Admin',
    USER: 'User',
    STAFF_SCANNER: 'Staff Scanner',
};

export const ADMIN_USER_ROLES: AdminUserRole[] = ['USER', 'STAFF_SCANNER', 'ADMIN'];

export const ADMIN_USER_ROLE_TABS: { key: AdminUserRole | 'ALL'; label: string }[] = [
    { key: 'ALL', label: 'All' },
    { key: 'USER', label: 'User' },
    { key: 'STAFF_SCANNER', label: 'Staff Scanner' },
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
