'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Search, CalendarRange, Eye, Settings2, Zap, Inbox, Check, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { warmupTicketStock, fetchEventById, ApiError } from '@/lib/api';
import { useDictionary } from '@/store/useLanguageStore';
import type { Dictionary } from '@/lib/i18n/dictionary';
import Badge, { type BadgeTone } from '@/components/ui/Badge';
import Modal from '@/components/ui/Modal';
import type { AdminEventRow } from '@/types/adminEvents';
import type { EventStatus } from '@/lib/api';

const STATUS_TONE: Record<EventStatus, BadgeTone> = {
    UPCOMING: 'primary',
    PRE_WAITING: 'gold',
    LIVE: 'success',
    ENDED: 'neutral',
};

const STATUS_LABEL_KEY: Record<EventStatus, keyof Dictionary['admin']['events']> = {
    UPCOMING: 'statusUpcoming',
    PRE_WAITING: 'statusPreWaiting',
    LIVE: 'statusLive',
    ENDED: 'statusEnded',
};

const STATUS_TAB_KEYS: (EventStatus | 'ALL')[] = ['ALL', 'UPCOMING', 'PRE_WAITING', 'LIVE', 'ENDED'];

function formatDate(iso: string) {
    return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function formatBaht(amount: number): string {
    if (amount >= 1_000_000) return `฿${(amount / 1_000_000).toFixed(2)}M`;
    if (amount >= 1_000) return `฿${(amount / 1_000).toFixed(1)}K`;
    return `฿${Math.round(amount).toLocaleString('en-US')}`;
}

function SalesProgress({ sold, total }: { sold: number; total: number }) {
    const pct = total > 0 ? Math.min(100, Math.round((sold / total) * 100)) : 0;
    return (
        <div className="w-32">
            <div className="flex items-center justify-between text-[10px] font-mono text-muted mb-1">
                <span>{sold.toLocaleString('en-US')}/{total.toLocaleString('en-US')}</span>
                <span>{pct}%</span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-surface overflow-hidden">
                <div
                    className={cn('h-full rounded-full', pct >= 90 ? 'bg-danger' : pct >= 60 ? 'bg-gold' : 'bg-primary')}
                    style={{ width: `${pct}%` }}
                />
            </div>
        </div>
    );
}

function EventDetailDrawer({ event, onClose }: { event: AdminEventRow | null; onClose: () => void }) {
    const { t } = useDictionary();
    return (
        <Modal open={!!event} onClose={onClose} variant="drawer" title={event?.title ?? ''} labelledBy="event-detail-title">
            {event && (
                <div className="flex-1 overflow-y-auto p-6 space-y-5 text-xs">
                    <img src={event.bannerUrl} alt="" className="w-full h-36 object-cover rounded-xl border border-line" />
                    <div className="flex flex-wrap items-center gap-2">
                        <Badge tone={STATUS_TONE[event.status]}>{t.admin.events[STATUS_LABEL_KEY[event.status]]}</Badge>
                        {event.category && <Badge tone="neutral">{event.category}</Badge>}
                    </div>
                    {event.description && <p className="text-muted leading-relaxed">{event.description}</p>}
                    <div className="grid grid-cols-2 gap-3">
                        <div className="rounded-xl border border-line bg-surface p-3">
                            <div className="text-[10px] uppercase tracking-wide text-muted mb-1">Venue</div>
                            <div className="font-semibold text-ink">{event.venue.name}</div>
                            <div className="text-muted">{event.venue.location}</div>
                        </div>
                        <div className="rounded-xl border border-line bg-surface p-3">
                            <div className="text-[10px] uppercase tracking-wide text-muted mb-1">Show Date</div>
                            <div className="font-semibold text-ink">{formatDate(event.eventDate)}</div>
                        </div>
                    </div>
                    {event.zones.length > 0 && (
                        <div>
                            <div className="text-[10px] uppercase tracking-wide text-muted mb-2">Zones</div>
                            <div className="space-y-2">
                                {event.zones.map((zone) => (
                                    <div key={zone.id} className="flex items-center justify-between rounded-xl border border-line bg-surface px-3 py-2.5">
                                        <div>
                                            <div className="font-semibold text-ink">{zone.name}</div>
                                            <div className="text-[10px] text-muted">{zone.type}</div>
                                        </div>
                                        <div className="text-right">
                                            <div className="font-mono text-ink">฿{zone.price.toLocaleString('en-US')}</div>
                                            <div className="text-[10px] text-muted font-mono">{zone.sold}/{zone.totalCapacity}</div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                    <Link
                        href={`/admin/events/${event.id}/seats`}
                        onClick={onClose}
                        className="flex items-center justify-center gap-2 w-full rounded-xl border border-line bg-surface py-2.5 font-bold text-ink hover:bg-surface-alt transition"
                    >
                        <Settings2 className="w-4 h-4" />
                        {t.admin.common.configureSeats}
                    </Link>
                </div>
            )}
        </Modal>
    );
}

type WarmupState = 'idle' | 'loading' | 'success' | 'error';

export default function EventTable({ events }: { events: AdminEventRow[] | null }) {
    const { t } = useDictionary();
    const [statusFilter, setStatusFilter] = useState<EventStatus | 'ALL'>('ALL');
    const [search, setSearch] = useState('');
    const [detailEvent, setDetailEvent] = useState<AdminEventRow | null>(null);
    const [warmupStates, setWarmupStates] = useState<Record<string, WarmupState>>({});

    const filtered = useMemo(() => {
        if (!events) return [];
        const q = search.trim().toLowerCase();
        return events.filter((event) => {
            if (statusFilter !== 'ALL' && event.status !== statusFilter) return false;
            if (!q) return true;
            return event.title.toLowerCase().includes(q) || event.venue.name.toLowerCase().includes(q);
        });
    }, [events, statusFilter, search]);

    const handlePrewarm = async (event: AdminEventRow) => {
        setWarmupStates((prev) => ({ ...prev, [event.id]: 'loading' }));
        try {
            // The admin events list doesn't include per-zone data (real backend keeps that on
            // the detail endpoint) — fetch it on demand for rows sourced from live data.
            let zones = event.zones;
            if (zones.length === 0) {
                const detail = await fetchEventById(event.id);
                zones = detail.event.zones.map((z) => ({
                    id: z.id,
                    name: z.name,
                    type: z.type,
                    price: z.price,
                    totalCapacity: z.total_capacity,
                    sold: Math.max(0, z.total_capacity - z.available_seats),
                }));
            }
            await Promise.all(
                zones.map((zone) =>
                    warmupTicketStock({ event_id: event.id, zone_id: zone.id, stock: zone.totalCapacity - zone.sold })
                )
            );
            setWarmupStates((prev) => ({ ...prev, [event.id]: 'success' }));
        } catch (err) {
            setWarmupStates((prev) => ({ ...prev, [event.id]: 'error' }));
            if (err instanceof ApiError) console.error(err.message);
        } finally {
            setTimeout(() => setWarmupStates((prev) => ({ ...prev, [event.id]: 'idle' })), 2500);
        }
    };

    return (
        <div className="rounded-3xl border border-line bg-surface-alt p-6 shadow-2xl space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="flex items-center gap-2 text-xs font-bold text-ink">
                    <CalendarRange className="h-4 w-4 text-primary" />
                    <span>All Events</span>
                    {events && <span className="font-mono font-normal text-muted">({filtered.length})</span>}
                </h3>
                <div className="relative">
                    <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
                    <input
                        type="search"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search event or venue…"
                        className="w-56 rounded-lg border border-line bg-surface py-1.5 pl-8 pr-3 text-xs text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/40"
                    />
                </div>
            </div>

            <div role="tablist" aria-label="Filter by status" className="flex flex-wrap gap-1.5">
                {STATUS_TAB_KEYS.map((key) => (
                    <button
                        key={key}
                        type="button"
                        role="tab"
                        aria-selected={statusFilter === key}
                        onClick={() => setStatusFilter(key)}
                        className={cn(
                            'rounded-lg px-2.5 py-1 text-[11px] font-semibold transition border',
                            statusFilter === key ? 'bg-primary text-white border-primary' : 'border-line bg-surface text-muted hover:text-ink'
                        )}
                    >
                        {key === 'ALL' ? t.admin.common.allStatuses : t.admin.events[STATUS_LABEL_KEY[key]]}
                    </button>
                ))}
            </div>

            {!events ? (
                <div className="space-y-2">
                    {Array.from({ length: 5 }).map((_, i) => (
                        <div key={i} className="tp-shimmer h-14 rounded-lg border border-line bg-surface" />
                    ))}
                </div>
            ) : filtered.length === 0 ? (
                <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-line py-10 text-center">
                    <Inbox className="h-6 w-6 text-muted" />
                    <p className="text-xs text-muted">{t.admin.common.noResults}</p>
                </div>
            ) : (
                <div className="overflow-x-auto rounded-xl border border-line">
                    <table className="w-full text-left text-xs">
                        <thead className="bg-surface text-[10px] uppercase tracking-wide text-muted">
                            <tr>
                                <th className="px-3 py-2 font-semibold">{t.admin.events.columnEvent}</th>
                                <th className="px-3 py-2 font-semibold">{t.admin.events.columnVenue}</th>
                                <th className="px-3 py-2 font-semibold">{t.admin.events.columnDate}</th>
                                <th className="px-3 py-2 font-semibold">{t.admin.events.columnStatus}</th>
                                <th className="px-3 py-2 font-semibold">{t.admin.events.columnSales}</th>
                                <th className="px-3 py-2 font-semibold text-right">{t.admin.events.columnRevenue}</th>
                                <th className="px-3 py-2 font-semibold text-right">{t.admin.common.actions}</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.map((event) => {
                                const warmup = warmupStates[event.id] ?? 'idle';
                                return (
                                    <tr key={event.id} className="border-t border-line transition hover:bg-surface">
                                        <td className="px-3 py-2.5">
                                            <div className="flex items-center gap-2.5">
                                                <img src={event.bannerUrl} alt="" className="h-9 w-14 rounded-lg object-cover border border-line shrink-0" />
                                                <div className="min-w-0">
                                                    <div className="font-semibold text-ink truncate max-w-[220px]">{event.title}</div>
                                                    <div className="text-[10px] text-muted">{event.category}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-3 py-2.5 text-muted max-w-[160px] truncate">{event.venue.name}</td>
                                        <td className="px-3 py-2.5 font-mono text-muted whitespace-nowrap">{formatDate(event.eventDate)}</td>
                                        <td className="px-3 py-2.5">
                                            <Badge tone={STATUS_TONE[event.status]}>{t.admin.events[STATUS_LABEL_KEY[event.status]]}</Badge>
                                        </td>
                                        <td className="px-3 py-2.5">
                                            <SalesProgress sold={event.ticketsSold} total={event.totalCapacity} />
                                        </td>
                                        <td className="px-3 py-2.5 text-right font-mono font-semibold text-ink">{formatBaht(event.revenue)}</td>
                                        <td className="px-3 py-2.5">
                                            <div className="flex items-center justify-end gap-1.5">
                                                <button
                                                    type="button"
                                                    onClick={() => setDetailEvent(event)}
                                                    className="p-2 rounded-lg text-muted hover:text-ink hover:bg-surface-alt transition"
                                                    aria-label={`View ${event.title}`}
                                                    title={t.admin.common.viewDetails}
                                                >
                                                    <Eye className="w-3.5 h-3.5" />
                                                </button>
                                                <Link
                                                    href={`/admin/events/${event.id}/seats`}
                                                    className="p-2 rounded-lg text-muted hover:text-primary hover:bg-primary/10 transition"
                                                    aria-label={`Configure seats for ${event.title}`}
                                                    title={t.admin.common.configureSeats}
                                                >
                                                    <Settings2 className="w-3.5 h-3.5" />
                                                </Link>
                                                <button
                                                    type="button"
                                                    disabled={warmup === 'loading'}
                                                    onClick={() => handlePrewarm(event)}
                                                    className={cn(
                                                        'p-2 rounded-lg transition disabled:opacity-50',
                                                        warmup === 'success'
                                                            ? 'text-success bg-success/10'
                                                            : warmup === 'error'
                                                            ? 'text-danger bg-danger/10'
                                                            : 'text-muted hover:text-gold hover:bg-gold/10'
                                                    )}
                                                    aria-label={`Pre-warm stock for ${event.title}`}
                                                    title={t.admin.common.prewarmStock}
                                                >
                                                    {warmup === 'loading' ? (
                                                        <Zap className="w-3.5 h-3.5 animate-pulse" />
                                                    ) : warmup === 'success' ? (
                                                        <Check className="w-3.5 h-3.5" />
                                                    ) : warmup === 'error' ? (
                                                        <X className="w-3.5 h-3.5" />
                                                    ) : (
                                                        <Zap className="w-3.5 h-3.5" />
                                                    )}
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}

            <EventDetailDrawer event={detailEvent} onClose={() => setDetailEvent(null)} />
        </div>
    );
}
