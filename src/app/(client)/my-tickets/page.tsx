'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useQueueStore } from '@/store/useQueueStore';
import { useAuthStore } from '@/store/useAuthStore';
import { formatTHB } from '@/lib/events';
import { useDictionary } from '@/store/useLanguageStore';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import {
    Ticket,
    QrCode,
    RefreshCw,
    ArrowLeft,
    Calendar,
    MapPin,
    ShieldCheck,
    Download
} from 'lucide-react';

function MyTicketsContent() {
    const { orderId, orderSummary } = useQueueStore();
    const { user } = useAuthStore();
    const { t } = useDictionary();

    // Anti-Screenshot Dynamic Rotating QR Code Security Simulation (Refreshes every 30s)
    const [countdown, setCountdown] = useState(30);

    useEffect(() => {
        const timer = setInterval(() => {
            setCountdown((prev) => (prev <= 1 ? 30 : prev - 1));
        }, 1000);

        return () => clearInterval(timer);
    }, []);

    if (!user) return null; // ProtectedRoute redirects before this renders

    return (
        <main className="min-h-screen bg-surface text-ink p-4 sm:p-8 flex flex-col items-center justify-center">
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

                {/* E-Ticket Card Layout */}
                <div className="bg-surface-alt border border-line rounded-3xl overflow-hidden shadow-2xl">

                    {/* Ticket Header Banner */}
                    <div className="bg-gradient-to-r from-accent to-primary p-6 text-white space-y-2">
                        <div className="flex justify-between items-center">
                            <span className="text-[10px] uppercase font-bold tracking-widest bg-white/15 backdrop-blur-md px-2.5 py-1 rounded-full border border-white/20">
                                {t.tickets.officialEntryPass}
                            </span>
                            <span className="text-xs font-mono font-bold text-gold">{user.memberTier}</span>
                        </div>

                        <h1 className="text-xl font-black tracking-tight pt-1">
                            {orderSummary?.eventTitle ?? t.tickets.noActiveTicket}
                        </h1>
                        <p className="text-xs opacity-90 font-medium">{user.name}</p>
                    </div>

                    {/* Ticket Body Details */}
                    <div className="p-6 space-y-6 bg-surface">

                        {/* Dynamic QR Code Pass Container */}
                        <div className="bg-surface-alt border border-line p-6 rounded-2xl text-center space-y-4 shadow-inner relative">
                            <div className="w-44 h-44 mx-auto bg-white p-3 rounded-2xl flex flex-col items-center justify-center shadow-lg relative">
                                <QrCode className="w-36 h-36 text-zinc-900" />
                            </div>

                            {/* Dynamic Refresh Timer Badge */}
                            <div className="inline-flex items-center space-x-1.5 bg-surface px-3 py-1.5 rounded-full border border-line text-[10px] font-mono text-primary">
                                <RefreshCw className="w-3 h-3 animate-spin" />
                                <span>{t.tickets.refreshIn}: <strong className="text-ink">{countdown}s</strong></span>
                            </div>
                            <p className="text-[10px] text-muted">
                                {t.tickets.antiScreenshot}
                            </p>
                        </div>

                        {/* Event Info Details */}
                        <div className="space-y-3 text-xs">
                            <div className="flex items-center space-x-3 text-ink">
                                <Calendar className="w-4 h-4 text-primary flex-shrink-0" />
                                <div>
                                    <span className="text-muted block text-[10px]">{t.tickets.dateTime}</span>
                                    <span className="font-semibold">Doors open 60 min before showtime</span>
                                </div>
                            </div>

                            <div className="flex items-center space-x-3 text-ink">
                                <MapPin className="w-4 h-4 text-primary flex-shrink-0" />
                                <div>
                                    <span className="text-muted block text-[10px]">{t.tickets.zoneSeats}</span>
                                    <span className="font-semibold">
                                        {orderSummary ? `${orderSummary.zoneLabel} (${orderSummary.seatIds.join(', ')})` : '—'}
                                    </span>
                                </div>
                            </div>

                            <div className="flex items-center space-x-3 text-ink">
                                <Ticket className="w-4 h-4 text-success flex-shrink-0" />
                                <div>
                                    <span className="text-muted block text-[10px]">{t.tickets.amountPaid}</span>
                                    <span className="font-bold text-success">{formatTHB(orderSummary?.amount ?? 0)} THB</span>
                                </div>
                            </div>
                        </div>

                        {/* Order Reference ID */}
                        <div className="pt-4 border-t border-line flex justify-between items-center text-xs font-mono">
                            <span className="text-muted">{t.tickets.orderRef}:</span>
                            <span className="text-primary font-bold truncate max-w-[180px]">
                                {orderId || 'pending'}
                            </span>
                        </div>

                    </div>

                </div>

                {/* Action Button */}
                <button
                    onClick={() => alert('E-Ticket downloaded as PDF/Wallet Pass')}
                    className="w-full py-3.5 bg-surface-alt hover:bg-line/40 border border-line text-ink font-bold rounded-xl text-xs transition flex items-center justify-center space-x-2"
                >
                    <Download className="w-4 h-4" />
                    <span>{t.tickets.saveToWallet}</span>
                </button>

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
