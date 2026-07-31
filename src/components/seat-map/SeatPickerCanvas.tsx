'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useSeatStore, Seat } from '@/store/useSeatStore';
import { formatTHB } from '@/lib/events';
import type { Zone } from '@/lib/api';
import { useDictionary } from '@/store/useLanguageStore';
import { Armchair, Minus, Plus } from 'lucide-react';

interface SeatPickerCanvasProps {
    zones: Zone[];
    stageLabel?: string;
}

// The seat grid renders an illustrative block, not the venue's literal capacity (zones can
// hold thousands of seats) — capped so the DOM stays small and the picker stays usable.
const GRID_SEATS_PER_ROW = 14;
const GRID_MAX_ROWS = 6;

function buildSeatedGrid(zone: Zone): Seat[] {
    const seatsPerRow = GRID_SEATS_PER_ROW;
    const rowCount = Math.min(GRID_MAX_ROWS, Math.max(1, Math.ceil(zone.total_capacity / seatsPerRow)));
    const seats: Seat[] = [];
    for (let r = 0; r < rowCount; r++) {
        const rowLabel = String.fromCharCode(65 + r);
        for (let n = 1; n <= seatsPerRow; n++) {
            // Deterministic "held by another user" simulation.
            const isHeld = (r * seatsPerRow + n) % 11 === 0;
            seats.push({
                id: `${zone.id}-${rowLabel}${n}`,
                zoneId: zone.id,
                row: rowLabel,
                number: n,
                price: zone.price,
                status: isHeld ? 'HELD' : 'AVAILABLE',
            });
        }
    }
    return seats;
}

