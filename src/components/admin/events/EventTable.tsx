'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Search, CalendarRange, Eye, Settings2, Zap, Inbox, Check, X, Pencil, Trash2, AlertCircle, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { warmupTicketStock, fetchEventById, fetchAdminCategories, fetchAdminVenues, ApiError } from '@/lib/api';
import { useDictionary } from '@/store/useLanguageStore';
import type { Dictionary } from '@/lib/i18n/dictionary';
import Badge, { type BadgeTone } from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import EventBanner from '@/components/ui/EventBanner';
import ConfirmationModal from '@/components/ui/ConfirmationModal';
import MoreActionsDropdown from '@/components/ui/MoreActionsDropdown';
import ImagePreviewUploader from '@/components/ui/ImagePreviewUploader';
import RichContentEditor from '@/components/admin/events/RichContentEditor';
import EventStructuredContentEditor from '@/components/admin/events/EventStructuredContentEditor';
import { EMPTY_RICH_CONTENT, draftFromParsed, parseRichContent, serializeRichContent, type RichContentDraft } from '@/lib/richContent';
import { toast } from '@/store/useToastStore';
import type { AdminEventRow } from '@/types/adminEvents';
import type { EventStatus } from '@/lib/api';
import AsyncCombobox, { type AsyncComboboxOption } from '@/components/ui/AsyncCombobox';
import CategoryModal from '@/components/admin/catalog/CategoryModal';
import VenueModal from '@/components/admin/catalog/VenueModal';

const STATUS_TONE: Record<EventStatus, BadgeTone> = {
    UPCOMING: 'primary',
    PRE_WAITING: 'gold',
    LIVE: 'success',
    ENDED: 'neutral',
    CANCELLED: 'danger',
};

const STATUS_LABEL_KEY: Record<Exclude<EventStatus, 'CANCELLED'>, keyof Dictionary['admin']['events']> = {
    UPCOMING: 'statusUpcoming',
    PRE_WAITING: 'statusPreWaiting',
    LIVE: 'statusLive',
    ENDED: 'statusEnded',
};

const LIFECYCLE_STATUSES: EventStatus[] = ['UPCOMING', 'PRE_WAITING', 'LIVE', 'ENDED', 'CANCELLED'];

// Terminal, hard-to-reverse status transitions — these get a confirmation modal instead of
// applying on select.
const TERMINAL_STATUSES: EventStatus[] = ['ENDED', 'CANCELLED'];

const STATUS_TAB_KEYS: (Exclude<EventStatus, 'CANCELLED'> | 'ALL')[] = ['ALL', 'UPCOMING', 'PRE_WAITING', 'LIVE', 'ENDED'];

function statusLabel(t: Dictionary, status: EventStatus): string {
    if (status === 'CANCELLED') return 'Cancelled';
    return t.admin.events[STATUS_LABEL_KEY[status]];
}

