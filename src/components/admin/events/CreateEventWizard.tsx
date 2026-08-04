'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check, ChevronLeft, ChevronRight, Plus, Trash2, CheckCircle2, AlertTriangle, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { createAdminEvent, fetchAdminCategories, fetchAdminVenues, ApiError, type CreateEventPayload, type EventStatus } from '@/lib/api';
import { type EventZoneDraft } from '@/types/adminEvents';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import ImagePreviewUploader from '@/components/ui/ImagePreviewUploader';
import RichContentEditor from '@/components/admin/events/RichContentEditor';
import EventStructuredContentEditor from '@/components/admin/events/EventStructuredContentEditor';
import { EMPTY_RICH_CONTENT, serializeRichContent, type RichContentDraft } from '@/lib/richContent';
import AsyncCombobox, { type AsyncComboboxOption } from '@/components/ui/AsyncCombobox';
import CategoryModal from '@/components/admin/catalog/CategoryModal';
import VenueModal from '@/components/admin/catalog/VenueModal';

const STEPS = [
    { id: 1, label: 'Details' },
    { id: 2, label: 'Venue & Schedule' },
    { id: 3, label: 'Zones & Pricing' },
    { id: 4, label: 'Rich Content (Optional)' },
] as const;

const DEFAULT_ZONES: EventZoneDraft[] = [
    { localId: 'z1', name: 'VIP', type: 'SEATED', price: '5000', totalCapacity: '200' },
    { localId: 'z2', name: 'CAT 1', type: 'SEATED', price: '2500', totalCapacity: '800' },
    { localId: 'z3', name: 'GA Standing', type: 'STANDING', price: '1200', totalCapacity: '2000' },
];

const textareaClass =
    'w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary resize-none';
const selectClass =
    'w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary';
const labelClass = 'block text-xs font-semibold text-ink mb-1.5';

