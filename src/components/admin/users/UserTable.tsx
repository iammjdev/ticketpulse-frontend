'use client';

import React, { useMemo, useState } from 'react';
import { Search, Users, ShieldCheck, ShieldOff, History, CheckCircle2, XCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import Badge, { type BadgeTone } from '@/components/ui/Badge';
import Modal from '@/components/ui/Modal';
import { ADMIN_USER_ROLES, ADMIN_USER_ROLE_LABELS, ADMIN_USER_ROLE_TABS } from '@/types/adminUsers';
import type { AdminUserRole, AdminUserRow } from '@/types/adminUsers';

const ROLE_TONE: Record<AdminUserRole, BadgeTone> = {
    ADMIN: 'danger',
    STAFF_SCANNER: 'gold',
    USER: 'neutral',
};

const TIER_TONE: Record<AdminUserRow['memberTier'], BadgeTone> = {
    VVIP: 'accent',
    VIP: 'primary',
    REGULAR: 'neutral',
};

function formatDate(iso: string | null) {
    if (!iso) return 'Never';
    return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function formatDateTime(iso: string) {
    return new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}

function AuditLogDrawer({ user, onClose }: { user: AdminUserRow | null; onClose: () => void }) {
    return (
        <Modal open={!!user} onClose={onClose} variant="drawer" title={user ? `${user.fullName} — Audit Log` : ''} labelledBy="user-audit-title">
            {user && (
                <div className="flex-1 overflow-y-auto p-6 space-y-4 text-xs">
                    <div className="grid grid-cols-2 gap-3">
                        <div className="rounded-xl border border-line bg-surface p-3">
                            <div className="text-[10px] uppercase tracking-wide text-muted mb-1">Account Created</div>
                            <div className="font-semibold text-ink">{formatDate(user.createdAt)}</div>
                        </div>
                        <div className="rounded-xl border border-line bg-surface p-3">
                            <div className="text-[10px] uppercase tracking-wide text-muted mb-1">Total Orders</div>
                            <div className="font-semibold text-ink">{user.totalOrders}</div>
                        </div>
                    </div>
                    <div>
                        <div className="text-[10px] uppercase tracking-wide text-muted mb-2">Login History</div>
                        <div className="space-y-2">
                            {user.loginHistory.map((event) => (
                                <div key={event.id} className="flex items-center justify-between rounded-xl border border-line bg-surface px-3 py-2.5">
                                    <div className="flex items-center gap-2">
                                        {event.success ? (
                                            <CheckCircle2 className="w-3.5 h-3.5 text-success shrink-0" />
                                        ) : (
                                            <XCircle className="w-3.5 h-3.5 text-danger shrink-0" />
                                        )}
                                        <div>
                                            <div className="font-semibold text-ink">{event.device}</div>
                                            <div className="text-[10px] font-mono text-muted">{event.ipAddress}</div>
                                        </div>
                                    </div>
                                    <div className="text-[10px] text-muted font-mono">{formatDateTime(event.timestamp)}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </Modal>
    );
}

export default function UserTable({ users, onUsersChange }: { users: AdminUserRow[] | null; onUsersChange: (users: AdminUserRow[]) => void }) {
    const [roleFilter, setRoleFilter] = useState<AdminUserRole | 'ALL'>('ALL');
    const [search, setSearch] = useState('');
    const [auditUser, setAuditUser] = useState<AdminUserRow | null>(null);

    const filtered = useMemo(() => {
        if (!users) return [];
        const q = search.trim().toLowerCase();
        return users.filter((user) => {
            if (roleFilter !== 'ALL' && user.role !== roleFilter) return false;
            if (!q) return true;
            return user.fullName.toLowerCase().includes(q) || user.email.toLowerCase().includes(q);
        });
    }, [users, roleFilter, search]);

    const handleRoleChange = (userId: string, role: AdminUserRole) => {
        if (!users) return;
        onUsersChange(users.map((u) => (u.id === userId ? { ...u, role } : u)));
    };

    const handleToggleStatus = (userId: string) => {
        if (!users) return;
        onUsersChange(users.map((u) => (u.id === userId ? { ...u, status: u.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE' } : u)));
    };

    return (
        <div className="rounded-3xl border border-line bg-surface-alt p-6 shadow-2xl space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="flex items-center gap-2 text-xs font-bold text-ink">
                    <Users className="h-4 w-4 text-primary" />
                    <span>All Users</span>
                    {users && <span className="font-mono font-normal text-muted">({filtered.length})</span>}
                </h3>
                <div className="relative">
                    <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
                    <input
                        type="search"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search name or email…"
                        className="w-56 rounded-lg border border-line bg-surface py-1.5 pl-8 pr-3 text-xs text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/40"
                    />
                </div>
            </div>

            <div role="tablist" aria-label="Filter by role" className="flex flex-wrap gap-1.5">
                {ADMIN_USER_ROLE_TABS.map((tab) => (
                    <button
                        key={tab.key}
                        type="button"
                        role="tab"
                        aria-selected={roleFilter === tab.key}
                        onClick={() => setRoleFilter(tab.key)}
                        className={cn(
                            'rounded-lg px-2.5 py-1 text-[11px] font-semibold transition border',
                            roleFilter === tab.key ? 'bg-primary text-white border-primary' : 'border-line bg-surface text-muted hover:text-ink'
                        )}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            {!users ? (
                <div className="space-y-2">
                    {Array.from({ length: 6 }).map((_, i) => (
                        <div key={i} className="tp-shimmer h-12 rounded-lg border border-line bg-surface" />
                    ))}
                </div>
            ) : filtered.length === 0 ? (
                <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-line py-10 text-center">
                    <Users className="h-6 w-6 text-muted" />
                    <p className="text-xs text-muted">No users match this filter yet.</p>
                </div>
            ) : (
                <div className="overflow-x-auto rounded-xl border border-line">
                    <table className="w-full text-left text-xs">
                        <thead className="bg-surface text-[10px] uppercase tracking-wide text-muted">
                            <tr>
                                <th className="px-3 py-2 font-semibold">User</th>
                                <th className="px-3 py-2 font-semibold">Tier</th>
                                <th className="px-3 py-2 font-semibold">Role</th>
                                <th className="px-3 py-2 font-semibold">Status</th>
                                <th className="px-3 py-2 font-semibold">Last Login</th>
                                <th className="px-3 py-2 font-semibold text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.map((user) => (
                                <tr key={user.id} className="border-t border-line transition hover:bg-surface">
                                    <td className="px-3 py-2.5">
                                        <div className="font-semibold text-ink">{user.fullName}</div>
                                        <div className="text-[10px] text-muted">{user.email}</div>
                                    </td>
                                    <td className="px-3 py-2.5">
                                        <Badge tone={TIER_TONE[user.memberTier]}>{user.memberTier}</Badge>
                                    </td>
                                    <td className="px-3 py-2.5">
                                        <select
                                            value={user.role}
                                            onChange={(e) => handleRoleChange(user.id, e.target.value as AdminUserRole)}
                                            className={cn(
                                                'rounded-lg border bg-surface px-2 py-1 text-[11px] font-bold focus:outline-none focus:ring-2 focus:ring-primary/30',
                                                ROLE_TONE[user.role] === 'danger' ? 'border-danger/30 text-danger' : ROLE_TONE[user.role] === 'gold' ? 'border-gold/30 text-gold' : 'border-line text-ink'
                                            )}
                                        >
                                            {ADMIN_USER_ROLES.map((role) => (
                                                <option key={role} value={role}>
                                                    {ADMIN_USER_ROLE_LABELS[role]}
                                                </option>
                                            ))}
                                        </select>
                                    </td>
                                    <td className="px-3 py-2.5">
                                        <button
                                            type="button"
                                            onClick={() => handleToggleStatus(user.id)}
                                            className={cn(
                                                'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide border transition',
                                                user.status === 'ACTIVE'
                                                    ? 'bg-success/15 text-success border-success/30 hover:bg-success/25'
                                                    : 'bg-danger/15 text-danger border-danger/30 hover:bg-danger/25'
                                            )}
                                        >
                                            {user.status === 'ACTIVE' ? <ShieldCheck className="w-3 h-3" /> : <ShieldOff className="w-3 h-3" />}
                                            {user.status === 'ACTIVE' ? 'Active' : 'Suspended'}
                                        </button>
                                    </td>
                                    <td className="px-3 py-2.5 font-mono text-muted whitespace-nowrap">{formatDate(user.lastLoginAt)}</td>
                                    <td className="px-3 py-2.5 text-right">
                                        <button
                                            type="button"
                                            onClick={() => setAuditUser(user)}
                                            className="p-2 rounded-lg text-muted hover:text-primary hover:bg-primary/10 transition"
                                            aria-label={`View audit log for ${user.fullName}`}
                                            title="View Audit Log"
                                        >
                                            <History className="w-3.5 h-3.5" />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            <AuditLogDrawer user={auditUser} onClose={() => setAuditUser(null)} />
        </div>
    );
}