function formatDate(iso: string) {
    return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function toDateTimeLocal(iso: string): string {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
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
                    <EventBanner src={event.bannerUrl} className="w-full h-36 object-cover rounded-xl border border-line" />
                    <div className="flex flex-wrap items-center gap-2">
                        <Badge tone={STATUS_TONE[event.status]}>{statusLabel(t, event.status)}</Badge>
                        {event.category && <Badge tone="neutral">{event.category.name}</Badge>}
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

export interface EditEventInput {
    venueId: string;
    categoryId: string;
    title: string;
    description: string;
    bannerUrl: string;
    descriptionRich: string;
    eventDate: string;
    requiresIdVerification: boolean;
}

function EditEventModal({
    event,
    onClose,
    onSubmit,
}: {
    event: AdminEventRow | null;
    onClose: () => void;
    onSubmit: (eventId: string, input: EditEventInput) => Promise<string | null>;
}) {
    const [venueId, setVenueId] = useState('');
    const [venueOption, setVenueOption] = useState<AsyncComboboxOption | null>(null);
    const [venueQuickCreateOpen, setVenueQuickCreateOpen] = useState(false);
    const [venueQuickCreateQuery, setVenueQuickCreateQuery] = useState('');

    const [categoryId, setCategoryId] = useState('');
    const [categoryOption, setCategoryOption] = useState<AsyncComboboxOption | null>(null);
    const [categoryQuickCreateOpen, setCategoryQuickCreateOpen] = useState(false);
    const [categoryQuickCreateQuery, setCategoryQuickCreateQuery] = useState('');

    const fetchVenueOptions = async (query: string, page: number) => {
        const res = await fetchAdminVenues({ search: query, page, limit: 20 });
        return {
            options: res.venues.map((v) => ({ id: v.id, label: v.name, sublabel: v.city || v.location })),
            hasMore: page < res.total_pages,
        };
    };

    const fetchCategoryOptions = async (query: string, page: number) => {
        const res = await fetchAdminCategories({ search: query, page, limit: 20 });
        return {
            options: res.categories.map((c) => ({ id: c.id, label: c.name })),
            hasMore: page < res.total_pages,
        };
    };

    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [bannerUrl, setBannerUrl] = useState('');
    const [eventDate, setEventDate] = useState('');
    const [requiresIdVerification, setRequiresIdVerification] = useState(false);
    const [richContent, setRichContent] = useState<RichContentDraft>(EMPTY_RICH_CONTENT);
    const [richContentOpen, setRichContentOpen] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (!event) return;
        let cancelled = false;
        (async () => {
            setLoading(true);
            setRichContentOpen(false);
            setError(null);
            try {
                const detailRes = await fetchEventById(event.id);
                if (cancelled) return;
                setVenueId(detailRes.event.venue.id);
                setVenueOption({ id: detailRes.event.venue.id, label: detailRes.event.venue.name, sublabel: detailRes.event.venue.city || detailRes.event.venue.location });
                setCategoryId(detailRes.event.category?.id ?? '');
                setCategoryOption(detailRes.event.category ? { id: detailRes.event.category.id, label: detailRes.event.category.name } : null);
                setTitle(detailRes.event.title);
                setDescription(detailRes.event.description);
                setBannerUrl(detailRes.event.banner_url);
                setRichContent(draftFromParsed(parseRichContent(detailRes.event.description_rich)));
                setEventDate(toDateTimeLocal(detailRes.event.event_date));
                setRequiresIdVerification(detailRes.event.requires_id_verification);
            } catch (err) {
                if (!cancelled) setError(err instanceof ApiError ? err.message : 'Failed to load event details.');
            } finally {
                if (!cancelled) setLoading(false);
            }
        })();
        return () => {
            cancelled = true;
        };
    }, [event]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!event) return;
        setSubmitting(true);
        setError(null);
        const failure = await onSubmit(event.id, {
            venueId,
            categoryId,
            title,
            description,
            bannerUrl,
            descriptionRich: serializeRichContent(richContent),
            eventDate: new Date(eventDate).toISOString(),
            requiresIdVerification,
        });
        setSubmitting(false);
        if (failure) {
            setError(failure);
            return;
        }
        onClose();
    };

    const editEventFormId = 'edit-event-form';

    return (
        <Modal
            open={!!event}
            onClose={onClose}
            labelledBy="edit-event-title"
            title={event ? `Edit — ${event.title}` : ''}
            icon={<Pencil className="h-5 w-5" />}
            size="lg"
            footer={
                <>
                    <Button type="button" variant="ghost" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button type="submit" form={editEventFormId} isLoading={submitting} disabled={loading}>
                        Save Changes
                    </Button>
                </>
            }
        >
            {loading ? (
                <div className="space-y-2">
                    {Array.from({ length: 4 }).map((_, i) => (
                        <div key={i} className="tp-shimmer h-9 rounded-xl border border-line bg-surface" />
                    ))}
                </div>
            ) : (
                <form id={editEventFormId} onSubmit={handleSubmit} className="space-y-3">
                    {error && (
                        <div role="alert" className="flex items-center gap-2 rounded-xl bg-danger/10 border border-danger/30 text-danger text-xs px-3 py-2">
                            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                            <span>{error}</span>
                        </div>
                    )}
                    <label className="block space-y-1">
                        <span className="text-xs font-semibold text-ink">Title</span>
                        <input
                            required
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            className="w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-primary/30"
                        />
                    </label>
                    <label className="block space-y-1">
                        <span className="text-xs font-semibold text-ink">Description</span>
                        <textarea
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            rows={3}
                            className="w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm text-ink resize-none focus:outline-none focus:ring-2 focus:ring-primary/30"
                        />
                    </label>
                    <ImagePreviewUploader
                        label="Banner Image"
                        value={bannerUrl}
                        onChange={setBannerUrl}
                        showLivePreview
                        previewContext={{
                            title: title || undefined,
                            venueName: venueOption?.label,
                            dateLabel: eventDate ? formatDate(new Date(eventDate).toISOString()) : undefined,
                        }}
                    />
                    <div className="grid grid-cols-2 gap-3">
                        <label className="block space-y-1">
                            <span className="text-xs font-semibold text-ink">Venue</span>
                            <AsyncCombobox
                                value={venueId || null}
                                onChange={(id, option) => {
                                    setVenueId(id ?? '');
                                    setVenueOption(option);
                                }}
                                selectedOption={venueOption}
                                fetchOptions={fetchVenueOptions}
                                placeholder="Search venues…"
                                quickCreateLabel="Create new venue"
                                onQuickCreate={(query) => {
                                    setVenueQuickCreateQuery(query);
                                    setVenueQuickCreateOpen(true);
                                }}
                            />
                        </label>
                        <label className="block space-y-1">
                            <span className="text-xs font-semibold text-ink">Event date</span>
                            <input
                                required
                                type="datetime-local"
                                value={eventDate}
                                onChange={(e) => setEventDate(e.target.value)}
                                className="w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-primary/30"
                            />
                        </label>
                    </div>
                    <label className="block space-y-1">
                        <span className="text-xs font-semibold text-ink">Category</span>
                        <AsyncCombobox
                            value={categoryId || null}
                            onChange={(id, option) => {
                                setCategoryId(id ?? '');
                                setCategoryOption(option);
                            }}
                            selectedOption={categoryOption}
                            fetchOptions={fetchCategoryOptions}
                            placeholder="Search categories…"
                            quickCreateLabel="Create new category"
                            onQuickCreate={(query) => {
                                setCategoryQuickCreateQuery(query);
                                setCategoryQuickCreateOpen(true);
                            }}
                        />
                    </label>
                    <label className="flex items-center gap-2 pt-1">
                        <input
                            type="checkbox"
                            checked={requiresIdVerification}
                            onChange={(e) => setRequiresIdVerification(e.target.checked)}
                            className="h-4 w-4 rounded border-line accent-primary"
                        />
                        <span className="text-xs font-semibold text-ink">Requires National ID / Passport verification</span>
                    </label>
                    <div className="rounded-xl border border-line overflow-hidden">
                        <button
                            type="button"
                            onClick={() => setRichContentOpen((o) => !o)}
                            className="w-full flex items-center justify-between px-3 py-2.5 text-xs font-semibold text-ink hover:bg-surface transition"
                        >
                            <span>Rich Content & Media (Optional)</span>
                            <ChevronDown className={cn('w-4 h-4 text-muted transition-transform', richContentOpen && 'rotate-180')} />
                        </button>
                        {richContentOpen && (
                            <div className="p-3 border-t border-line bg-surface space-y-4">
                                <div>
                                    <span className="text-xs font-semibold text-ink block mb-1.5">Overview</span>
                                    <RichContentEditor
                                        value={richContent.overview}
                                        onChange={(html) => setRichContent((prev) => ({ ...prev, overview: html }))}
                                        placeholder="Deep-dive event overview shown on the client Overview tab…"
                                    />
                                </div>
                                <EventStructuredContentEditor value={richContent} onChange={setRichContent} />
                            </div>
                        )}
                    </div>
                </form>
            )}
            <CategoryModal
                open={categoryQuickCreateOpen}
                initialName={categoryQuickCreateQuery}
                onClose={() => setCategoryQuickCreateOpen(false)}
                onCreated={(option) => {
                    setCategoryId(option.id);
                    setCategoryOption(option);
                }}
            />
            <VenueModal
                open={venueQuickCreateOpen}
                initialName={venueQuickCreateQuery}
                onClose={() => setVenueQuickCreateOpen(false)}
                onCreated={(option) => {
                    setVenueId(option.id);
                    setVenueOption(option);
                }}
            />
        </Modal>
    );
}

