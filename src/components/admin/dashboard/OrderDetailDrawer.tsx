'use client';

import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { ShieldCheck, ShieldAlert, Mail, Calendar, MapPin, Ticket as TicketIcon, Hash, CreditCard, Ban, CheckCircle2, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';
import Badge, { type BadgeTone } from '@/components/ui/Badge';
import ConfirmationModal from '@/components/ui/ConfirmationModal';
import { formatBaht } from '@/lib/format';
import { resendAdminOrderEmail, cancelAdminOrder, simulatePaymentWebhook, ApiError } from '@/lib/api';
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
    /** Patches the row in the parent table's local state after a real API action succeeds. */
    onOrderUpdated: (orderId: string, patch: Partial<AdminOrderRow>) => void;
}

export default function OrderDetailDrawer({ order, onClose, onOrderUpdated }: OrderDetailDrawerProps) {
    const [isResending, setIsResending] = useState(false);
    const [isConfirmingPayment, setIsConfirmingPayment] = useState(false);
    const [isCancelling, setIsCancelling] = useState(false);
    const [cancelConfirmOpen, setCancelConfirmOpen] = useState(false);
    const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

    if (!order) return null;

    const notify = (type: 'success' | 'error', message: string) => {
        setNotice({ type, message });
        setTimeout(() => setNotice(null), 4000);
    };

    const handleResendEmail = async () => {
        setIsResending(true);
        try {
            await resendAdminOrderEmail(order.id);
            notify('success', 'E-ticket email resend queued.');
        } catch (err) {
            notify('error', err instanceof ApiError ? err.message : 'Failed to resend email.');
        } finally {
            setIsResending(false);
        }
    };

    const handleConfirmPayment = async () => {
        setIsConfirmingPayment(true);
        try {
            const res = await simulatePaymentWebhook(order.id);
            onOrderUpdated(order.id, { status: res.status });
            notify('success', 'Payment confirmed — order marked as paid.');
        } catch (err) {
            notify('error', err instanceof ApiError ? err.message : 'Failed to confirm payment.');
        } finally {
            setIsConfirmingPayment(false);
        }
    };

    const handleCancelOrder = async () => {
        setIsCancelling(true);
        try {
            const res = await cancelAdminOrder(order.id);
            onOrderUpdated(order.id, { status: res.status });
            notify('success', 'Order cancelled — zone stock released back to inventory.');
        } catch (err) {
            notify('error', err instanceof ApiError ? err.message : 'Failed to cancel order.');
        } finally {
            setIsCancelling(false);
            setCancelConfirmOpen(false);
        }
    };

    const showQr = order.status === 'COMPLETED' || order.status === 'CHECKED_IN';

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

                {showQr && (
                    <div className="rounded-2xl border border-line bg-surface p-4 space-y-3 text-center">
                        <span className="flex items-center justify-center gap-1.5 text-xs font-bold text-ink">
                            <Hash className="h-3.5 w-3.5" />
                            E-Ticket QR Preview
                        </span>
                        <div className="mx-auto flex h-36 w-36 items-center justify-center rounded-2xl bg-white p-2.5">
                            <QRCodeSVG value={JSON.stringify({ ticket_id: order.id, sig: order.signature, ts: Date.now() })} size={128} level="M" />
                        </div>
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
                )}

                {notice && (
                    <div
                        role="alert"
                        className={cn(
                            'flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold',
                            notice.type === 'success' ? 'bg-success/10 border-success/30 text-success' : 'bg-danger/10 border-danger/30 text-danger'
                        )}
                    >
                        {notice.type === 'success' ? <CheckCircle2 className="h-3.5 w-3.5 shrink-0" /> : <AlertCircle className="h-3.5 w-3.5 shrink-0" />}
                        <span>{notice.message}</span>
                    </div>
                )}

                <div className="space-y-2">
                    <span className="block text-[10px] font-bold uppercase tracking-wide text-muted">Actions</span>
                    <div className="flex flex-wrap gap-2">
                        {order.status === 'PENDING' && (
                            <Button variant="secondary" className="text-xs px-3 py-2" onClick={handleConfirmPayment} isLoading={isConfirmingPayment}>
                                <CreditCard className="h-3.5 w-3.5" />
                                Confirm Payment
                            </Button>
                        )}
                        {order.status === 'COMPLETED' && (
                            <Button
                                variant="ghost"
                                className="text-xs px-3 py-2 border border-line"
                                onClick={handleResendEmail}
                                isLoading={isResending}
                            >
                                <Mail className="h-3.5 w-3.5" />
                                Resend E-Ticket Email
                            </Button>
                        )}
                        {(order.status === 'PENDING' || order.status === 'COMPLETED') && (
                            <Button variant="danger" className="text-xs px-3 py-2" onClick={() => setCancelConfirmOpen(true)}>
                                <Ban className="h-3.5 w-3.5" />
                                Cancel & Refund Order
                            </Button>
                        )}
                    </div>
                </div>

                <div className="flex items-center gap-1.5 text-[10px] text-muted">
                    <MapPin className="h-3 w-3" />
                    Actions call the real admin orders API and take effect immediately.
                </div>
            </div>

            <ConfirmationModal
                isOpen={cancelConfirmOpen}
                onClose={() => setCancelConfirmOpen(false)}
                onConfirm={handleCancelOrder}
                title={`Cancel order #${order.id.slice(0, 8)}?`}
                description="Releases the reserved zone stock back to inventory. This cannot be undone."
                confirmText="Cancel Order"
                variant="danger"
                isLoading={isCancelling}
            />
        </Modal>
    );
}