export default function SeatPickerCanvas({ zones, stageLabel = 'Main Stage' }: SeatPickerCanvasProps) {
    const { selectedSeats, setSelectedZone, toggleSeatSelection, maxSeatsAllowed } = useSeatStore();
    const { t } = useDictionary();

    const [activeZoneId, setActiveZoneId] = useState(zones[0]?.id ?? '');
    const activeZone = zones.find((z) => z.id === activeZoneId) ?? zones[0];

    useEffect(() => {
        setSelectedZone(activeZoneId);
    }, [activeZoneId, setSelectedZone]);

    const seats = useMemo(
        () => (activeZone?.type === 'SEATED' ? buildSeatedGrid(activeZone) : []),
        [activeZone]
    );

    const standingQty = activeZone
        ? selectedSeats.filter((s) => s.zoneId === activeZone.id).length
        : 0;

    const handleStandingChange = (delta: number) => {
        if (!activeZone) return;
        const current = selectedSeats.filter((s) => s.zoneId === activeZone.id);
        if (delta > 0) {
            if (current.length >= maxSeatsAllowed) return;
            const nextNumber = current.length + 1;
            toggleSeatSelection({
                id: `${activeZone.id}-GA-${nextNumber}-${Date.now()}`,
                zoneId: activeZone.id,
                row: 'GA',
                number: nextNumber,
                price: activeZone.price,
                status: 'SELECTED',
            });
        } else {
            const last = current[current.length - 1];
            if (last) toggleSeatSelection(last);
        }
    };

    if (!activeZone) return null;

    return (
        <div className="bg-surface-alt border border-line rounded-2xl p-6 space-y-6">
            {/* Stage Indicator */}
            <div className="w-full py-3 bg-gradient-to-r from-accent to-primary text-white text-xs font-black tracking-widest text-center rounded-xl uppercase shadow-lg shadow-primary/20">
                ★ {stageLabel} ★
            </div>

            {/* Zone Tabs */}
            <div className="flex gap-2 overflow-x-auto tp-scroll-rail pb-1">
                {zones.map((zone) => (
                    <button
                        key={zone.id}
                        type="button"
                        onClick={() => setActiveZoneId(zone.id)}
                        className={`shrink-0 px-4 py-2 rounded-full border text-xs font-bold transition-colors ${
                            zone.id === activeZoneId
                                ? 'bg-primary text-white border-primary'
                                : 'bg-surface text-muted border-line hover:text-ink'
                        }`}
                    >
                        {zone.name} · {formatTHB(zone.price)}
                    </button>
                ))}
            </div>

            {activeZone.type === 'SEATED' ? (
                <>
                    {/* Seat Map Legend */}
                    <div className="flex items-center justify-center space-x-6 text-xs text-muted border-b border-line pb-4">
                        <div className="flex items-center space-x-2">
                            <div className="w-4 h-4 rounded bg-surface border border-line" />
                            <span>{t.seats.available}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                            <div className="w-4 h-4 rounded bg-primary" />
                            <span>{t.seats.selected}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                            <div className="w-4 h-4 rounded bg-warning/40 border border-warning" />
                            <span>{t.seats.held}</span>
                        </div>
                    </div>

                    {/* Grid Layout of Armchairs */}
                    <div
                        className="grid gap-2.5 max-w-2xl mx-auto pt-2"
                        style={{ gridTemplateColumns: `repeat(${GRID_SEATS_PER_ROW}, minmax(0, 1fr))` }}
                    >
                        {seats.map((seat) => {
                            const isSelected = selectedSeats.some((s) => s.id === seat.id);
                            const isHeld = seat.status === 'HELD';

                            let styleClass = 'bg-surface text-ink hover:bg-line/30 border-line';
                            if (isHeld) {
                                styleClass = 'bg-warning/15 text-warning border-warning/40 cursor-not-allowed';
                            } else if (isSelected) {
                                styleClass = 'bg-primary text-white border-primary shadow-lg shadow-primary/30 scale-105';
                            }

                            return (
                                <button
                                    key={seat.id}
                                    disabled={isHeld}
                                    onClick={() => toggleSeatSelection(seat)}
                                    className={`p-1.5 rounded-lg border flex flex-col items-center justify-center transition-all duration-150 ${styleClass}`}
                                >
                                    <Armchair className="w-3.5 h-3.5" />
                                    <span className="text-[9px] font-mono mt-0.5 font-bold">
                                        {seat.row}{seat.number}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                    <p className="text-[10px] text-muted text-center">
                        Showing a preview block of this zone — {activeZone.available_seats.toLocaleString()} seats available in total.
                    </p>
                </>
            ) : (
                /* Standing / general-admission quantity stepper — no fixed seat numbers */
                <div className="flex flex-col items-center gap-4 py-8">
                    <p className="text-xs text-muted text-center max-w-sm">{t.seats.standingHint}</p>
                    <div className="flex items-center gap-5">
                        <button
                            type="button"
                            onClick={() => handleStandingChange(-1)}
                            disabled={standingQty === 0}
                            aria-label="Decrease quantity"
                            className="grid place-items-center h-11 w-11 rounded-full border border-line text-ink hover:bg-surface disabled:opacity-40 disabled:cursor-not-allowed transition"
                        >
                            <Minus className="h-4 w-4" />
                        </button>
                        <span className="text-3xl font-black text-ink font-mono w-12 text-center">{standingQty}</span>
                        <button
                            type="button"
                            onClick={() => handleStandingChange(1)}
                            disabled={standingQty >= maxSeatsAllowed}
                            aria-label="Increase quantity"
                            className="grid place-items-center h-11 w-11 rounded-full border border-line text-ink hover:bg-surface disabled:opacity-40 disabled:cursor-not-allowed transition"
                        >
                            <Plus className="h-4 w-4" />
                        </button>
                    </div>
                    <p className="text-[11px] text-muted">{t.seats.maxTickets.replace('{max}', String(maxSeatsAllowed))}</p>
                </div>
            )}

            {/* Selection Status Summary */}
            <div className="bg-surface border border-line rounded-xl p-4 flex items-center justify-between text-xs">
                <div>
                    <span className="text-muted block">{t.seats.selectedTickets}:</span>
                    <strong className="text-ink font-mono text-sm">
                        {selectedSeats.length > 0
                            ? selectedSeats.map((s) => `${s.row}${s.number}`).join(', ')
                            : t.seats.noneSelected}
                    </strong>
                </div>
                <div className="text-right">
                    <span className="text-muted block">{t.seats.totalAmount}:</span>
                    <strong className="text-success text-sm font-bold">
                        {formatTHB(selectedSeats.reduce((sum, s) => sum + s.price, 0))} THB
                    </strong>
                </div>
            </div>
        </div>
    );
}
