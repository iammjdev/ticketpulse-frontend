'use client';

import React, { useState, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { buildTicketQRPayload, type OrderRecord } from '@/lib/api';
import { formatTHB } from '@/lib/events';
import { useDictionary } from '@/store/useLanguageStore';
import {
    Ticket,
    RefreshCw,
    Calendar,
    MapPin,
    ShieldCheck,
    Loader2,
    TicketX,
    MailCheck,
    Send,
    AlertCircle,
} from 'lucide-react';

export interface ResendState {
    loading: boolean;
    error: string | null;
    success: boolean;
    cooldownUntil: number;
}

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

export default function TicketPassCard({
    order,
    countdown,
    resendState,
    onResend,
}: {
    order: OrderRecord;
    countdown: number;
    resendState: ResendState;
    onResend: (orderId: string) => void;
}) {
    const { t } = useDictionary();
    const eventDate = new Date(order.event_date);

    // Ticks once/second so the resend cooldown countdown updates, without calling Date.now()
    // during render.
    const [now, setNow] = useState(() => Date.now());
    useEffect(() => {
        const timer = setInterval(() => setNow(Date.now()), 1000);
        return () => clearInterval(timer);
    }, []);
    const cooldownSeconds = Math.max(0, Math.ceil((resendState.cooldownUntil - now) / 1000));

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

                        {/* E-Ticket Email Status + Resend */}
                        <div className="pt-3 border-t border-line space-y-2.5">
                            <div className="inline-flex items-center gap-1.5 text-[10px] font-bold px-2.5 py-1 rounded-full bg-success/15 text-success border border-success/30">
                                <MailCheck className="w-3 h-3" />
                                <span>{t.tickets.eTicketSent}</span>
                            </div>

                            <button
                                type="button"
                                onClick={() => onResend(order.id)}
                                disabled={resendState.loading || cooldownSeconds > 0}
                                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-surface hover:bg-line/40 border border-line disabled:opacity-50 disabled:cursor-not-allowed text-ink text-[11px] font-bold transition"
                            >
                                {resendState.loading ? (
                                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                ) : (
                                    <Send className="w-3.5 h-3.5 text-primary" />
                                )}
                                <span>
                                    {cooldownSeconds > 0
                                        ? t.tickets.resendCooldown.replace('{n}', String(cooldownSeconds))
                                        : t.tickets.resendEmail}
                                </span>
                            </button>

                            {resendState.success && (
                                <p className="text-[10px] text-success text-center font-semibold">{t.tickets.resendSuccess}</p>
                            )}
                            {resendState.error && (
                                <p className="flex items-center justify-center gap-1 text-[10px] text-danger text-center font-semibold">
                                    <AlertCircle className="w-3 h-3 flex-shrink-0" />
                                    {resendState.error}
                                </p>
                            )}
                        </div>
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
