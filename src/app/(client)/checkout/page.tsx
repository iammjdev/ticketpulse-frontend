'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { useQueueStore } from '@/store/useQueueStore';
import ProtectedRoute from '@/components/client/ProtectedRoute';

/** Legacy entry point (pre-dynamic-route checkout). Bounces to the order-scoped page when a
 * reservation is still in memory, otherwise back home — keeps old links/back-button state
 * from dead-ending on a page with no order to show. */
function CheckoutRedirect() {
    const router = useRouter();
    const { orderId } = useQueueStore();

    useEffect(() => {
        router.replace(orderId ? `/checkout/${orderId}` : '/');
    }, [orderId, router]);

    return (
        <main className="min-h-screen bg-surface grid place-items-center">
            <Loader2 className="h-6 w-6 text-primary animate-spin" />
        </main>
    );
}

export default function CheckoutPage() {
    return (
        <ProtectedRoute>
            <CheckoutRedirect />
        </ProtectedRoute>
    );
}
