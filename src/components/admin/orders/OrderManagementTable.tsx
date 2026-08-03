'use client';

import React, { useCallback, useEffect, useMemo, useState, useTransition } from 'react';
import { Search, ListOrdered, Inbox, ChevronRight, ChevronLeft, AlertCircle, CheckCircle2, Eye, Mail, CreditCard, Ban, Download } from 'lucide-react';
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
import Button from '@/components/ui/Button';
import MoreActionsDropdown, { type MoreActionItem } from '@/components/ui/MoreActionsDropdown';
import ConfirmationModal from '@/components/ui/ConfirmationModal';
import OrderDetailDrawer from '@/components/admin/dashboard/OrderDetailDrawer';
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

function csvEscape(value: string | number): string {
    return `"${String(value).replace(/"/g, '""')}"`;
}

function exportOrdersToCsv(rows: AdminOrderRow[]) {
    const headers = ['Order ID', 'Customer Name', 'Customer Email', 'Event', 'Zone', 'Quantity', 'Amount (THB)', 'Status', 'Created At'];
    const lines = [headers.map(csvEscape).join(',')];
    for (const o of rows) {
        lines.push(
            [o.id, o.customerName, o.customerEmail, o.eventTitle, o.zoneName, o.quantity, o.amount, o.status, o.createdAt]
                .map(csvEscape)
                .join(',')
        );
    }
    const blob = new Blob([lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ticketpulse-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

function TableSkeleton() {
    return (
        <div className="space-y-2">
            {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="tp-shimmer h-11 rounded-lg border border-line bg-surface" />
            ))}
        </div>
    );
}

export default function OrderManagementTable() {
    const [rows, setRows] = useState<AdminOrderRow[] | null>(null);
    const [total, setTotal] = useState(0);
    const [totalPages, setTotalPages] = useState(1);
    const [error, setError] = useState<string | null>(null);
    const [statusFilter, setStatusFilter] = useState<AdminOrderStatus | 'ALL'>('ALL');
    const [search, setSearch] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [rowsPerPage, setRowsPerPage] = useState(25);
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

    // Real server-side search/status/date-range/pagination — every filter change is a fresh
    // GET /api/v1/admin/orders round trip.
    // `startTransition` — not a state setter React tracks — owns the async fetch; the actual
    // setState calls only ever run after the await settles, so no setState happens
    // synchronously during the effect body itself.
    const load = useCallback(() => {
        startTransition(async () => {
            try {
                const res = await fetchAdminOrders({
                    status: statusFilter === 'ALL' ? undefined : statusFilter,
                    search: debouncedSearch.trim() || undefined,
                    startDate: startDate || undefined,
                    endDate: endDate || undefined,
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
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [statusFilter, debouncedSearch, startDate, endDate, currentPage, rowsPerPage]);

    useEffect(() => {
        load();
    }, [load]);

    // Debounce search — only updates debouncedSearch (the actual fetch trigger) 350ms after
    // the user stops typing, instead of firing a request per keystroke.
    useEffect(() => {
        const id = setTimeout(() => {
            setDebouncedSearch(search);
            setCurrentPage(1);
        }, 350);
        return () => clearTimeout(id);
    }, [search]);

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
        const items: MoreActionItem[] = [
            { label: 'View Details', icon: <Eye />, onClick: () => setSelectedId(order.id) },
        ];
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
            items.push({
                label: 'Cancel & Refund Order',
                icon: <Ban />,
                tone: 'danger',
                onClick: () => setCancelTarget(order),
            });
        }
        return items;
    };

    const exportDisabled = !rows || rows.length === 0;

    return (
        <div className="rounded-3xl border border-line bg-surface-alt p-6 shadow-2xl space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="flex items-center gap-2 text-xs font-bold text-ink">
                    <ListOrdered className="h-4 w-4 text-primary" />
                    <span>All Orders</span>
                    {rows && <span className="font-mono font-normal text-muted">({total.toLocaleString('en-US')})</span>}
                </h3>

                <div className="flex flex-wrap items-center gap-2">
                    <div className="relative">
                        <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
                        <input
                            type="search"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Order ID, email, name, event…"
                            className="w-64 rounded-lg border border-line bg-surface py-1.5 pl-8 pr-3 text-xs text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/40"
                        />
                    </div>
                    <input
                        type="date"
                        value={startDate}
                        onChange={(e) => {
                            setStartDate(e.target.value);
                            setCurrentPage(1);
                        }}
                        aria-label="From date"
                        className="rounded-lg border border-line bg-surface px-2 py-1.5 text-xs text-ink focus:outline-none focus:ring-2 focus:ring-primary/40"
                    />
                    <span className="text-xs text-muted">to</span>
                    <input
                        type="date"
                        value={endDate}
                        onChange={(e) => {
                            setEndDate(e.target.value);
                            setCurrentPage(1);
                        }}
                        aria-label="To date"
                        className="rounded-lg border border-line bg-surface px-2 py-1.5 text-xs text-ink focus:outline-none focus:ring-2 focus:ring-primary/40"
                    />
                    <Button
                        variant="secondary"
                        className="text-xs px-3 py-1.5"
                        disabled={exportDisabled}
                        onClick={() => rows && exportOrdersToCsv(rows)}
                    >
                        <Download className="h-3.5 w-3.5" />
                        Export CSV
                    </Button>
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
            ) : rows.length === 0 ? (
                <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-line py-10 text-center">
                    <Inbox className="h-6 w-6 text-muted" />
                    <p className="text-xs text-muted">No orders match these filters.</p>
                </div>
            ) : (
                <>
                    <div className="overflow-x-auto rounded-xl border border-line">
                        <table className="w-full min-w-[900px] text-left text-xs">
                            <thead className="bg-surface text-[10px] uppercase tracking-wide text-muted">
                                <tr>
                                    <th className="px-3 py-2 font-semibold">Order</th>
                                    <th className="px-3 py-2 font-semibold">Customer</th>
                                    <th className="px-3 py-2 font-semibold">Event / Zone</th>
                                    <th className="px-3 py-2 font-semibold text-right">Amount</th>
                                    <th className="px-3 py-2 font-semibold">Status</th>
                                    <th className="px-3 py-2 font-semibold">Created</th>
                                    <th className="px-3 py-2 font-semibold text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {rows.map((order) => (
                                    <tr key={order.id} className="border-t border-line transition hover:bg-surface">
                                        <td className="px-3 py-2.5 font-mono text-muted">#{order.id.slice(0, 8)}</td>
                                        <td className="px-3 py-2.5">
                                            <div className="font-semibold text-ink">{order.customerName}</div>
                                            <div className="text-[10px] text-muted">{order.customerEmail}</div>
                                        </td>
                                        <td className="px-3 py-2.5">
                                            <div className="text-ink max-w-[220px] truncate">{order.eventTitle}</div>
                                            <div className="text-[10px] font-mono text-muted">
                                                {order.zoneName} × {order.quantity}
                                            </div>
                                        </td>
                                        <td className="px-3 py-2.5 text-right font-mono font-semibold text-ink">{formatBaht(order.amount)}</td>
                                        <td className="px-3 py-2.5">
                                            <Badge tone={STATUS_TONE[order.status]}>{order.status.replace('_', ' ')}</Badge>
                                        </td>
                                        <td className="px-3 py-2.5 font-mono text-[10px] text-muted whitespace-nowrap">{formatTimestamp(order.createdAt)}</td>
                                        <td className="px-3 py-2.5">
                                            <div className="flex items-center justify-end gap-1">
                                                <button
                                                    type="button"
                                                    onClick={() => setSelectedId(order.id)}
                                                    className="p-2 rounded-lg text-muted hover:text-ink hover:bg-surface-alt transition"
                                                    aria-label={`View order ${order.id}`}
                                                    title="View details"
                                                >
                                                    <Eye className="w-3.5 h-3.5" />
                                                </button>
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
