'use client';

import React, { useMemo, useState } from 'react';
import { Search, ListOrdered, Inbox } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatBaht } from '@/lib/admin/dashboardData';
import Badge, { type BadgeTone } from '@/components/ui/Badge';
import OrderDetailDrawer from './OrderDetailDrawer';
import { ORDER_STATUS_TABS, type AdminOrderRow, type AdminOrderStatus } from '@/types/dashboard';

const STATUS_TONE: Record<AdminOrderStatus, BadgeTone> = {
    PAID: 'success',
    PENDING: 'gold',
    CHECKED_IN: 'primary',
    CANCELLED: 'danger',
};

function formatTimestamp(iso: string) {
    return new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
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

export default function RecentOrdersTable({ orders }: { orders: AdminOrderRow[] | null }) {
    const [rows, setRows] = useState<AdminOrderRow[] | null>(orders);
    const [syncedOrders, setSyncedOrders] = useState(orders);
    const [statusFilter, setStatusFilter] = useState<AdminOrderStatus | 'ALL'>('ALL');
    const [search, setSearch] = useState('');
    const [selectedId, setSelectedId] = useState<string | null>(null);

    // Reset the locally-editable copy whenever a fresh `orders` prop arrives (new fetch),
    // without a useEffect — https://react.dev/learn/you-might-not-need-an-effect#adjusting-some-state-when-a-prop-changes
    if (orders !== syncedOrders) {
        setSyncedOrders(orders);
        setRows(orders);
    }

    const filtered = useMemo(() => {
        if (!rows) return [];
        const q = search.trim().toLowerCase();
        return rows.filter((order) => {
            if (statusFilter !== 'ALL' && order.status !== statusFilter) return false;
            if (!q) return true;
            return (
                order.customerName.toLowerCase().includes(q) ||
                order.customerEmail.toLowerCase().includes(q) ||
                order.eventTitle.toLowerCase().includes(q) ||
                order.id.toLowerCase().includes(q)
            );
        });
    }, [rows, statusFilter, search]);

    const selectedOrder = rows?.find((o) => o.id === selectedId) ?? null;

    const handleStatusChange = (orderId: string, status: AdminOrderStatus) => {
        setRows((prev) => prev?.map((o) => (o.id === orderId ? { ...o, status, checkedInAt: status === 'CHECKED_IN' ? new Date().toISOString() : o.checkedInAt } : o)) ?? prev);
    };

    return (
        <div className="rounded-3xl border border-line bg-surface-alt p-6 shadow-2xl space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="flex items-center gap-2 text-xs font-bold text-ink">
                    <ListOrdered className="h-4 w-4 text-primary" />
                    <span>Recent Orders</span>
                    {rows && <span className="font-mono font-normal text-muted">({filtered.length})</span>}
                </h3>

                <div className="relative">
                    <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
                    <input
                        type="search"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search order, customer, event…"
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
                        onClick={() => setStatusFilter(tab.key)}
                        className={cn(
                            'rounded-lg px-2.5 py-1 text-[11px] font-semibold transition border',
                            statusFilter === tab.key ? 'bg-primary text-white border-primary' : 'border-line bg-surface text-muted hover:text-ink'
                        )}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            {!rows ? (
                <TableSkeleton />
            ) : filtered.length === 0 ? (
                <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-line py-10 text-center">
                    <Inbox className="h-6 w-6 text-muted" />
                    <p className="text-xs text-muted">No orders match this filter yet.</p>
                </div>
            ) : (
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
                                    <td className="px-3 py-2.5 font-mono text-muted">{order.zoneName} × {order.quantity}</td>
                                    <td className="px-3 py-2.5 text-right font-mono font-semibold text-ink">{formatBaht(order.amount)}</td>
                                    <td className="px-3 py-2.5">
                                        <Badge tone={STATUS_TONE[order.status]}>{order.status.replace('_', ' ')}</Badge>
                                    </td>
                                    <td className="px-3 py-2.5 font-mono text-[10px] text-muted">{formatTimestamp(order.createdAt)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            <OrderDetailDrawer order={selectedOrder} onClose={() => setSelectedId(null)} onStatusChange={handleStatusChange} />
        </div>
    );
}
