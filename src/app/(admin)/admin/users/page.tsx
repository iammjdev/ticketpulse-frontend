'use client';

import React, { useEffect, useState } from 'react';
import { getAdminUsers } from '@/lib/admin/usersData';
import type { AdminUserRow } from '@/types/adminUsers';
import UserTable from '@/components/admin/users/UserTable';

export default function AdminUsersPage() {
    const [users, setUsers] = useState<AdminUserRow[] | null>(null);

    useEffect(() => {
        getAdminUsers().then(setUsers);
    }, []);

    return (
        <div className="space-y-8 max-w-6xl mx-auto">
            <div>
                <h1 className="text-2xl font-black text-ink tracking-tight">User &amp; RBAC Management</h1>
                <p className="text-xs text-muted">Manage roles, account status, and login audit trails</p>
            </div>

            <UserTable users={users} onUsersChange={setUsers} />
        </div>
    );
}
