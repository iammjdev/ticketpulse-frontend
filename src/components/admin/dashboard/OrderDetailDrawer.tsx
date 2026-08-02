'use client';

import React, { useState } from 'react';
import { ShieldCheck, ShieldAlert, Mail, Calendar, MapPin, Ticket as TicketIcon, Hash } from 'lucide-react';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';
import Badge, { type BadgeTone } from '@/components/ui/Badge';
import { formatBaht } from '@/lib/format';
import type { AdminOrderRow, AdminOrderStatus } from '@/types/dashboard';

const STATUS_TONE: Record<AdminOrderStatus, BadgeTone> = {
    COMPLETED: 'success',
    PENDING: 'gold',
    CHECKED_IN: 'primary',
    CANCELLED: 'danger',
    EXPIRED: 'neutral',
};

function formatDateTime(iso: string) {
    return new Date(iso).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' });
}

interface OrderDetailDrawerProps {
    order: AdminOrderRow | null;
    onClose: () => void;
    /** Applies a manual status override. Mock/local-only today — the real gate flow already
     * runs through `verifyTicketScan`, and email resends through `resendTicketEmail`
     * (see src/lib/api.ts); this wires the same admin-override intent until an
     * `/api/v1/admin/orders/:id` endpoint exists to back it. */
    onStatusChange: (orderId: string, status: AdminOrderStatus) => void;
}

export default function OrderDetailDrawer({ order, onClose, onStatusChange }: OrderDetailDrawerProps) {
    const [emailSent, setEmailSent] = useState(false);

    if (!order) return null;

    return (
        <Modal open={!!order} onClose={onClose} variant="drawer" title={`Order #${order.id.slice(0, 8)}`} labelledBy="order-detail-title">
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
                <div className="flex items-start justify-between gap-3">
                    <div>
                        <h3 className="text-lg font-black text-ink">{order.customerName}</h3>
                        <span className="inline-flex items-center gap-1.5 text-xs text-muted">
                            <Mail className="h-3 w-3" />
                            {order.customerEmail}
                        </span>
                    </div>
                    <Badge tone={STATUS_TONE[order.status]}>{order.status.replace('_', ' ')}</Badge>
                </div>

                <div className="rounded-2xl border border-line bg-surface p-4 space-y-3">
                    <div className="flex items-center gap-2 text-sm font-bold text-ink">
                        <TicketIcon className="h-4 w-4 text-primary" />
                        {order.eventTitle}
                    </div>
                    <div className="grid grid-cols-2 gap-3 text-xs">
                        <div className="space-y-0.5">
                            <span className="block text-muted">Zone</span>
                            <span className="font-mono font-semibold text-ink">{order.zoneName}</span>
                        </div>
                        <div className="space-y-0.5">
                            <span className="block text-muted">Quantity</span>
                            <span className="font-mono font-semibold text-ink">{order.quantity} ticket{order.quantity > 1 ? 's' : ''}</span>
                        </div>
                        <div className="space-y-0.5">
                            <span className="block text-muted">Amount</span>
                            <span className="font-mono font-semibold text-ink">{formatBaht(order.amount)}</span>
                        </div>
                        <div className="space-y-0.5">
                            <span className="block text-muted">Order placed</span>
                            <span className="font-mono font-semibold text-ink">{formatDateTime(order.createdAt)}</span>
                        </div>
                    </div>
                    {order.checkedInAt && (
                        <div className="flex items-center gap-1.5 text-xs text-success">
                            <Calendar className="h-3.5 w-3.5" />
                            Checked in {formatDateTime(order.checkedInAt)}
                        </div>
                    )}
                </div>

                <div className="rounded-2xl border border-line bg-surface p-4 space-y-2">
                    <span className="flex items-center gap-1.5 text-xs font-bold text-ink">
                        <Hash className="h-3.5 w-3.5" />
                        HMAC QR Signature
                    </span>
                    <code className="block break-all rounded-lg bg-surface-alt px-2.5 py-2 font-mono text-[10px] text-muted">{order.signature}</code>
                    <span
                        className={
                            order.signatureValid
                                ? 'inline-flex items-center gap-1.5 text-xs font-semibold text-success'
                                : 'inline-flex items-center gap-1.5 text-xs font-semibold text-danger'
                        }
                    >
                        {order.signatureValid ? <ShieldCheck className="h-3.5 w-3.5" /> : <ShieldAlert className="h-3.5 w-3.5" />}
                        {order.signatureValid ? 'Signature verified' : 'Signature mismatch — do not admit'}
                    </span>
                </div>

                <div className="space-y-2">
                    <span className="block text-[10px] font-bold uppercase tracking-wide text-muted">Manual overrides</span>
                    <div className="flex flex-wrap gap-2">
                        {order.status === 'PENDING' && (
                            <Button variant="secondary" className="text-xs px-3 py-2" onClick={() => onStatusChange(order.id, 'COMPLETED')}>
                                Mark as Paid
                            </Button>
                        )}
                        {order.status === 'COMPLETED' && (
                            <Button variant="secondary" className="text-xs px-3 py-2" onClick={() => onStatusChange(order.id, 'CHECKED_IN')}>
                                Check In Manually
                            </Button>
                        )}
                        {order.status === 'CHECKED_IN' && (
                            <Button variant="secondary" className="text-xs px-3 py-2" onClick={() => onStatusChange(order.id, 'COMPLETED')}>
                                Reverse Check-in
                            </Button>
                        )}
                        {(order.status === 'COMPLETED' || order.status === 'PENDING') && (
                            <Button variant="danger" className="text-xs px-3 py-2" onClick={() => onStatusChange(order.id, 'CANCELLED')}>
                                Cancel Order
                            </Button>
                        )}
                        {(order.status === 'COMPLETED' || order.status === 'CHECKED_IN') && (
                            <Button
                                variant="ghost"
                                className="text-xs px-3 py-2 border border-line"
                                disabled={emailSent}
                                onClick={() => setEmailSent(true)}
                            >
                                {emailSent ? 'Email resent' : 'Resend Ticket Email'}
                            </Button>
                        )}
                    </div>
                </div>

                <div className="flex items-center gap-1.5 text-[10px] text-muted">
                    <MapPin className="h-3 w-3" />
                    Overrides apply locally to this session&apos;s mock data until an admin orders API is wired up.
                </div>
            </div>
        </Modal>
    );
}