export default function CreateEventWizard() {
    const router = useRouter();
    const bodyRef = useRef<HTMLDivElement>(null);
    const [step, setStep] = useState(1);
    const [submitting, setSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState<string | null>(null);
    const [createdEventId, setCreatedEventId] = useState<string | null>(null);

    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [bannerUrl, setBannerUrl] = useState('');

    const [venueId, setVenueId] = useState<string | null>(null);
    const [venueOption, setVenueOption] = useState<AsyncComboboxOption | null>(null);
    const [venueQuickCreateOpen, setVenueQuickCreateOpen] = useState(false);
    const [venueQuickCreateQuery, setVenueQuickCreateQuery] = useState('');

    const [categoryId, setCategoryId] = useState<string | null>(null);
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

    const [eventDate, setEventDate] = useState('');
    const [status, setStatus] = useState<EventStatus>('UPCOMING');

    const [zones, setZones] = useState<EventZoneDraft[]>(DEFAULT_ZONES);
    const [richContent, setRichContent] = useState<RichContentDraft>(EMPTY_RICH_CONTENT);

    useEffect(() => {
        bodyRef.current?.scrollTo({ top: 0 });
    }, [step]);

    const step1Valid = title.trim().length > 0 && description.trim().length > 0;
    const step2Valid = !!venueId && eventDate.trim().length > 0;
    const step3Valid =
        zones.length > 0 &&
        zones.every((z) => z.name.trim().length > 0 && Number(z.price) >= 0 && Number(z.totalCapacity) > 0 && z.totalCapacity.trim() !== '');

    const updateZone = (localId: string, patch: Partial<EventZoneDraft>) => {
        setZones((prev) => prev.map((z) => (z.localId === localId ? { ...z, ...patch } : z)));
    };

    const addZone = () => {
        setZones((prev) => [...prev, { localId: `z${Date.now()}`, name: '', type: 'SEATED', price: '0', totalCapacity: '' }]);
    };

    const removeZone = (localId: string) => {
        setZones((prev) => prev.filter((z) => z.localId !== localId));
    };

    const handleSubmit = async () => {
        if (!venueId) return;
        setSubmitting(true);
        setSubmitError(null);
        try {
            const payload: CreateEventPayload = {
                venue_id: venueId,
                category_id: categoryId ?? '',
                title: title.trim(),
                description: description.trim(),
                banner_url: bannerUrl.trim(),
                description_rich: serializeRichContent(richContent),
                event_date: new Date(eventDate).toISOString(),
                status,
                zones: zones.map((z) => ({
                    name: z.name.trim(),
                    type: z.type,
                    price: Number(z.price),
                    total_capacity: Number(z.totalCapacity),
                })),
            };
            const res = await createAdminEvent(payload);
            setCreatedEventId(res.event.id);
        } catch (err) {
            setSubmitError(err instanceof ApiError ? err.message : 'Failed to create event. Please try again.');
        } finally {
            setSubmitting(false);
        }
    };

    if (createdEventId) {
        return (
            <div className="rounded-3xl border border-line bg-surface-alt p-10 shadow-2xl flex flex-col items-center text-center gap-4 max-w-lg mx-auto">
                <span className="grid place-items-center h-14 w-14 rounded-2xl bg-success/15 border border-success/30 text-success">
                    <CheckCircle2 className="w-7 h-7" />
                </span>
                <div>
                    <h2 className="text-lg font-black text-ink">Event Created</h2>
                    <p className="text-xs text-muted mt-1">Redis stock was pre-warmed automatically for every zone.</p>
                </div>
                <div className="flex gap-3 w-full">
                    <Button variant="secondary" className="flex-1 text-xs" onClick={() => router.push('/admin/events')}>
                        Back to Events
                    </Button>
                    <Button className="flex-1 text-xs" onClick={() => router.push(`/admin/events/${createdEventId}/seats`)}>
                        Configure Seats
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <div
            className={cn(
                'flex flex-col bg-surface-alt border-line shadow-2xl h-[100dvh] w-full overflow-hidden',
                'fixed inset-0 z-[60]',
                'md:static md:z-auto md:h-auto md:max-h-[90vh] md:w-[95vw] md:max-w-5xl md:mx-auto md:rounded-3xl md:border'
            )}
        >
            <div className="mx-auto mt-2 mb-1 h-1.5 w-12 shrink-0 rounded-full bg-line md:hidden" />

            <div className="flex-none flex items-center justify-between gap-3 border-b border-line bg-surface-alt/95 px-5 py-4 backdrop-blur md:px-8">
                <div className="min-w-0">
                    <h2 className="truncate text-sm font-black text-ink md:text-base">Create New Event</h2>
                    <p className="mt-0.5 text-[11px] text-muted">
                        Step {step} of {STEPS.length} &middot; {STEPS[step - 1].label}
                    </p>
                </div>
                <button
                    type="button"
                    onClick={() => router.push('/admin/events')}
                    aria-label="Close wizard"
                    className="grid h-11 w-11 shrink-0 place-items-center rounded-xl text-muted transition hover:bg-surface hover:text-ink md:h-9 md:w-9"
                >
                    <X className="h-4 w-4" />
                </button>
            </div>

            <div className="flex-none overflow-x-auto border-b border-line tp-scroll-rail">
                <div className="flex min-w-max items-center gap-2 px-5 py-3 md:px-8">
                    {STEPS.map((s, i) => (
                        <React.Fragment key={s.id}>
                            <div className="flex items-center gap-2">
                                <span
                                    className={cn(
                                        'grid place-items-center h-7 w-7 rounded-full text-[11px] font-bold border shrink-0',
                                        step === s.id
                                            ? 'bg-primary text-white border-primary'
                                            : step > s.id
                                            ? 'bg-success/15 text-success border-success/30'
                                            : 'bg-surface text-muted border-line'
                                    )}
                                >
                                    {step > s.id ? <Check className="w-3.5 h-3.5" /> : s.id}
                                </span>
                                <span className={cn('hidden sm:inline text-xs font-semibold whitespace-nowrap', step === s.id ? 'text-ink' : 'text-muted')}>
                                    {s.label}
                                </span>
                            </div>
                            {i < STEPS.length - 1 && <div className="w-6 sm:w-10 h-px bg-line shrink-0" />}
                        </React.Fragment>
                    ))}
                </div>
            </div>

            <div ref={bodyRef} className="flex-1 overflow-y-auto overflow-x-hidden px-5 py-5 md:px-8 md:py-6">
                <div className="space-y-5">
                {step === 1 && (
                    <div className="space-y-4">
                        <div>
                            <label className={labelClass}>Event Title</label>
                            <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. NEON WAVE Festival 2026" />
                        </div>
                        <div>
                            <label className={labelClass}>Description</label>
                            <textarea
                                rows={4}
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                placeholder="What is this event about?"
                                className={textareaClass}
                            />
                        </div>
                        <ImagePreviewUploader
                            label="Banner Image"
                            value={bannerUrl}
                            onChange={setBannerUrl}
                            showLivePreview
                            previewContext={{
                                title: title || undefined,
                                category: categoryOption?.label,
                                price: Number(zones[0]?.price) || undefined,
                            }}
                        />
                        <div>
                            <label className={labelClass}>Category</label>
                            <AsyncCombobox
                                value={categoryId}
                                onChange={(id, option) => {
                                    setCategoryId(id);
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
                        </div>
                    </div>
                )}

                {step === 2 && (
                    <div className="space-y-5">
                        <div>
                            <label className={labelClass}>Venue</label>
                            <AsyncCombobox
                                value={venueId}
                                onChange={(id, option) => {
                                    setVenueId(id);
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
                        </div>
                        <div className="grid sm:grid-cols-2 gap-4">
                            <div>
                                <label className={labelClass}>Show Date & Time</label>
                                <input
                                    type="datetime-local"
                                    value={eventDate}
                                    onChange={(e) => setEventDate(e.target.value)}
                                    className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                                />
                            </div>
                            <div>
                                <label className={labelClass}>Initial Status</label>
                                <select value={status} onChange={(e) => setStatus(e.target.value as EventStatus)} className={selectClass}>
                                    <option value="UPCOMING">Upcoming</option>
                                    <option value="PRE_WAITING">Pre-Waiting</option>
                                    <option value="LIVE">Live</option>
                                </select>
                            </div>
                        </div>
                    </div>
                )}

                {step === 3 && (
                    <div className="space-y-3">
                        <div className="flex items-center justify-between">
                            <label className={labelClass}>Zones &amp; Pricing</label>
                            <button type="button" onClick={addZone} className="flex items-center gap-1 text-[11px] font-bold text-primary hover:opacity-80">
                                <Plus className="w-3.5 h-3.5" />
                                Add Zone
                            </button>
                        </div>
                        <div className="space-y-3">
                            {zones.map((zone) => (
                                <div key={zone.localId} className="rounded-xl border border-line bg-surface p-4 grid sm:grid-cols-[1.4fr_1fr_1fr_1fr_auto] gap-3 items-end">
                                    <div>
                                        <label className="block text-[10px] uppercase tracking-wide text-muted mb-1">Zone Name</label>
                                        <Input value={zone.name} onChange={(e) => updateZone(zone.localId, { name: e.target.value })} placeholder="VIP" />
                                    </div>
                                    <div>
                                        <label className="block text-[10px] uppercase tracking-wide text-muted mb-1">Type</label>
                                        <select
                                            value={zone.type}
                                            onChange={(e) => updateZone(zone.localId, { type: e.target.value as 'SEATED' | 'STANDING' })}
                                            className={selectClass}
                                        >
                                            <option value="SEATED">Seated</option>
                                            <option value="STANDING">Standing</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-[10px] uppercase tracking-wide text-muted mb-1">Capacity</label>
                                        <Input
                                            type="number"
                                            min={1}
                                            value={zone.totalCapacity}
                                            onChange={(e) => updateZone(zone.localId, { totalCapacity: e.target.value })}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-[10px] uppercase tracking-wide text-muted mb-1">Price (฿)</label>
                                        <Input
                                            type="number"
                                            min={0}
                                            value={zone.price}
                                            onChange={(e) => updateZone(zone.localId, { price: e.target.value })}
                                        />
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => removeZone(zone.localId)}
                                        disabled={zones.length <= 1}
                                        className="grid h-11 w-11 md:h-9 md:w-9 shrink-0 place-items-center rounded-lg text-muted hover:text-danger hover:bg-danger/10 transition disabled:opacity-30 disabled:pointer-events-none"
                                        aria-label={`Remove ${zone.name || 'zone'}`}
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {step === 4 && (
                    <div className="space-y-6">
                        <div>
                            <label className={labelClass}>Overview</label>
                            <RichContentEditor
                                value={richContent.overview}
                                onChange={(html) => setRichContent((prev) => ({ ...prev, overview: html }))}
                                placeholder="Deep-dive event overview shown on the client Overview tab…"
                            />
                        </div>
                        <EventStructuredContentEditor value={richContent} onChange={setRichContent} />
                    </div>
                )}

                {submitError && (
                    <div className="flex items-start gap-2 rounded-xl border border-danger/30 bg-danger/10 p-3 text-xs text-danger">
                        <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                        <span>{submitError}</span>
                    </div>
                )}
                </div>
            </div>

            <div className="flex-none flex items-center justify-between gap-2 border-t border-line bg-surface-alt/95 px-5 py-4 backdrop-blur md:px-8">
                <Button
                    variant="secondary"
                    className="min-h-11 text-xs md:min-h-0"
                    disabled={step === 1}
                    onClick={() => setStep((s) => Math.max(1, s - 1))}
                >
                    <ChevronLeft className="w-4 h-4" />
                    Back
                </Button>

                <div className="flex items-center gap-2">
                    {step === 3 && (
                        <Button variant="secondary" className="min-h-11 text-xs md:min-h-0" disabled={!step3Valid} isLoading={submitting} onClick={handleSubmit}>
                            Create Event
                        </Button>
                    )}
                    {step < 4 ? (
                        <Button
                            className="min-h-11 text-xs md:min-h-0"
                            disabled={(step === 1 && !step1Valid) || (step === 2 && !step2Valid) || (step === 3 && !step3Valid)}
                            onClick={() => setStep((s) => Math.min(4, s + 1))}
                        >
                            {step === 3 ? 'Add Rich Content' : 'Next'}
                            <ChevronRight className="w-4 h-4" />
                        </Button>
                    ) : (
                        <Button className="min-h-11 text-xs md:min-h-0" isLoading={submitting} onClick={handleSubmit}>
                            Create Event
                        </Button>
                    )}
                </div>
            </div>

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
        </div>
    );
}
