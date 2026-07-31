'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { QRCodeSVG } from 'qrcode.react';
import { useAuthStore } from '@/store/useAuthStore';
import { getMyOrders, buildTicketQRPayload, type OrderRecord } from '@/lib/api';
import { formatTHB } from '@/lib/events';
import { useDictionary } from '@/store/useLanguageStore';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import {
    Ticket,
    RefreshCw,
    ArrowLeft,
    Calendar,
    MapPin,
    ShieldCheck,
    Download,
    Loader2,
    TicketX
} from 'lucide-react';

const STATUS_BADGE_CLASS: Record<OrderRecord['status'], string> = {
    PENDING: 'bg-gold/15 text-gold border-gold/30',
    COMPLETED: 'bg-success/15 text-success border-success/30',
    CHECKED_IN: 'bg-line/50 text-muted border-line',
    CANCELLED: 'bg-danger/15 text-danger border-danger/30',
    EXPIRED: 'bg-line/40 text-muted border-line',
};

const STATUS_LABEL: Record<OrderRecord['status'], string> = {
    PENDING: 'PENDING',
    COMPLETED: 'PAID',
    CHECKED_IN: 'CHECKED IN',
    CANCELLED: 'CANCELLED',
    EXPIRED: 'EXPIRED',
};

const STATUS_DESCRIPTION: Record<OrderRecord['status'], string> = {
    PENDING: 'Payment processing',
    COMPLETED: 'Ready for Event',
    CHECKED_IN: 'Used / Checked-in',
    CANCELLED: 'Invalid / Cancelled',
    EXPIRED: 'Expired',
};

function OrderCard({ order, countdown }: { order: OrderRecord; countdown: number }) {
    const { t } = useDictionary();
    const eventDate = new Date(order.event_date);

    // Rotates the QR payload's `ts` field every 30s (anti-screenshot) without calling
    // Date.now() during render.
    const [tsBucket, setTsBucket] = useState(() => Math.floor(Date.now() / 30000));
    useEffect(() => {
        const timer = setInterval(() => setTsBucket(Math.floor(Date.now() / 30000)), 1000);
        return () => clearInterval(timer);
    }, []);

    return (
        <div className="bg-surface-alt border border-line rounded-3xl overflow-hidden shadow-2xl">
            {/* Ticket Header Banner */}
            <div className="bg-gradient-to-r from-accent to-primary p-6 text-white space-y-2">
                <div className="flex justify-between items-center">
                    <span className="text-[10px] uppercase font-bold tracking-widest bg-white/15 backdrop-blur-md px-2.5 py-1 rounded-full border border-white/20">
                        {t.tickets.officialEntryPass}
                    </span>
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-white/15 border border-white/20">
                        {STATUS_LABEL[order.status]}
                    </span>
                </div>

                <h1 className="text-xl font-black tracking-tight pt-1">{order.event_title}</h1>
                <p className="text-xs opacity-90 font-medium">{order.venue_name}</p>
            </div>

            {/* Ticket Body Details */}
            <div className="p-6 space-y-6 bg-surface">
                <div className="flex items-center gap-2">
                    <span className={`inline-flex items-center gap-1.5 text-[10px] font-bold px-2.5 py-1 rounded-full border ${STATUS_BADGE_CLASS[order.status]}`}>
                        {STATUS_LABEL[order.status]}
                    </span>
                    <span className="text-[10px] text-muted font-medium">{STATUS_DESCRIPTION[order.status]}</span>
                </div>
                {order.status === 'COMPLETED' && (
                    <div className="bg-surface-alt border border-line p-6 rounded-2xl text-center space-y-4 shadow-inner relative">
                        <div className="w-44 h-44 mx-auto bg-white p-3 rounded-2xl flex flex-col items-center justify-center shadow-lg relative">
                            <QRCodeSVG
                                value={JSON.stringify(buildTicketQRPayload(order, tsBucket))}
                                size={152}
                                level="M"
                            />
                        </div>
                        <div className="inline-flex items-center space-x-1.5 bg-surface px-3 py-1.5 rounded-full border border-line text-[10px] font-mono text-primary">
                            <RefreshCw className="w-3 h-3 animate-spin" />
                            <span>{t.tickets.refreshIn}: <strong className="text-ink">{countdown}s</strong></span>
                        </div>
                        <p className="text-[10px] text-muted">{t.tickets.antiScreenshot}</p>
                    </div>
                )}
                {(order.status === 'CANCELLED' || order.status === 'EXPIRED') && (
                    <div className="bg-danger/10 border border-danger/30 p-6 rounded-2xl text-center space-y-2">
                        <TicketX className="w-10 h-10 text-danger mx-auto" />
                        <p className="text-xs font-bold text-danger">{STATUS_DESCRIPTION[order.status]}</p>
                    </div>
                )}

                {order.status === 'CHECKED_IN' && (
                    <div className="bg-success/10 border border-success/30 p-6 rounded-2xl text-center space-y-2">
                        <ShieldCheck className="w-10 h-10 text-success mx-auto" />
                        <p className="text-xs font-bold text-success">{t.tickets.verifiedPass}</p>
                        {order.checked_in_at && (
                            <p className="text-[10px] text-muted">
                                {new Date(order.checked_in_at).toLocaleString()}
                            </p>
                        )}
                    </div>
                )}

                {/* Event Info Details */}
                <div className="space-y-3 text-xs">
                    <div className="flex items-center space-x-3 text-ink">
                        <Calendar className="w-4 h-4 text-primary flex-shrink-0" />
                        <div>
                            <span className="text-muted block text-[10px]">{t.tickets.dateTime}</span>
                            <span className="font-semibold">
                                {Number.isNaN(eventDate.getTime()) ? '—' : eventDate.toLocaleString()}
                            </span>
                        </div>
                    </div>

                    <div className="flex items-center space-x-3 text-ink">
                        <MapPin className="w-4 h-4 text-primary flex-shrink-0" />
                        <div>
                            <span className="text-muted block text-[10px]">{t.tickets.zoneSeats}</span>
                            <span className="font-semibold">
                                {order.zone_id ? `${order.zone_id} × ${order.quantity}` : `${order.quantity} ticket(s)`}
                            </span>
                        </div>
                    </div>

                    <div className="flex items-center space-x-3 text-ink">
                        <Ticket className="w-4 h-4 text-success flex-shrink-0" />
                        <div>
                            <span className="text-muted block text-[10px]">{t.tickets.amountPaid}</span>
                            <span className="font-bold text-success">{formatTHB(order.total_amount)} THB</span>
                        </div>
                    </div>
                </div>

                {/* Order Reference ID */}
                <div className="pt-4 border-t border-line flex justify-between items-center text-xs font-mono">
                    <span className="text-muted">{t.tickets.orderRef}:</span>
                    <span className="text-primary font-bold truncate max-w-[180px]">{order.id}</span>
                </div>
            </div>
        </div>
    );
}

function MyTicketsContent() {
    const { user } = useAuthStore();
    const { t } = useDictionary();

    const [orders, setOrders] = useState<OrderRecord[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [loadError, setLoadError] = useState<string | null>(null);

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
                            <OrderCard key={order.id} order={order} countdown={countdown} />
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
