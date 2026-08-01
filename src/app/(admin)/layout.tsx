'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/useAuthStore';
import AdminHeader from '@/components/admin/AdminHeader';
import AdminSidebar from '@/components/admin/AdminSidebar';
import Spinner from '@/components/ui/Spinner';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    const router = useRouter();
    const { user, isAuthenticated } = useAuthStore();
    const isAuthorizedAdmin = isAuthenticated && user?.role === 'ADMIN';

    useEffect(() => {
        if (!isAuthenticated) {
            router.replace('/admin/login');
        } else if (user?.role !== 'ADMIN') {
            router.replace('/');
        }
    }, [isAuthenticated, user, router]);

    if (!isAuthorizedAdmin) {
        return (
            <div className="min-h-screen grid place-items-center bg-surface">
                <Spinner />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-surface text-ink flex flex-col antialiased">
            <AdminHeader />
            <div className="flex-1 flex flex-col md:flex-row">
                <AdminSidebar />
                <main className="flex-1 p-6 md:p-8 bg-surface overflow-y-auto">
                    {children}
                </main>
            </div>
        </div>
    );
}
