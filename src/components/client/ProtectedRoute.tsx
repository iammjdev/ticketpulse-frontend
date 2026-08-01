'use client';

import React, { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuthStore } from '@/store/useAuthStore';
import Spinner from '@/components/ui/Spinner';

/** Wrap any client page with this to require authentication. Redirects to
 * `/login?redirect=<path>` when the session is missing, and holds off rendering
 * children until auth is confirmed — avoids a flash of protected content before
 * the redirect fires. */
export default function ProtectedRoute({ children }: { children: React.ReactNode }) {
    const router = useRouter();
    const pathname = usePathname();
    const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

    useEffect(() => {
        if (!isAuthenticated) {
            router.replace(`/login?redirect=${encodeURIComponent(pathname)}`);
        }
    }, [isAuthenticated, pathname, router]);

    if (!isAuthenticated) {
        return (
            <main className="min-h-[60vh] grid place-items-center bg-surface">
                <Spinner />
            </main>
        );
    }

    return <>{children}</>;
}
