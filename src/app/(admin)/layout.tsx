'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/useAuthStore';
import { useIsClient } from '@/hooks/useIsClient';
import AdminHeader from '@/components/admin/AdminHeader';
import AdminSidebar from '@/components/admin/AdminSidebar';
import Spinner from '@/components/ui/Spinner';
import ToastViewport from '@/components/ui/ToastViewport';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    const router = useRouter();
    const { user, isAuthenticated } = useAuthStore();
    const isAuthorizedAdmin = isAuthenticated && user?.role === 'ADMIN';

    // useAuthStore reads localStorage synchronously at store init, so on the client it can
    // already report the real auth state on the very first hydration pass while the server
    // (no localStorage) always rendered the spinner branch. Gating on `mounted` — false on
    // both the server render and the client's first hydration render — keeps that first paint
    // identical; the branch only flips once we're safely past hydration.
    const mounted = useIsClient();

    useEffect(() => {
        if (!isAuthenticated) {
            router.replace('/admin/login');
        } else if (user?.role !== 'ADMIN') {
            router.replace('/');
        }
    }, [isAuthenticated, user, router]);

    if (!mounted || !isAuthorizedAdmin) {
        return (
            <div className="min-h-screen grid place-items-center bg-surface">
                <Spinner />
            </div>
        );
    }

    return (
        <div className="min-h-screen md:h-dvh md:overflow-hidden bg-surface text-ink flex flex-col antialiased">
            <ToastViewport />
            <AdminHeader />
            <div className="flex-1 flex flex-col md:flex-row md:min-h-0">
                <AdminSidebar />
                <main className="flex-1 p-6 md:p-8 bg-surface overflow-y-auto">
                    {children}
                </main>
            </div>
        </div>
    );
}
