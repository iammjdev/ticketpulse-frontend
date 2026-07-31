'use client';

import React from 'react';
import { useSeatStore, Seat } from '@/store/useSeatStore';
import { Armchair, CheckCircle2 } from 'lucide-react';

// Demo grid data representing seats in VIP-A
const MOCK_SEATS: Seat[] = Array.from({ length: 32 }, (_, i) => {
    const row = i < 16 ? 'A' : 'B';
    const number = (i % 16) + 1;
    // Simulate some held seats from other users
    const isHeld = i === 5 || i === 6 || i === 20;
    return {
        id: `${row}-${number}`,
        zoneId: 'VIP-A',
        row,
        number,
        price: 6500,
        status: isHeld ? 'HELD' : 'AVAILABLE',
    };
});

export default function SeatPickerCanvas() {
    const { selectedSeats, toggleSeatSelection } = useSeatStore();

    return (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
            {/* Stage Indicator */}
            <div className="w-full py-3 bg-gradient-to-r from-purple-600 via-pink-600 to-indigo-600 text-white text-xs font-black tracking-widest text-center rounded-xl uppercase shadow-lg shadow-pink-950/30">
                ★ STAGE / MAIN PERFORM AREA ★
            </div>

            {/* Seat Map Legend */}
            <div className="flex items-center justify-center space-x-6 text-xs text-slate-400 border-b border-slate-800 pb-4">
                <div className="flex items-center space-x-2">
                    <div className="w-4 h-4 rounded bg-slate-800 border border-slate-700"></div>
                    <span>Available</span>
                </div>
                <div className="flex items-center space-x-2">
                    <div className="w-4 h-4 rounded bg-indigo-600"></div>
                    <span>Selected</span>
                </div>
                <div className="flex items-center space-x-2">
                    <div className="w-4 h-4 rounded bg-amber-500/40 border border-amber-500"></div>
                    <span>Held (Locked)</span>
                </div>
            </div>

            {/* Grid Layout of Armchairs */}
            <div className="grid grid-cols-8 gap-3 max-w-md mx-auto pt-2">
                {MOCK_SEATS.map((seat) => {
                    const isSelected = selectedSeats.some((s) => s.id === seat.id);
                    const isHeld = seat.status === 'HELD';

                    let styleClass = "bg-slate-800 text-slate-300 hover:bg-slate-700 border-slate-700";
                    if (isHeld) {
                        styleClass = "bg-amber-500/20 text-amber-400 border-amber-500/40 cursor-not-allowed";
                    } else if (isSelected) {
                        styleClass = "bg-indigo-600 text-white border-indigo-400 shadow-lg shadow-indigo-600/30 scale-105";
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
            <div className="bg-slate-950 border border-slate-800/80 rounded-xl p-4 flex items-center justify-between text-xs">
                <div>
                    <span className="text-slate-400 block">Selected Tickets:</span>
                    <strong className="text-white font-mono text-sm">
                        {selectedSeats.length > 0
                            ? selectedSeats.map((s) => s.id).join(', ')
                            : 'None selected'}
                    </strong>
                </div>
                <div className="text-right">
                    <span className="text-slate-400 block">Total Amount:</span>
                    <strong className="text-emerald-400 text-sm font-bold">
                        ฿{(selectedSeats.length * 6500).toLocaleString()} THB
                    </strong>
                </div>
            </div>
        </div>
    );
}