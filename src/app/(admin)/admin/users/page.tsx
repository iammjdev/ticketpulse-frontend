'use client';

import React, { useEffect, useState } from 'react';
import { fetchAdminUsers, updateAdminUserRole, type AdminUserRecord } from '@/lib/api';
import { getAdminUsers } from '@/lib/admin/usersData';
import { useDictionary } from '@/store/useLanguageStore';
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
        lastLoginAt: null,
        totalOrders: 0,
        loginHistory: [],
    };
}

export default function AdminUsersPage() {
    const { t } = useDictionary();
    const [users, setUsers] = useState<AdminUserRow[] | null>(null);
    const [isLive, setIsLive] = useState(false);

    useEffect(() => {
        (async () => {
            try {
                const res = await fetchAdminUsers({ limit: 100 });
                setUsers(res.users.map(fromAdminUserRecord));
                setIsLive(true);
            } catch {
                const mock = await getAdminUsers();
                setUsers(mock);
                setIsLive(false);
            }
        })();
    }, []);

    const handleRoleChange = async (userId: string, role: AdminUserRole) => {
        if (!isLive) {
            setUsers((prev) => prev?.map((u) => (u.id === userId ? { ...u, role } : u)) ?? prev);
            return;
        }
        try {
            const res = await updateAdminUserRole(userId, { role });
            setUsers((prev) => prev?.map((u) => (u.id === userId ? fromAdminUserRecord(res.user) : u)) ?? prev);
        } catch {
            // Leave the row unchanged — the select will simply revert to its bound value.
        }
    };

    const handleStatusToggle = async (userId: string) => {
        const current = users?.find((u) => u.id === userId);
        if (!current) return;
        const nextStatus = current.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';

        if (!isLive) {
            setUsers((prev) => prev?.map((u) => (u.id === userId ? { ...u, status: nextStatus } : u)) ?? prev);
            return;
        }
        try {
            const res = await updateAdminUserRole(userId, { status: nextStatus });
            setUsers((prev) => prev?.map((u) => (u.id === userId ? fromAdminUserRecord(res.user) : u)) ?? prev);
        } catch {
            // Leave the row unchanged on failure.
        }
    };

    return (
        <div className="space-y-8 max-w-6xl mx-auto">
            <div>
                <h1 className="text-2xl font-black text-ink tracking-tight">{t.admin.users.title}</h1>
                <p className="text-xs text-muted">{t.admin.users.subtitle}</p>
            </div>

            <UserTable users={users} onRoleChange={handleRoleChange} onStatusToggle={handleStatusToggle} />
        </div>
    );
}
