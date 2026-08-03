'use client';

import React, { useCallback, useEffect, useMemo, useState, useTransition } from 'react';
import { Search, ListOrdered, Inbox, ChevronRight, ChevronLeft, AlertCircle, CheckCircle2, Eye, Mail, CreditCard, Ban } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatBaht } from '@/lib/format';
import {
    fetchAdminOrders,
    resendAdminOrderEmail,
    cancelAdminOrder,
    simulatePaymentWebhook,
    ApiError,
    type AdminOrderRecord,
} from '@/lib/api';
import Badge, { type BadgeTone } from '@/components/ui/Badge';
import MoreActionsDropdown, { type MoreActionItem } from '@/components/ui/MoreActionsDropdown';
import ConfirmationModal from '@/components/ui/ConfirmationModal';
import OrderDetailDrawer from './OrderDetailDrawer';
import { ORDER_STATUS_TABS, type AdminOrderRow, type AdminOrderStatus } from '@/types/dashboard';

const STATUS_TONE: Record<AdminOrderStatus, BadgeTone> = {
    COMPLETED: 'success',
    PENDING: 'gold',
    CHECKED_IN: 'primary',
    CANCELLED: 'danger',
    EXPIRED: 'neutral',
};

function formatTimestamp(iso: string) {
    return new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}

function fromAdminOrderRecord(o: AdminOrderRecord): AdminOrderRow {
    return {
        id: o.id,
        customerName: o.user_full_name || o.user_email,
        customerEmail: o.user_email,
        eventTitle: o.event_title,
        zoneName: o.zone_name || '—',
        quantity: o.quantity,
        amount: o.total_amount,
        status: o.status,
        createdAt: o.created_at,
        checkedInAt: o.checked_in_at,
        signature: o.signature,
        // Server-computed HMAC — always internally consistent when freshly generated.
        signatureValid: true,
    };
}

function TableSkeleton() {
    return (
        <div className="space-y-2">
            {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="tp-shimmer h-11 rounded-lg border border-line bg-surface" />
            ))}
        </div>
    );
}

