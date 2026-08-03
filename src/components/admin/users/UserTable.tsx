'use client';

import React, { useMemo, useState } from 'react';
import { Search, Users, ShieldCheck, ShieldOff, History, CheckCircle2, XCircle, UserPlus, Pencil, Trash2, AlertCircle, KeyRound } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useDictionary } from '@/store/useLanguageStore';
import { toast } from '@/store/useToastStore';
import { adminTriggerPasswordReset, ApiError } from '@/lib/api';
import type { Dictionary } from '@/lib/i18n/dictionary';
import Badge, { type BadgeTone } from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import ConfirmationModal from '@/components/ui/ConfirmationModal';
import MoreActionsDropdown from '@/components/ui/MoreActionsDropdown';
import { ADMIN_USER_ROLES } from '@/types/adminUsers';
import type { AdminUserRole, AdminUserRow } from '@/types/adminUsers';

const ROLE_TONE: Record<AdminUserRole, BadgeTone> = {
    ADMIN: 'danger',
    GATE_STAFF: 'gold',
    USER: 'neutral',
};

const ROLE_LABEL_KEY: Record<AdminUserRole, keyof Dictionary['admin']['users']> = {
    ADMIN: 'roleAdmin',
    GATE_STAFF: 'roleStaffScanner',
    USER: 'roleUser',
};

const ROLE_TAB_KEYS: (AdminUserRole | 'ALL')[] = ['ALL', 'USER', 'GATE_STAFF', 'ADMIN'];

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
    const { t } = useDictionary();
    return (
        <Modal open={!!user} onClose={onClose} variant="drawer" title={user ? `${user.fullName} — ${t.admin.users.auditLog}` : ''} labelledBy="user-audit-title">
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
                        <div className="text-[10px] uppercase tracking-wide text-muted mb-2">{t.admin.users.auditLog}</div>
                        {user.loginHistory.length === 0 && (
                            <p className="text-muted">No login history available.</p>
                        )}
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

interface CreateUserInput {
    fullName: string;
    email: string;
    password: string;
    role: AdminUserRole;
}

function CreateUserModal({
    open,
    onClose,
    onSubmit,
}: {
    open: boolean;
    onClose: () => void;
    onSubmit: (input: CreateUserInput) => Promise<string | null>;
}) {
    const { t } = useDictionary();
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState<AdminUserRole>('USER');
    const [error, setError] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);

    const handleClose = () => {
        if (submitting) return;
        setFullName('');
        setEmail('');
        setPassword('');
        setRole('USER');
        setError(null);
        onClose();
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        setError(null);
        const failure = await onSubmit({ fullName, email, password, role });
        setSubmitting(false);
        if (failure) {
            setError(failure);
            return;
        }
        handleClose();
    };

    return (
        <Modal open={open} onClose={handleClose} labelledBy="create-user-title" title="Create User" description="Pre-verified staff/admin account — no OTP flow." icon={<UserPlus className="h-5 w-5" />}>
            <form onSubmit={handleSubmit} className="space-y-3">
                {error && (
                    <div role="alert" className="flex items-center gap-2 rounded-xl bg-danger/10 border border-danger/30 text-danger text-xs px-3 py-2">
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                        <span>{error}</span>
                    </div>
                )}
                <label className="block space-y-1">
                    <span className="text-xs font-semibold text-ink">Full name</span>
                    <input
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-primary/30"
                    />
                </label>
                <label className="block space-y-1">
                    <span className="text-xs font-semibold text-ink">Email</span>
                    <input
                        required
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-primary/30"
                    />
                </label>
                <label className="block space-y-1">
                    <span className="text-xs font-semibold text-ink">Password</span>
                    <input
                        required
                        type="password"
                        minLength={8}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="At least 8 characters"
                        className="w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/30"
                    />
                </label>
                <label className="block space-y-1">
                    <span className="text-xs font-semibold text-ink">Role</span>
                    <select
                        value={role}
                        onChange={(e) => setRole(e.target.value as AdminUserRole)}
                        className="w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-primary/30"
                    >
                        {ADMIN_USER_ROLES.map((r) => (
                            <option key={r} value={r}>
                                {t.admin.users[ROLE_LABEL_KEY[r]]}
                            </option>
                        ))}
                    </select>
                </label>
                <Button type="submit" className="w-full" isLoading={submitting}>
                    Create User
                </Button>
            </form>
        </Modal>
    );
}

interface EditUserInput {
    fullName: string;
    email: string;
    role: AdminUserRole;
    isSuspended: boolean;
}