type WarmupState = 'idle' | 'loading' | 'success' | 'error';

interface EventTableProps {
    events: AdminEventRow[] | null;
    onStatusChange: (eventId: string, status: EventStatus) => Promise<string | null>;
    onEditEvent: (eventId: string, input: EditEventInput) => Promise<string | null>;
    onDeleteEvent: (eventId: string) => Promise<string | null>;
}

export default function EventTable({ events, onStatusChange, onEditEvent, onDeleteEvent }: EventTableProps) {
    const { t } = useDictionary();
    const [statusFilter, setStatusFilter] = useState<EventStatus | 'ALL'>('ALL');
    const [search, setSearch] = useState('');
    const [detailEvent, setDetailEvent] = useState<AdminEventRow | null>(null);
    const [editingEvent, setEditingEvent] = useState<AdminEventRow | null>(null);
    const [warmupStates, setWarmupStates] = useState<Record<string, WarmupState>>({});
    const [rowError, setRowError] = useState<string | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<AdminEventRow | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const [statusChangeTarget, setStatusChangeTarget] = useState<{ event: AdminEventRow; status: EventStatus } | null>(null);
    const [isChangingStatus, setIsChangingStatus] = useState(false);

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
            toast.success(`Stock pre-warmed for "${event.title}".`);
        } catch (err) {
            setWarmupStates((prev) => ({ ...prev, [event.id]: 'error' }));
            toast.error(err instanceof ApiError ? err.message : 'Failed to pre-warm stock.');
        } finally {
            setTimeout(() => setWarmupStates((prev) => ({ ...prev, [event.id]: 'idle' })), 2500);
        }
    };

    const confirmDelete = async () => {
        if (!deleteTarget) return;
        setIsDeleting(true);
        setRowError(null);
        const failure = await onDeleteEvent(deleteTarget.id);
        setIsDeleting(false);
        if (failure) setRowError(failure);
        setDeleteTarget(null);
    };

    const requestStatusChange = (event: AdminEventRow, status: EventStatus) => {
        if (TERMINAL_STATUSES.includes(status)) {
            setStatusChangeTarget({ event, status });
            return;
        }
        applyStatusChange(event.id, status);
    };

    const applyStatusChange = async (eventId: string, status: EventStatus) => {
        const failure = await onStatusChange(eventId, status);
        if (failure) setRowError(failure);
    };

    const confirmStatusChange = async () => {
        if (!statusChangeTarget) return;
        setIsChangingStatus(true);
        await applyStatusChange(statusChangeTarget.event.id, statusChangeTarget.status);
        setIsChangingStatus(false);
        setStatusChangeTarget(null);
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

            {rowError && (
                <div role="alert" className="flex items-center gap-2 rounded-xl bg-danger/10 border border-danger/30 text-danger text-xs px-3 py-2">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    <span>{rowError}</span>
                </div>
            )}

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
                    <table className="w-full min-w-[880px] text-left text-xs">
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
                                                <EventBanner src={event.bannerUrl} className="h-9 w-14 rounded-lg object-cover border border-line shrink-0" />
                                                <div className="min-w-0">
                                                    <div className="font-semibold text-ink truncate max-w-[220px]">{event.title}</div>
                                                    {event.category && <div className="text-[10px] text-muted">{event.category.name}</div>}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-3 py-2.5 text-muted max-w-[160px] truncate">{event.venue.name}</td>
                                        <td className="px-3 py-2.5 font-mono text-muted whitespace-nowrap">{formatDate(event.eventDate)}</td>
                                        <td className="px-3 py-2.5">
                                            <select
                                                value={event.status}
                                                onChange={(e) => requestStatusChange(event, e.target.value as EventStatus)}
                                                className={cn(
                                                    'rounded-lg border bg-surface px-2 py-1 text-[10px] font-bold uppercase tracking-wide focus:outline-none focus:ring-2 focus:ring-primary/30',
                                                    STATUS_TONE[event.status] === 'success'
                                                        ? 'border-success/30 text-success'
                                                        : STATUS_TONE[event.status] === 'gold'
                                                        ? 'border-gold/30 text-gold'
                                                        : STATUS_TONE[event.status] === 'danger'
                                                        ? 'border-danger/30 text-danger'
                                                        : 'border-line text-ink'
                                                )}
                                            >
                                                {LIFECYCLE_STATUSES.map((s) => (
                                                    <option key={s} value={s}>
                                                        {statusLabel(t, s)}
                                                    </option>
                                                ))}
                                            </select>
                                        </td>
                                        <td className="px-3 py-2.5">
                                            <SalesProgress sold={event.ticketsSold} total={event.totalCapacity} />
                                        </td>
                                        <td className="px-3 py-2.5 text-right font-mono font-semibold text-ink">{formatBaht(event.revenue)}</td>
                                        <td className="px-3 py-2.5 text-right">
                                            <div className="flex justify-end">
                                                <MoreActionsDropdown
                                                    ariaLabel={`Actions for ${event.title}`}
                                                    items={[
                                                        {
                                                            label: t.admin.common.viewDetails,
                                                            icon: <Eye />,
                                                            onClick: () => setDetailEvent(event),
                                                        },
                                                        {
                                                            label: 'Edit event',
                                                            icon: <Pencil />,
                                                            onClick: () => setEditingEvent(event),
                                                        },
                                                        {
                                                            label: t.admin.common.configureSeats,
                                                            icon: <Settings2 />,
                                                            href: `/admin/events/${event.id}/seats`,
                                                        },
                                                        {
                                                            label:
                                                                warmup === 'loading'
                                                                    ? 'Pre-warming…'
                                                                    : warmup === 'success'
                                                                    ? 'Warmed up!'
                                                                    : warmup === 'error'
                                                                    ? 'Pre-warm failed'
                                                                    : t.admin.common.prewarmStock,
                                                            icon: warmup === 'success' ? <Check /> : warmup === 'error' ? <X /> : <Zap />,
                                                            tone: warmup === 'success' ? 'success' : warmup === 'error' ? 'danger' : 'default',
                                                            disabled: warmup === 'loading',
                                                            onClick: () => handlePrewarm(event),
                                                        },
                                                        {
                                                            label: 'Delete event',
                                                            icon: <Trash2 />,
                                                            tone: 'danger',
                                                            onClick: () => setDeleteTarget(event),
                                                        },
                                                    ]}
                                                />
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
            <EditEventModal event={editingEvent} onClose={() => setEditingEvent(null)} onSubmit={onEditEvent} />

            <ConfirmationModal
                isOpen={!!deleteTarget}
                onClose={() => setDeleteTarget(null)}
                onConfirm={confirmDelete}
                title={`Delete "${deleteTarget?.title ?? ''}"?`}
                description="This cannot be undone, and only succeeds if no one has an active or completed order for it."
                confirmText="Delete Event"
                variant="danger"
                isLoading={isDeleting}
            />

            <ConfirmationModal
                isOpen={!!statusChangeTarget}
                onClose={() => setStatusChangeTarget(null)}
                onConfirm={confirmStatusChange}
                title={`Mark "${statusChangeTarget?.event.title ?? ''}" as ${statusChangeTarget ? statusLabel(t, statusChangeTarget.status) : ''}?`}
                description="This is a terminal lifecycle change — the event will stop accepting new sales."
                confirmText="Confirm"
                variant="warning"
                isLoading={isChangingStatus}
            />
        </div>
    );
}
