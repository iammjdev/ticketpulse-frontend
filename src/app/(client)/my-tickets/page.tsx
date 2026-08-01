'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuthStore } from '@/store/useAuthStore';
import { getMyOrders, resendTicketEmail, ApiError, type OrderRecord } from '@/lib/api';
import { useDictionary } from '@/store/useLanguageStore';
import ProtectedRoute from '@/components/client/ProtectedRoute';
import TicketPassCard, { type ResendState } from '@/components/client/TicketPassCard';
import {
    ArrowLeft,
    ShieldCheck,
    Download,
    Loader2,
    TicketX,
} from 'lucide-react';

const IDLE_RESEND_STATE: ResendState = { loading: false, error: null, success: false, cooldownUntil: 0 };

function MyTicketsContent() {
    const { user } = useAuthStore();
    const { t } = useDictionary();

    const [orders, setOrders] = useState<OrderRecord[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [loadError, setLoadError] = useState<string | null>(null);
    const [resendStates, setResendStates] = useState<Record<string, ResendState>>({});

    const handleResend = async (orderId: string) => {
        setResendStates((prev) => ({
            ...prev,
            [orderId]: { ...IDLE_RESEND_STATE, ...prev[orderId], loading: true, error: null, success: false },
        }));
        try {
            await resendTicketEmail(orderId);
            setResendStates((prev) => ({
                ...prev,
                [orderId]: { loading: false, error: null, success: true, cooldownUntil: Date.now() + 60_000 },
            }));
        } catch (err) {
            const message = err instanceof ApiError ? err.message : 'Failed to resend e-ticket email';
            setResendStates((prev) => ({
                ...prev,
                [orderId]: { ...IDLE_RESEND_STATE, ...prev[orderId], loading: false, error: message, success: false },
            }));
        }
    };

    // Anti-Screenshot Dynamic Rotating QR Code Security Simulation (Refreshes every 30s)
    const [countdown, setCountdown] = useState(30);

    useEffect(() => {
        const timer = setInterval(() => {
            setCountdown((prev) => (prev <= 1 ? 30 : prev - 1));
        }, 1000);
        return () => clearInterval(timer);
    }, []);

    useEffect(() => {
        let cancelled = false;
        (async () => {
            try {
                const res = await getMyOrders();
                if (!cancelled) setOrders(res.orders);
            } catch {
                if (!cancelled) setLoadError('Failed to load your order history.');
            } finally {
                if (!cancelled) setIsLoading(false);
            }
        })();
        return () => {
            cancelled = true;
        };
    }, []);

    if (!user) return null; // ProtectedRoute redirects before this renders

    return (
        <main className="min-h-screen bg-surface text-ink p-4 sm:p-8 flex flex-col items-center">
            <div className="max-w-md w-full space-y-6">
                {/* Navigation Bar */}
                <div className="flex items-center justify-between border-b border-line pb-4">
                    <Link
                        href="/"
                        className="flex items-center space-x-2 text-xs font-semibold text-muted hover:text-ink transition"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        <span>{t.tickets.backToEvents}</span>
                    </Link>
                    <div className="flex items-center space-x-1.5 text-xs text-success font-mono">
                        <ShieldCheck className="w-4 h-4" />
                        <span>{t.tickets.verifiedPass}</span>
                    </div>
                </div>

                {isLoading && (
                    <div className="py-16 grid place-items-center">
                        <Loader2 className="h-6 w-6 text-primary animate-spin" />
                    </div>
                )}

                {!isLoading && loadError && (
                    <div className="p-4 rounded-xl bg-danger/10 border border-danger/30 text-danger text-xs text-center">
                        {loadError}
                    </div>
                )}

                {!isLoading && !loadError && orders.length === 0 && (
                    <div className="py-16 flex flex-col items-center gap-3 text-center">
                        <TicketX className="h-10 w-10 text-muted" />
                        <p className="text-sm font-semibold text-ink">{t.tickets.noActiveTicket}</p>
                        <Link href="/" className="text-xs font-semibold text-primary hover:text-primary-dark">
                            {t.tickets.backToEvents}
                        </Link>
                    </div>
                )}

                {!isLoading && !loadError && orders.length > 0 && (
                    <div className="space-y-6">
                        {orders.map((order) => (
                            <TicketPassCard
                                key={order.id}
                                order={order}
                                countdown={countdown}
                                resendState={resendStates[order.id] ?? IDLE_RESEND_STATE}
                                onResend={handleResend}
                            />
                        ))}
                    </div>
                )}

                {!isLoading && orders.length > 0 && (
                    <button
                        onClick={() => alert('E-Ticket downloaded as PDF/Wallet Pass')}
                        className="w-full py-3.5 bg-surface-alt hover:bg-line/40 border border-line text-ink font-bold rounded-xl text-xs transition flex items-center justify-center space-x-2"
                    >
                        <Download className="w-4 h-4" />
                        <span>{t.tickets.saveToWallet}</span>
                    </button>
                )}
            </div>
        </main>
    );
}

export default function MyTicketsPage() {
    return (
        <ProtectedRoute>
            <MyTicketsContent />
        </ProtectedRoute>
    );
}
