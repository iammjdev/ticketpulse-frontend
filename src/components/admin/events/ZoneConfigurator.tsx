'use client';

import React, { useState } from 'react';
import { Zap, Save, Armchair, Users2, Check, AlertTriangle, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import { warmupTicketStock, ApiError } from '@/lib/api';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import EventBanner from '@/components/ui/EventBanner';
import SeatLayoutGenerator from '@/components/admin/events/SeatLayoutGenerator';
import AISeatMapUploaderModal from '@/components/seat-map/AISeatMapUploaderModal';
import type { AdminEventRow, AdminZoneRow } from '@/types/adminEvents';

interface ZoneEditState {
    name: string;
    rows: string;
    cols: string;
    capacity: string;
    price: string;
    saved: boolean;
}

function defaultGrid(totalCapacity: number): { rows: number; cols: number } {
    const cols = Math.max(1, Math.ceil(Math.sqrt(totalCapacity)));
    const rows = Math.max(1, Math.ceil(totalCapacity / cols));
    return { rows, cols };
}

function toEditState(zone: AdminZoneRow): ZoneEditState {
    const { rows, cols } = defaultGrid(zone.totalCapacity);
    return {
        name: zone.name,
        rows: String(rows),
        cols: String(cols),
        capacity: String(zone.totalCapacity),
        price: String(zone.price),
        saved: true,
    };
}

function SeatGridPreview({ rows, cols }: { rows: number; cols: number }) {
    const displayRows = Math.min(rows, 8);
    const displayCols = Math.min(cols, 18);
    return (
        <div className="rounded-lg border border-line bg-surface p-3">
            <div className="grid gap-[3px]" style={{ gridTemplateColumns: `repeat(${displayCols}, minmax(0, 1fr))` }}>
                {Array.from({ length: displayRows * displayCols }).map((_, i) => (
                    <div key={i} className="aspect-square rounded-[2px] bg-primary/40" />
                ))}
            </div>
            {(rows > displayRows || cols > displayCols) && (
                <p className="text-[10px] text-muted mt-2 text-center">Scaled preview — {rows}×{cols} actual grid</p>
            )}
        </div>
    );
}

type WarmupState = 'idle' | 'loading' | 'success' | 'error';

function ZoneCard({ eventId, zone }: { eventId: string; zone: AdminZoneRow }) {
    const [edit, setEdit] = useState<ZoneEditState>(() => toEditState(zone));
    const [warmup, setWarmup] = useState<WarmupState>('idle');
    const [warmupMessage, setWarmupMessage] = useState<string | null>(null);
    const isSeated = zone.type === 'SEATED';

    const computedCapacity = isSeated ? (Number(edit.rows) || 0) * (Number(edit.cols) || 0) : Number(edit.capacity) || 0;

    const handleFieldChange = (patch: Partial<ZoneEditState>) => {
        setEdit((prev) => ({ ...prev, ...patch, saved: false }));
    };

    const handleSave = () => {
        setEdit((prev) => ({ ...prev, saved: true }));
    };

    const handlePrewarm = async () => {
        setWarmup('loading');
        setWarmupMessage(null);
        try {
            const stock = Math.max(0, computedCapacity - zone.sold);
            const res = await warmupTicketStock({ event_id: eventId, zone_id: zone.id, stock });
            setWarmup('success');
            setWarmupMessage(res.message);
        } catch (err) {
            setWarmup('error');
            setWarmupMessage(err instanceof ApiError ? err.message : 'Failed to reach warmup endpoint.');
        }
    };

    return (
        <div className="rounded-2xl border border-line bg-surface-alt p-5 space-y-4">
            <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2">
                    <span className="grid place-items-center h-9 w-9 rounded-xl bg-primary/15 border border-primary/30 text-primary shrink-0">
                        {isSeated ? <Armchair className="w-4 h-4" /> : <Users2 className="w-4 h-4" />}
                    </span>
                    <div>
                        <div className="text-sm font-bold text-ink">{edit.name}</div>
                        <Badge tone="neutral">{zone.type}</Badge>
                    </div>
                </div>
                <div className="text-right">
                    <div className="text-[10px] uppercase tracking-wide text-muted">Sold</div>
                    <div className="font-mono text-xs text-ink">{zone.sold}/{computedCapacity}</div>
                </div>
            </div>

            {isSeated ? (
                <div className="grid grid-cols-2 gap-3">
                    <div>
                        <label className="block text-[10px] uppercase tracking-wide text-muted mb-1">Rows</label>
                        <input
                            type="number"
                            min={1}
                            value={edit.rows}
                            onChange={(e) => handleFieldChange({ rows: e.target.value })}
                            className="w-full rounded-lg border border-line bg-surface px-2.5 py-2 text-xs text-ink focus:outline-none focus:ring-2 focus:ring-primary/30"
                        />
                    </div>
                    <div>
                        <label className="block text-[10px] uppercase tracking-wide text-muted mb-1">Columns</label>
                        <input
                            type="number"
                            min={1}
                            value={edit.cols}
                            onChange={(e) => handleFieldChange({ cols: e.target.value })}
                            className="w-full rounded-lg border border-line bg-surface px-2.5 py-2 text-xs text-ink focus:outline-none focus:ring-2 focus:ring-primary/30"
                        />
                    </div>
                </div>
            ) : (
                <div>
                    <label className="block text-[10px] uppercase tracking-wide text-muted mb-1">Standing Capacity</label>
                    <input
                        type="number"
                        min={1}
                        value={edit.capacity}
                        onChange={(e) => handleFieldChange({ capacity: e.target.value })}
                        className="w-full rounded-lg border border-line bg-surface px-2.5 py-2 text-xs text-ink focus:outline-none focus:ring-2 focus:ring-primary/30"
                    />
                </div>
            )}

            <div>
                <label className="block text-[10px] uppercase tracking-wide text-muted mb-1">Price Tier (฿)</label>
                <input
                    type="number"
                    min={0}
                    value={edit.price}
                    onChange={(e) => handleFieldChange({ price: e.target.value })}
                    className="w-full rounded-lg border border-line bg-surface px-2.5 py-2 text-xs text-ink focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
            </div>

            {isSeated && <SeatGridPreview rows={Number(edit.rows) || 0} cols={Number(edit.cols) || 0} />}

            <div className="flex items-center gap-2 text-[11px]">
                <span className="text-muted">Total capacity:</span>
                <span className="font-mono font-semibold text-ink">{computedCapacity.toLocaleString('en-US')}</span>
            </div>

            <div className="flex flex-col gap-2 pt-1">
                <Button variant="secondary" className="w-full text-xs" onClick={handleSave} disabled={edit.saved}>
                    {edit.saved ? <Check className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
                    {edit.saved ? 'Saved' : 'Save Changes'}
                </Button>
                <Button
                    className={cn('w-full text-xs', warmup === 'success' && 'from-success to-success')}
                    isLoading={warmup === 'loading'}
                    onClick={handlePrewarm}
                >
                    <Zap className="w-3.5 h-3.5" />
                    Pre-warm Stock to Redis
                </Button>
                {warmupMessage && (
                    <div
                        className={cn(
                            'flex items-start gap-1.5 rounded-lg border px-2.5 py-2 text-[10px]',
                            warmup === 'success' ? 'border-success/30 bg-success/10 text-success' : 'border-danger/30 bg-danger/10 text-danger'
                        )}
                    >
                        {warmup === 'success' ? <Check className="w-3 h-3 shrink-0 mt-0.5" /> : <AlertTriangle className="w-3 h-3 shrink-0 mt-0.5" />}
                        <span>{warmupMessage}</span>
                    </div>
                )}
            </div>
        </div>
    );
}

export default function ZoneConfigurator({ event, onZonesChanged }: { event: AdminEventRow; onZonesChanged?: () => void }) {
    const [showAIModal, setShowAIModal] = useState(false);

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4 rounded-2xl border border-line bg-surface-alt p-5">
                <EventBanner src={event.bannerUrl} className="h-16 w-24 rounded-xl object-cover border border-line shrink-0" />
                <div className="min-w-0 flex-1">
                    <h2 className="text-base font-black text-ink truncate">{event.title}</h2>
                    <p className="text-xs text-muted">
                        {event.venue.name} · {new Date(event.eventDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </p>
                </div>
                <Button variant="secondary" className="shrink-0 text-xs" onClick={() => setShowAIModal(true)}>
                    <Sparkles className="w-3.5 h-3.5" />
                    AI Auto-Build Map
                </Button>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {event.zones.map((zone) => (
                    <ZoneCard key={zone.id} eventId={event.id} zone={zone} />
                ))}
            </div>

            <SeatLayoutGenerator eventId={event.id} zones={event.zones} />

            <AISeatMapUploaderModal
                eventId={event.id}
                open={showAIModal}
                onClose={() => setShowAIModal(false)}
                onGenerated={() => onZonesChanged?.()}
            />
        </div>
    );
}