function EditUserDrawer({
    user,
    onClose,
    onSubmit,
}: {
    user: AdminUserRow | null;
    onClose: () => void;
    onSubmit: (userId: string, input: EditUserInput) => Promise<string | null>;
}) {
    const { t } = useDictionary();
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [role, setRole] = useState<AdminUserRole>('USER');
    const [isSuspended, setIsSuspended] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const [syncedUser, setSyncedUser] = useState(user);

    // Sync local form state whenever a different user is opened for editing.
    if (user !== syncedUser) {
        setSyncedUser(user);
        setFullName(user?.fullName ?? '');
        setEmail(user?.email ?? '');
        setRole(user?.role ?? 'USER');
        setIsSuspended(user?.status === 'SUSPENDED');
        setError(null);
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user) return;
        setSubmitting(true);
        setError(null);
        const failure = await onSubmit(user.id, { fullName, email, role, isSuspended });
        setSubmitting(false);
        if (failure) {
            setError(failure);
            return;
        }
        onClose();
    };

    return (
        <Modal open={!!user} onClose={onClose} variant="drawer" labelledBy="edit-user-title" title={user ? `Edit — ${user.fullName}` : ''}>
            {user && (
                <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-3">
                    {error && (
                        <div role="alert" className="flex items-center gap-2 rounded-xl bg-danger/10 border border-danger/30 text-danger text-xs px-3 py-2">
                            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                            <span>{error}</span>
                        </div>
                    )}
                    <label className="block space-y-1">
                        <span className="text-xs font-semibold text-ink">Full name</span>
                        <input
                            required
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            className="w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-primary/30"
                        />
                    </label>
                    <label className="block space-y-1">
                        <span className="text-xs font-semibold text-ink">Email</span>
                        <input
                            required
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-primary/30"
                        />
                    </label>
                    <label className="block space-y-1">
                        <span className="text-xs font-semibold text-ink">Role</span>
                        <select
                            value={role}
                            onChange={(e) => setRole(e.target.value as AdminUserRole)}
                            className="w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-primary/30"
                        >
                            {ADMIN_USER_ROLES.map((r) => (
                                <option key={r} value={r}>
                                    {t.admin.users[ROLE_LABEL_KEY[r]]}
                                </option>
                            ))}
                        </select>
                    </label>
                    <label className="flex items-center gap-2 pt-1">
                        <input type="checkbox" checked={isSuspended} onChange={(e) => setIsSuspended(e.target.checked)} className="h-4 w-4 rounded border-line accent-danger" />
                        <span className="text-xs font-semibold text-ink">Account suspended</span>
                    </label>
                    <Button type="submit" className="w-full" isLoading={submitting}>
                        Save Changes
                    </Button>
                </form>
            )}
        </Modal>
    );
}

interface UserTableProps {
    users: AdminUserRow[] | null;
    onRoleChange: (userId: string, role: AdminUserRole) => void;
    onStatusToggle: (userId: string) => void;
    onCreateUser: (input: CreateUserInput) => Promise<string | null>;
    onEditUser: (userId: string, input: EditUserInput) => Promise<string | null>;
    onDeleteUser: (userId: string) => Promise<string | null>;
}