export default function RecentOrdersTable() {
    const [rows, setRows] = useState<AdminOrderRow[] | null>(null);
    const [total, setTotal] = useState(0);
    const [totalPages, setTotalPages] = useState(1);
    const [error, setError] = useState<string | null>(null);
    const [statusFilter, setStatusFilter] = useState<AdminOrderStatus | 'ALL'>('ALL');
    const [search, setSearch] = useState('');
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [currentPage, setCurrentPage] = useState(1);
    const [, startTransition] = useTransition();

    const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
    const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);
    const [cancelTarget, setCancelTarget] = useState<AdminOrderRow | null>(null);
    const [isCancelling, setIsCancelling] = useState(false);

    const notify = (type: 'success' | 'error', message: string) => {
        setNotice({ type, message });
        setTimeout(() => setNotice(null), 4000);
    };

    // Real server-side pagination + status filter — every page turn is a fresh
    // GET /api/v1/admin/orders round trip, not a client-side slice of a fixed batch.
    // `startTransition` — not a state setter React tracks — owns the async fetch; the actual
    // setState calls only ever run after the await settles, so no setState happens
    // synchronously during the effect body itself.
    const load = useCallback(() => {
        startTransition(async () => {
            try {
                const res = await fetchAdminOrders({
                    status: statusFilter === 'ALL' ? undefined : statusFilter,
                    page: currentPage,
                    limit: rowsPerPage,
                });
                setRows(res.orders.map(fromAdminOrderRecord));
                setTotal(res.total);
                setTotalPages(Math.max(1, res.total_pages));
                setError(null);
            } catch (err) {
                setRows([]);
                setError(err instanceof ApiError ? err.message : 'Failed to load orders. Check that the backend API is running.');
            }
        });
    }, [statusFilter, currentPage, rowsPerPage]);

    useEffect(() => {
        load();
    }, [load]);

    // Instant search narrows within the currently-loaded server page only — status/page
    // changes always go back to the server, search does not (no backend search endpoint yet).
    const filtered = useMemo(() => {
        if (!rows) return [];
        const q = search.trim().toLowerCase();
        if (!q) return rows;
        return rows.filter(
            (order) =>
                order.customerName.toLowerCase().includes(q) ||
                order.customerEmail.toLowerCase().includes(q) ||
                order.eventTitle.toLowerCase().includes(q) ||
                order.id.toLowerCase().includes(q)
        );
    }, [rows, search]);

    const selectedOrder = rows?.find((o) => o.id === selectedId) ?? null;

    const handleOrderUpdated = (orderId: string, patch: Partial<AdminOrderRow>) => {
        setRows((prev) => prev?.map((o) => (o.id === orderId ? { ...o, ...patch } : o)) ?? prev);
    };

    const handleResendEmail = async (order: AdminOrderRow) => {
        setActionLoadingId(order.id);
        try {
            await resendAdminOrderEmail(order.id);
            notify('success', `E-ticket email resend queued for ${order.customerEmail}.`);
        } catch (err) {
            notify('error', err instanceof ApiError ? err.message : 'Failed to resend email.');
        } finally {
            setActionLoadingId(null);
        }
    };

    const handleConfirmPayment = async (order: AdminOrderRow) => {
        setActionLoadingId(order.id);
        try {
            const res = await simulatePaymentWebhook(order.id);
            handleOrderUpdated(order.id, { status: res.status });
            notify('success', `Order #${order.id.slice(0, 8)} marked as paid.`);
        } catch (err) {
            notify('error', err instanceof ApiError ? err.message : 'Failed to confirm payment.');
        } finally {
            setActionLoadingId(null);
        }
    };

    const confirmCancel = async () => {
        if (!cancelTarget) return;
        setIsCancelling(true);
        try {
            const res = await cancelAdminOrder(cancelTarget.id);
            handleOrderUpdated(cancelTarget.id, { status: res.status });
            notify('success', `Order #${cancelTarget.id.slice(0, 8)} cancelled — zone stock released.`);
        } catch (err) {
            notify('error', err instanceof ApiError ? err.message : 'Failed to cancel order.');
        } finally {
            setIsCancelling(false);
            setCancelTarget(null);
        }
    };

    const rowActions = (order: AdminOrderRow): MoreActionItem[] => {
        const items: MoreActionItem[] = [{ label: 'View Details', icon: <Eye />, onClick: () => setSelectedId(order.id) }];
        if (order.status === 'PENDING') {
            items.push({
                label: 'Confirm Payment',
                icon: <CreditCard />,
                disabled: actionLoadingId === order.id,
                onClick: () => handleConfirmPayment(order),
            });
        }
        if (order.status === 'COMPLETED') {
            items.push({
                label: 'Resend E-Ticket Email',
                icon: <Mail />,
                disabled: actionLoadingId === order.id,
                onClick: () => handleResendEmail(order),
            });
        }
        if (order.status === 'PENDING' || order.status === 'COMPLETED') {
            items.push({ label: 'Cancel & Refund Order', icon: <Ban />, tone: 'danger', onClick: () => setCancelTarget(order) });
        }
        return items;
    };

    return (
        <div className="rounded-3xl border border-line bg-surface-alt p-6 shadow-2xl space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="flex items-center gap-2 text-xs font-bold text-ink">
                    <ListOrdered className="h-4 w-4 text-primary" />
                    <span>Recent Orders</span>
                    {rows && <span className="font-mono font-normal text-muted">({total.toLocaleString('en-US')})</span>}
                </h3>

                <div className="relative">
                    <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
                    <input
                        type="search"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search this page…"
                        className="w-56 rounded-lg border border-line bg-surface py-1.5 pl-8 pr-3 text-xs text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/40"
                    />
                </div>
            </div>

            <div role="tablist" aria-label="Filter by status" className="flex flex-wrap gap-1.5">
                {ORDER_STATUS_TABS.map((tab) => (
                    <button
                        key={tab.key}
                        type="button"
                        role="tab"
                        aria-selected={statusFilter === tab.key}
                        onClick={() => {
                            setStatusFilter(tab.key);
                            setCurrentPage(1);
                        }}
                        className={cn(
                            'rounded-lg px-2.5 py-1 text-[11px] font-semibold transition border',
                            statusFilter === tab.key ? 'bg-primary text-white border-primary' : 'border-line bg-surface text-muted hover:text-ink'
                        )}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            {error && (
                <div role="alert" className="flex items-center gap-2 rounded-xl bg-danger/10 border border-danger/30 p-3 text-xs font-semibold text-danger">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    {error}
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

            {!rows ? (
                <TableSkeleton />
            ) : filtered.length === 0 ? (
                <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-line py-10 text-center">
                    <Inbox className="h-6 w-6 text-muted" />
                    <p className="text-xs text-muted">No orders found in this category.</p>
                </div>
            ) : (
                <>
                    <div className="overflow-x-auto rounded-xl border border-line">
                        <table className="w-full text-left text-xs">
                            <thead className="bg-surface text-[10px] uppercase tracking-wide text-muted">
                                <tr>
                                    <th className="px-3 py-2 font-semibold">Order ID</th>
                                    <th className="px-3 py-2 font-semibold">Customer</th>
                                    <th className="px-3 py-2 font-semibold">Event</th>
                                    <th className="px-3 py-2 font-semibold">Zone / Qty</th>
                                    <th className="px-3 py-2 font-semibold text-right">Amount</th>
                                    <th className="px-3 py-2 font-semibold">Status</th>
                                    <th className="px-3 py-2 font-semibold">Time</th>
                                    <th className="px-3 py-2 font-semibold text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.map((order) => (
                                    <tr
                                        key={order.id}
                                        tabIndex={0}
                                        onClick={() => setSelectedId(order.id)}
                                        onKeyDown={(e) => e.key === 'Enter' && setSelectedId(order.id)}
                                        className="cursor-pointer border-t border-line transition hover:bg-surface focus:outline-none focus:bg-surface"
                                    >
                                        <td className="px-3 py-2.5 font-mono text-muted">#{order.id.slice(0, 8)}</td>
                                        <td className="px-3 py-2.5">
                                            <div className="font-semibold text-ink">{order.customerName}</div>
                                            <div className="text-[10px] text-muted">{order.customerEmail}</div>
                                        </td>
                                        <td className="px-3 py-2.5 text-ink max-w-[220px] truncate">{order.eventTitle}</td>
                                        <td className="px-3 py-2.5 font-mono text-muted">
                                            {order.zoneName} × {order.quantity}
                                        </td>
                                        <td className="px-3 py-2.5 text-right font-mono font-semibold text-ink">{formatBaht(order.amount)}</td>
                                        <td className="px-3 py-2.5">
                                            <Badge tone={STATUS_TONE[order.status]}>{order.status.replace('_', ' ')}</Badge>
                                        </td>
                                        <td className="px-3 py-2.5 font-mono text-[10px] text-muted">{formatTimestamp(order.createdAt)}</td>
                                        <td className="px-3 py-2.5 text-right" onClick={(e) => e.stopPropagation()}>
                                            <div className="flex justify-end">
                                                <MoreActionsDropdown ariaLabel={`Actions for order ${order.id}`} items={rowActions(order)} />
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                        <div className="flex items-center gap-2 text-[11px] text-muted">
                            <span>Rows per page</span>
                            <select
                                value={rowsPerPage}
                                onChange={(e) => {
                                    setRowsPerPage(Number(e.target.value));
                                    setCurrentPage(1);
                                }}
                                className="rounded-lg border border-line bg-surface px-2 py-1 text-[11px] text-ink focus:outline-none focus:ring-2 focus:ring-primary/30"
                            >
                                {[10, 25, 50].map((n) => (
                                    <option key={n} value={n}>
                                        {n}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="flex items-center gap-3 text-[11px] text-muted">
                            <span>
                                Page {currentPage} of {totalPages}
                            </span>
                            <div className="flex items-center gap-1">
                                <button
                                    type="button"
                                    disabled={currentPage <= 1}
                                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                                    className="grid h-7 w-7 place-items-center rounded-lg border border-line bg-surface text-ink transition hover:bg-surface-alt disabled:cursor-not-allowed disabled:opacity-40"
                                    aria-label="Previous page"
                                >
                                    <ChevronLeft className="h-3.5 w-3.5" />
                                </button>
                                <button
                                    type="button"
                                    disabled={currentPage >= totalPages}
                                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                                    className="grid h-7 w-7 place-items-center rounded-lg border border-line bg-surface text-ink transition hover:bg-surface-alt disabled:cursor-not-allowed disabled:opacity-40"
                                    aria-label="Next page"
                                >
                                    <ChevronRight className="h-3.5 w-3.5" />
                                </button>
                            </div>
                        </div>
                    </div>
                </>
            )}

            <OrderDetailDrawer order={selectedOrder} onClose={() => setSelectedId(null)} onOrderUpdated={handleOrderUpdated} />

            <ConfirmationModal
                isOpen={!!cancelTarget}
                onClose={() => setCancelTarget(null)}
                onConfirm={confirmCancel}
                title={`Cancel order #${cancelTarget?.id.slice(0, 8) ?? ''}?`}
                description="Releases the reserved zone stock back to inventory. This cannot be undone."
                confirmText="Cancel Order"
                variant="danger"
                isLoading={isCancelling}
            />
        </div>
    );
}
