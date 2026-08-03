'use client';

import React, { useEffect, useState } from 'react';
import {
    fetchAdminUsers,
    updateAdminUserRole,
    createAdminUser,
    editAdminUser,
    deleteAdminUser,
    ApiError,
    type AdminUserRecord,
} from '@/lib/api';
import { useDictionary } from '@/store/useLanguageStore';
import { toast } from '@/store/useToastStore';
import type { AdminUserRole, AdminUserRow } from '@/types/adminUsers';
import UserTable from '@/components/admin/users/UserTable';

function fromAdminUserRecord(u: AdminUserRecord): AdminUserRow {
    return {
        id: u.id,
        fullName: u.full_name || u.email,
        email: u.email,
        role: u.role,
        status: u.is_suspended ? 'SUSPENDED' : 'ACTIVE',
        memberTier: u.member_tier,
        createdAt: u.created_at,
        lastLoginAt: u.last_login_at,
        totalOrders: u.order_count,
        loginHistory: u.login_events.map((ev) => ({
            id: ev.id,
            timestamp: ev.created_at,
            ipAddress: ev.ip_address,
            device: ev.user_agent,
            success: ev.success,
        })),
    };
}

function errorMessage(err: unknown, fallback: string): string {
    return err instanceof ApiError ? err.message : fallback;
}

export default function AdminUsersPage() {
    const { t } = useDictionary();
    const [users, setUsers] = useState<AdminUserRow[] | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        (async () => {
            try {
                const res = await fetchAdminUsers({ limit: 100 });
                setUsers(res.users.map(fromAdminUserRecord));
                setError(null);
            } catch {
                setUsers([]);
                setError('Failed to load users. Check that the backend API is running.');
            }
        })();
    }, []);

    const handleRoleChange = async (userId: string, role: AdminUserRole) => {
        try {
            const res = await updateAdminUserRole(userId, { role });
            setUsers((prev) => prev?.map((u) => (u.id === userId ? fromAdminUserRecord(res.user) : u)) ?? prev);
            toast.success(`Role updated to ${role}.`);
        } catch (err) {
            // Leave the row unchanged — the select will simply revert to its bound value.
            toast.error(errorMessage(err, 'Failed to update role.'));
        }
    };

    const handleStatusToggle = async (userId: string) => {
        const current = users?.find((u) => u.id === userId);
        if (!current) return;
        const nextStatus = current.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';

        try {
            const res = await updateAdminUserRole(userId, { status: nextStatus });
            setUsers((prev) => prev?.map((u) => (u.id === userId ? fromAdminUserRecord(res.user) : u)) ?? prev);
            toast.success(nextStatus === 'SUSPENDED' ? 'Account suspended.' : 'Account reactivated.');
        } catch (err) {
            // Leave the row unchanged on failure.
            toast.error(errorMessage(err, 'Failed to update status.'));
        }
    };

    const handleCreateUser = async (input: { fullName: string; email: string; password: string; role: AdminUserRole }) => {
        try {
            const res = await createAdminUser({ full_name: input.fullName, email: input.email, password: input.password, role: input.role });
            setUsers((prev) => (prev ? [fromAdminUserRecord(res.user), ...prev] : prev));
            toast.success(`User "${input.fullName || input.email}" created.`);
            return null;
        } catch (err) {
            const message = errorMessage(err, 'Failed to create user.');
            toast.error(message);
            return message;
        }
    };

    const handleEditUser = async (userId: string, input: { fullName: string; email: string; role: AdminUserRole; isSuspended: boolean }) => {
        try {
            const res = await editAdminUser(userId, { full_name: input.fullName, email: input.email, role: input.role, is_suspended: input.isSuspended });
            setUsers((prev) => prev?.map((u) => (u.id === userId ? fromAdminUserRecord(res.user) : u)) ?? prev);
            toast.success('User updated.');
            return null;
        } catch (err) {
            const message = errorMessage(err, 'Failed to update user.');
            toast.error(message);
            return message;
        }
    };

    const handleDeleteUser = async (userId: string) => {
        try {
            await deleteAdminUser(userId);
            setUsers((prev) => prev?.filter((u) => u.id !== userId) ?? prev);
            toast.success('User deleted.');
            return null;
        } catch (err) {
            const message = errorMessage(err, 'Failed to delete user.');
            toast.error(message);
            return message;
        }
    };

    return (
        <div className="space-y-8 max-w-6xl mx-auto">
            <div>
                <h1 className="text-2xl font-black text-ink tracking-tight">{t.admin.users.title}</h1>
                <p className="text-xs text-muted">{t.admin.users.subtitle}</p>
            </div>

            {error && (
                <div role="alert" className="p-4 rounded-2xl bg-danger/10 border border-danger/30 text-danger text-sm font-semibold">
                    {error}
                </div>
            )}

            <UserTable
                users={users}
                onRoleChange={handleRoleChange}
                onStatusToggle={handleStatusToggle}
                onCreateUser={handleCreateUser}
                onEditUser={handleEditUser}
                onDeleteUser={handleDeleteUser}
            />
        </div>
    );
}
