'use client';

import React, { useMemo } from 'react';
import { useSeatStore, Seat } from '@/store/useSeatStore';
import { formatTHB } from '@/lib/events';
import { useDictionary } from '@/store/useLanguageStore';
import { Armchair } from 'lucide-react';

interface SeatPickerCanvasProps {
    zoneId: string;
    zoneLabel: string;
    pricePerSeat: number;
}

function buildSeats(zoneId: string, price: number): Seat[] {
    return Array.from({ length: 32 }, (_, i) => {
        const row = i < 16 ? 'A' : 'B';
        const number = (i % 16) + 1;
        // Simulate some held seats from other users
        const isHeld = i === 5 || i === 6 || i === 20;
        return {
            id: `${row}-${number}`,
            zoneId,
            row,
            number,
            price,
            status: isHeld ? 'HELD' : 'AVAILABLE',
        };
    });
}

export default function SeatPickerCanvas({ zoneId, zoneLabel, pricePerSeat }: SeatPickerCanvasProps) {
    const { selectedSeats, toggleSeatSelection } = useSeatStore();
    const { t } = useDictionary();
    const seats = useMemo(() => buildSeats(zoneId, pricePerSeat), [zoneId, pricePerSeat]);

    return (
        <div className="bg-surface-alt border border-line rounded-2xl p-6 space-y-6">
            {/* Stage Indicator */}
            <div className="w-full py-3 bg-gradient-to-r from-accent to-primary text-white text-xs font-black tracking-widest text-center rounded-xl uppercase shadow-lg shadow-primary/20">
                {t.seats.stage}
            </div>

            <p className="text-center text-xs text-muted -mt-2">{zoneLabel} · {formatTHB(pricePerSeat)} / seat</p>

            {/* Seat Map Legend */}
            <div className="flex items-center justify-center space-x-6 text-xs text-muted border-b border-line pb-4">
                <div className="flex items-center space-x-2">
                    <div className="w-4 h-4 rounded bg-surface border border-line"></div>
                    <span>{t.seats.available}</span>
                </div>
                <div className="flex items-center space-x-2">
                    <div className="w-4 h-4 rounded bg-primary"></div>
                    <span>{t.seats.selected}</span>
                </div>
                <div className="flex items-center space-x-2">
                    <div className="w-4 h-4 rounded bg-warning/40 border border-warning"></div>
                    <span>{t.seats.held}</span>
                </div>
            </div>

            {/* Grid Layout of Armchairs */}
            <div className="grid grid-cols-8 gap-3 max-w-md mx-auto pt-2">
                {seats.map((seat) => {
                    const isSelected = selectedSeats.some((s) => s.id === seat.id);
                    const isHeld = seat.status === 'HELD';

                    let styleClass = "bg-surface text-ink hover:bg-line/30 border-line";
                    if (isHeld) {
                        styleClass = "bg-warning/15 text-warning border-warning/40 cursor-not-allowed";
                    } else if (isSelected) {
                        styleClass = "bg-primary text-white border-primary shadow-lg shadow-primary/30 scale-105";
                    }

                    return (
                        <button
                            key={seat.id}
                            disabled={isHeld}
                            onClick={() => toggleSeatSelection(seat)}
                            className={`p-2 rounded-xl border flex flex-col items-center justify-center transition-all duration-150 ${styleClass}`}
                        >
                            <Armchair className="w-4 h-4" />
                            <span className="text-[10px] font-mono mt-1 font-bold">{seat.id}</span>
                        </button>
                    );
                })}
            </div>

            {/* Selection Status Summary */}
            <div className="bg-surface border border-line rounded-xl p-4 flex items-center justify-between text-xs">
                <div>
                    <span className="text-muted block">{t.seats.selectedTickets}:</span>
                    <strong className="text-ink font-mono text-sm">
                        {selectedSeats.length > 0
                            ? selectedSeats.map((s) => s.id).join(', ')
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
