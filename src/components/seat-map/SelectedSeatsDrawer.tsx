'use client';

import React from 'react';
import { X, Lock, Loader2, Timer } from 'lucide-react';
import { formatTHB } from '@/lib/events';
import { MAX_SEATS_PER_ORDER } from '@/store/useSeatMapStore';
import type { Seat } from '@/types/seatMap';

interface SelectedSeatsDrawerProps {
    seats: Seat[];
    zonePriceById: Record<string, number>;
    onRemoveSeat: (seatId: string) => void;
    onCheckout: () => void;
    isSubmitting: boolean;
    errorMessage?: string | null;
    /** False disables the checkout button even with a valid selection (e.g. more than one
     * seat picked — the backend's reserve-seat call is single-seat-per-order for now). */
    canCheckout: boolean;
    checkoutHint?: string | null;
}

/** Floating bottom drawer summarizing the current selection. Server-side holds don't exist
 * until checkout actually reserves each seat, so this shows a static 10-minute reminder
 * rather than a fake pre-reservation countdown — the live, backend-driven timer takes over
 * on the checkout page once a hold is real. */
export default function SelectedSeatsDrawer({
    seats,
    zonePriceById,
    onRemoveSeat,
    onCheckout,
    isSubmitting,
    errorMessage,
    canCheckout,
    checkoutHint,
}: SelectedSeatsDrawerProps) {
    const total = seats.reduce((sum, s) => sum + (zonePriceById[s.zone_id] ?? 0), 0);
    const disabled = isSubmitting || seats.length === 0 || !canCheckout;

    return (
        <div className="sticky bottom-4 z-20 bg-surface-alt border border-line rounded-2xl p-5 shadow-2xl space-y-4">
            {errorMessage && (
                <div className="rounded-xl bg-danger/10 border border-danger/30 text-danger text-xs px-3 py-2">
                    {errorMessage}
                </div>
            )}

            <div className="flex items-center justify-between gap-3">
                <div className="flex flex-wrap gap-2 min-h-[1.5rem]">
                    {seats.length === 0 ? (
                        <span className="text-xs text-muted">No seats selected yet — tap a seat to select (max {MAX_SEATS_PER_ORDER}).</span>
                    ) : (
                        seats.map((seat) => (
                            <span
                                key={seat.id}
                                className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/15 text-primary text-xs font-bold pl-3 pr-1.5 py-1"
                            >
                                {seat.row_label}{seat.seat_number}
                                <button
                                    type="button"
                                    onClick={() => onRemoveSeat(seat.id)}
                                    aria-label={`Remove seat ${seat.row_label}${seat.seat_number}`}
                                    className="grid place-items-center h-4 w-4 rounded-full hover:bg-primary/30 transition"
                                >
                                    <X className="h-2.5 w-2.5" />
                                </button>
                            </span>
                        ))
                    )}
                </div>
                <span className="shrink-0 text-[10px] font-mono text-muted">{seats.length}/{MAX_SEATS_PER_ORDER}</span>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-line pt-4">
                <div className="text-center sm:text-left">
                    <span className="text-xs text-muted flex items-center gap-1.5 justify-center sm:justify-start">
                        <Timer className="h-3.5 w-3.5" /> {checkoutHint ?? 'Held for 10 minutes once reserved'}
                    </span>
                    <span className="text-xl font-black text-success font-mono">{formatTHB(total)} THB</span>
                </div>

                <button
                    onClick={onCheckout}
                    disabled={disabled}
                    className={`w-full sm:w-auto px-8 py-3.5 rounded-xl font-black text-xs transition flex items-center justify-center gap-2 shadow-lg ${
                        !disabled
                            ? 'bg-success hover:opacity-90 text-white shadow-success/20'
                            : 'bg-line text-muted cursor-not-allowed'
                    }`}
                >
                    {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lock className="w-4 h-4" />}
                    <span>{isSubmitting ? 'Reserving...' : 'Proceed to Checkout'}</span>
                </button>
            </div>
        </div>
    );
}