export default function UserTable({ users, onRoleChange, onStatusToggle, onCreateUser, onEditUser, onDeleteUser }: UserTableProps) {
    const { t } = useDictionary();
    const [roleFilter, setRoleFilter] = useState<AdminUserRole | 'ALL'>('ALL');
    const [search, setSearch] = useState('');
    const [auditUser, setAuditUser] = useState<AdminUserRow | null>(null);
    const [editingUser, setEditingUser] = useState<AdminUserRow | null>(null);
    const [createOpen, setCreateOpen] = useState(false);
    const [deleteError, setDeleteError] = useState<string | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<AdminUserRow | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const [statusToggleTarget, setStatusToggleTarget] = useState<AdminUserRow | null>(null);
    const [roleChangeTarget, setRoleChangeTarget] = useState<{ user: AdminUserRow; role: AdminUserRole } | null>(null);
    const [resetTarget, setResetTarget] = useState<AdminUserRow | null>(null);
    const [isSendingReset, setIsSendingReset] = useState(false);

    const filtered = useMemo(() => {
        if (!users) return [];
        const q = search.trim().toLowerCase();
        return users.filter((user) => {
            if (roleFilter !== 'ALL' && user.role !== roleFilter) return false;
            if (!q) return true;
            return user.fullName.toLowerCase().includes(q) || user.email.toLowerCase().includes(q);
        });
    }, [users, roleFilter, search]);

    const confirmDelete = async () => {
        if (!deleteTarget) return;
        setIsDeleting(true);
        setDeleteError(null);
        const failure = await onDeleteUser(deleteTarget.id);
        setIsDeleting(false);
        if (failure) setDeleteError(failure);
        setDeleteTarget(null);
    };

    const confirmStatusToggle = () => {
        if (!statusToggleTarget) return;
        onStatusToggle(statusToggleTarget.id);
        setStatusToggleTarget(null);
    };

    const confirmRoleChange = () => {
        if (!roleChangeTarget) return;
        onRoleChange(roleChangeTarget.user.id, roleChangeTarget.role);
        setRoleChangeTarget(null);
    };

    const confirmSendReset = async () => {
        if (!resetTarget) return;
        setIsSendingReset(true);
        try {
            await adminTriggerPasswordReset(resetTarget.id);
            toast.success(`Password reset email queued for ${resetTarget.email}.`);
        } catch (err) {
            toast.error(err instanceof ApiError ? err.message : 'Failed to send password reset email.');
        } finally {
            setIsSendingReset(false);
            setResetTarget(null);
        }
    };

    return (
        <div className="rounded-3xl border border-line bg-surface-alt p-6 shadow-2xl space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="flex items-center gap-2 text-xs font-bold text-ink">
                    <Users className="h-4 w-4 text-primary" />
                    <span>All Users</span>
                    {users && <span className="font-mono font-normal text-muted">({filtered.length})</span>}
                </h3>
                <div className="flex items-center gap-2">
                    <div className="relative">
                        <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
                        <input
                            type="search"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder={`${t.admin.common.search}…`}
                            className="w-56 rounded-lg border border-line bg-surface py-1.5 pl-8 pr-3 text-xs text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/40"
                        />
                    </div>
                    <Button className="text-xs px-3 py-1.5" onClick={() => setCreateOpen(true)}>
                        <UserPlus className="h-3.5 w-3.5" />
                        Create User
                    </Button>
                </div>
            </div>

            <div role="tablist" aria-label="Filter by role" className="flex flex-wrap gap-1.5">
                {ROLE_TAB_KEYS.map((key) => (
                    <button
                        key={key}
                        type="button"
                        role="tab"
                        aria-selected={roleFilter === key}
                        onClick={() => setRoleFilter(key)}
                        className={cn(
                            'rounded-lg px-2.5 py-1 text-[11px] font-semibold transition border',
                            roleFilter === key ? 'bg-primary text-white border-primary' : 'border-line bg-surface text-muted hover:text-ink'
                        )}
                    >
                        {key === 'ALL' ? t.admin.common.allStatuses : t.admin.users[ROLE_LABEL_KEY[key]]}
                    </button>
                ))}
            </div>

            {deleteError && (
                <div role="alert" className="flex items-center gap-2 rounded-xl bg-danger/10 border border-danger/30 text-danger text-xs px-3 py-2">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    <span>{deleteError}</span>
                </div>
            )}

            {!users ? (
                <div className="space-y-2">
                    {Array.from({ length: 6 }).map((_, i) => (
                        <div key={i} className="tp-shimmer h-12 rounded-lg border border-line bg-surface" />
                    ))}
                </div>
            ) : filtered.length === 0 ? (
                <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-line py-10 text-center">
                    <Users className="h-6 w-6 text-muted" />
                    <p className="text-xs text-muted">{t.admin.common.noResults}</p>
                </div>
            ) : (
                <div className="overflow-x-auto rounded-xl border border-line">
                    <table className="w-full min-w-[760px] text-left text-xs">
                        <thead className="bg-surface text-[10px] uppercase tracking-wide text-muted">
                            <tr>
                                <th className="px-3 py-2 font-semibold">{t.admin.users.columnUser}</th>
                                <th className="px-3 py-2 font-semibold">{t.admin.users.columnTier}</th>
                                <th className="px-3 py-2 font-semibold">{t.admin.users.columnRole}</th>
                                <th className="px-3 py-2 font-semibold">{t.admin.users.columnStatus}</th>
                                <th className="px-3 py-2 font-semibold">{t.admin.users.columnLastLogin}</th>
                                <th className="px-3 py-2 font-semibold text-right">{t.admin.common.actions}</th>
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
                                            onChange={(e) => {
                                                const role = e.target.value as AdminUserRole;
                                                if (role !== user.role) setRoleChangeTarget({ user, role });
                                            }}
                                            className={cn(
                                                'rounded-lg border bg-surface px-2 py-1 text-[11px] font-bold focus:outline-none focus:ring-2 focus:ring-primary/30',
                                                ROLE_TONE[user.role] === 'danger' ? 'border-danger/30 text-danger' : ROLE_TONE[user.role] === 'gold' ? 'border-gold/30 text-gold' : 'border-line text-ink'
                                            )}
                                        >
                                            {ADMIN_USER_ROLES.map((role) => (
                                                <option key={role} value={role}>
                                                    {t.admin.users[ROLE_LABEL_KEY[role]]}
                                                </option>
                                            ))}
                                        </select>
                                    </td>
                                    <td className="px-3 py-2.5">
                                        <button
                                            type="button"
                                            onClick={() => setStatusToggleTarget(user)}
                                            className={cn(
                                                'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide border transition',
                                                user.status === 'ACTIVE'
                                                    ? 'bg-success/15 text-success border-success/30 hover:bg-success/25'
                                                    : 'bg-danger/15 text-danger border-danger/30 hover:bg-danger/25'
                                            )}
                                        >
                                            {user.status === 'ACTIVE' ? <ShieldCheck className="w-3 h-3" /> : <ShieldOff className="w-3 h-3" />}
                                            {user.status === 'ACTIVE' ? t.admin.users.statusActive : t.admin.users.statusSuspended}
                                        </button>
                                    </td>
                                    <td className="px-3 py-2.5 font-mono text-muted whitespace-nowrap">{formatDate(user.lastLoginAt)}</td>
                                    <td className="px-3 py-2.5">
                                        <div className="flex justify-end">
                                            <MoreActionsDropdown
                                                ariaLabel={`Actions for ${user.fullName}`}
                                                items={[
                                                    { label: t.admin.users.auditLog, icon: <History />, onClick: () => setAuditUser(user) },
                                                    { label: 'Edit user', icon: <Pencil />, onClick: () => setEditingUser(user) },
                                                    { label: 'Send Password Reset Email', icon: <KeyRound />, onClick: () => setResetTarget(user) },
                                                    { label: 'Delete user', icon: <Trash2 />, tone: 'danger', onClick: () => setDeleteTarget(user) },
                                                ]}
                                            />
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            <AuditLogDrawer user={auditUser} onClose={() => setAuditUser(null)} />
            <CreateUserModal open={createOpen} onClose={() => setCreateOpen(false)} onSubmit={onCreateUser} />
            <EditUserDrawer user={editingUser} onClose={() => setEditingUser(null)} onSubmit={onEditUser} />

            <ConfirmationModal
                isOpen={!!deleteTarget}
                onClose={() => setDeleteTarget(null)}
                onConfirm={confirmDelete}
                title={`Delete ${deleteTarget?.fullName ?? ''}?`}
                description="Their order and login history is kept, but they will no longer be able to log in."
                confirmText="Delete User"
                variant="danger"
                isLoading={isDeleting}
            />

            <ConfirmationModal
                isOpen={!!statusToggleTarget}
                onClose={() => setStatusToggleTarget(null)}
                onConfirm={confirmStatusToggle}
                title={`${statusToggleTarget?.status === 'ACTIVE' ? 'Suspend' : 'Reactivate'} ${statusToggleTarget?.fullName ?? ''}?`}
                description={
                    statusToggleTarget?.status === 'ACTIVE'
                        ? 'They will be immediately signed out and unable to log back in until reactivated.'
                        : 'They will regain full account access immediately.'
                }
                confirmText={statusToggleTarget?.status === 'ACTIVE' ? 'Suspend Account' : 'Reactivate Account'}
                variant="warning"
            />

            <ConfirmationModal
                isOpen={!!roleChangeTarget}
                onClose={() => setRoleChangeTarget(null)}
                onConfirm={confirmRoleChange}
                title={`Change ${roleChangeTarget?.user.fullName ?? ''}'s role?`}
                description={
                    roleChangeTarget
                        ? `This grants ${roleChangeTarget.user.fullName} ${t.admin.users[ROLE_LABEL_KEY[roleChangeTarget.role]]} permissions.`
                        : undefined
                }
                confirmText="Change Role"
                variant="warning"
            />

            <ConfirmationModal
                isOpen={!!resetTarget}
                onClose={() => setResetTarget(null)}
                onConfirm={confirmSendReset}
                title={`Send password reset link to ${resetTarget?.email ?? ''}?`}
                description="They'll receive an email with a reset reference code valid for 15 minutes."
                confirmText="Send Reset Email"
                variant="info"
                isLoading={isSendingReset}
            />
        </div>
    );
}
