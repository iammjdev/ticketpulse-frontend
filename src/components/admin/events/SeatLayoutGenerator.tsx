'use client';

import React, { useMemo, useState } from 'react';
import { LayoutGrid, Save, Check, AlertTriangle } from 'lucide-react';
import Button from '@/components/ui/Button';
import { createAdminSeats, ApiError, type AdminSeatInput } from '@/lib/api';
import { SEAT_MAP_WORLD_HEIGHT, SEAT_MAP_WORLD_WIDTH, type Seat } from '@/types/seatMap';
import CanvasSeatMap from '@/components/seat-map/CanvasSeatMap';
import type { AdminZoneRow } from '@/types/adminEvents';

const ALPHABET = Array.from({ length: 26 }, (_, i) => String.fromCharCode(65 + i));
const ROW_SPACING = 34;
const MAX_COL_SPACING = 40;
const TOP_MARGIN = 90;
const SIDE_MARGIN = 60;

function rowLetter(startIndex: number, offset: number): string {
    return ALPHABET[(startIndex + offset) % ALPHABET.length];
}

function generateSeats(zoneId: string, rows: number, seatsPerRow: number, startLetterIndex: number): Seat[] {
    const usableWidth = SEAT_MAP_WORLD_WIDTH - SIDE_MARGIN * 2;
    const colSpacing = Math.min(MAX_COL_SPACING, usableWidth / Math.max(1, seatsPerRow));
    const startX = (SEAT_MAP_WORLD_WIDTH - (seatsPerRow - 1) * colSpacing) / 2;

    const seats: Seat[] = [];
    for (let r = 0; r < rows; r++) {
        const label = rowLetter(startLetterIndex, r);
        const y = TOP_MARGIN + r * ROW_SPACING;
        if (y > SEAT_MAP_WORLD_HEIGHT - 20) break;
        for (let n = 1; n <= seatsPerRow; n++) {
            seats.push({
                id: `preview-${zoneId}-${label}${n}`,
                zone_id: zoneId,
                event_id: '',
                row_label: label,
                seat_number: n,
                position_x: startX + (n - 1) * colSpacing,
                position_y: y,
                status: 'AVAILABLE',
            });
        }
    }
    return seats;
}

type SaveState = 'idle' | 'saving' | 'success' | 'error';

export default function SeatLayoutGenerator({ eventId, zones }: { eventId: string; zones: AdminZoneRow[] }) {
    const seatedZones = zones.filter((z) => z.type === 'SEATED');
    const [zoneId, setZoneId] = useState(seatedZones[0]?.id ?? '');
    const [rows, setRows] = useState(6);
    const [seatsPerRow, setSeatsPerRow] = useState(14);
    const [startLetter, setStartLetter] = useState('A');
    const [saveState, setSaveState] = useState<SaveState>('idle');
    const [saveMessage, setSaveMessage] = useState<string | null>(null);

    const activeZone = seatedZones.find((z) => z.id === zoneId);
    const startLetterIndex = ALPHABET.indexOf(startLetter);

    const previewSeats = useMemo(
        () => (zoneId ? generateSeats(zoneId, rows, seatsPerRow, startLetterIndex) : []),
        [zoneId, rows, seatsPerRow, startLetterIndex]
    );

    const zonePriceById = useMemo(() => {
        const zone = zones.find((z) => z.id === zoneId);
        return zone ? { [zone.id]: zone.price } : {};
    }, [zones, zoneId]);
    const emptySelection = useMemo(() => new Set<string>(), []);

    if (seatedZones.length === 0) {
        return null;
    }

    const handleSave = async () => {
        if (!zoneId || previewSeats.length === 0) return;
        setSaveState('saving');
        setSaveMessage(null);
        const payload: AdminSeatInput[] = previewSeats.map((s) => ({
            zone_id: s.zone_id,
            row_label: s.row_label,
            seat_number: s.seat_number,
            position_x: s.position_x,
            position_y: s.position_y,
        }));
        try {
            const res = await createAdminSeats(eventId, payload);
            setSaveState('success');
            setSaveMessage(`Saved ${res.count} seats for ${activeZone?.name}.`);
        } catch (err) {
            setSaveState('error');
            setSaveMessage(err instanceof ApiError ? err.message : 'Failed to save seat layout.');
        }
    };

    return (
        <div className="rounded-2xl border border-line bg-surface-alt p-5 space-y-5">
            <div className="flex items-center gap-2">
                <span className="grid place-items-center h-9 w-9 rounded-xl bg-accent/15 border border-accent/30 text-accent shrink-0">
                    <LayoutGrid className="w-4 h-4" />
                </span>
                <div>
                    <div className="text-sm font-bold text-ink">Seat Layout Generator</div>
                    <p className="text-[11px] text-muted">Auto-generate row/seat coordinates and publish them to the live seat map.</p>
                </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="col-span-2 sm:col-span-1">
                    <label className="block text-[10px] uppercase tracking-wide text-muted mb-1">Zone</label>
                    <select
                        value={zoneId}
                        onChange={(e) => setZoneId(e.target.value)}
                        className="w-full rounded-lg border border-line bg-surface px-2.5 py-2 text-xs text-ink focus:outline-none focus:ring-2 focus:ring-primary/30"
                    >
                        {seatedZones.map((z) => (
                            <option key={z.id} value={z.id}>{z.name}</option>
                        ))}
                    </select>
                </div>
                <div>
                    <label className="block text-[10px] uppercase tracking-wide text-muted mb-1">Row Count</label>
                    <input
                        type="number"
                        min={1}
                        max={26}
                        value={rows}
                        onChange={(e) => setRows(Math.max(1, Math.min(26, Number(e.target.value) || 1)))}
                        className="w-full rounded-lg border border-line bg-surface px-2.5 py-2 text-xs text-ink focus:outline-none focus:ring-2 focus:ring-primary/30"
                    />
                </div>
                <div>
                    <label className="block text-[10px] uppercase tracking-wide text-muted mb-1">Seats / Row</label>
                    <input
                        type="number"
                        min={1}
                        max={40}
                        value={seatsPerRow}
                        onChange={(e) => setSeatsPerRow(Math.max(1, Math.min(40, Number(e.target.value) || 1)))}
                        className="w-full rounded-lg border border-line bg-surface px-2.5 py-2 text-xs text-ink focus:outline-none focus:ring-2 focus:ring-primary/30"
                    />
                </div>
                <div>
                    <label className="block text-[10px] uppercase tracking-wide text-muted mb-1">Row Prefix</label>
                    <select
                        value={startLetter}
                        onChange={(e) => setStartLetter(e.target.value)}
                        className="w-full rounded-lg border border-line bg-surface px-2.5 py-2 text-xs text-ink focus:outline-none focus:ring-2 focus:ring-primary/30"
                    >
                        {ALPHABET.map((letter) => (
                            <option key={letter} value={letter}>{letter}</option>
                        ))}
                    </select>
                </div>
            </div>

            <CanvasSeatMap
                seats={previewSeats}
                zonePriceById={zonePriceById}
                selectedSeatIds={emptySelection}
                onSeatClick={() => {}}
                stageLabel="Preview"
                height={320}
            />

            <div className="flex items-center justify-between gap-3">
                <span className="text-[11px] text-muted">{previewSeats.length.toLocaleString()} seats will be generated</span>
                <Button onClick={handleSave} isLoading={saveState === 'saving'} disabled={previewSeats.length === 0}>
                    {saveState === 'success' ? <Check className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
                    Save Seat Layout
                </Button>
            </div>

            {saveMessage && (
                <div
                    className={`flex items-start gap-1.5 rounded-lg border px-2.5 py-2 text-[10px] ${
                        saveState === 'success' ? 'border-success/30 bg-success/10 text-success' : 'border-danger/30 bg-danger/10 text-danger'
                    }`}
                >
                    {saveState === 'success' ? <Check className="w-3 h-3 shrink-0 mt-0.5" /> : <AlertTriangle className="w-3 h-3 shrink-0 mt-0.5" />}
                    <span>{saveMessage}</span>
                </div>
            )}
        </div>
    );
}
