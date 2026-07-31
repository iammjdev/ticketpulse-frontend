'use client';

import React, { useState } from 'react';
import { useParams, useRouter, notFound } from 'next/navigation';
import { useQueueStore } from '@/store/useQueueStore';
import { useSeatStore } from '@/store/useSeatStore';
import { EVENTS, formatTHB } from '@/lib/events';
import SeatPickerCanvas from '@/components/seat-map/SeatPickerCanvas';
import { useDictionary } from '@/store/useLanguageStore';
import { ArrowLeft, Lock, Loader2, AlertCircle } from 'lucide-react';

const ZONE_LABEL = 'VIP Standing A/B';

export default function InteractiveSeatMapPage() {
    const params = useParams();
    const router = useRouter();
    const eventId = params?.id as string;
    const event = EVENTS.find((e) => e.id === eventId);
    const { t } = useDictionary();

    const { userId, zoneId, setReservationSuccess } = useQueueStore();
    const { selectedSeats, clearSelection } = useSeatStore();

    const [isReserving, setIsReserving] = useState(false);
    const [bookingError, setBookingError] = useState<string | null>(null);

    if (!event) {
        notFound();
    }

    const activeZoneId = zoneId || '22222222-2222-2222-2222-222222222222';
    const pricePerSeat = event.priceTo;

    // Trigger Atomic Seat Reservation API
    const handleReserveTickets = async () => {
        if (selectedSeats.length === 0) {
            setBookingError('Please select at least 1 seat before proceeding.');
            return;
        }

        setIsReserving(true);
        setBookingError(null);

        const totalAmount = selectedSeats.reduce((sum, seat) => sum + seat.price, 0);

        try {
            const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8080';
            const res = await fetch(`${backendUrl}/api/v1/tickets/reserve`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    event_id: eventId,
                    zone_id: activeZoneId,
                    user_id: userId,
                    quantity: selectedSeats.length,
                    price: totalAmount,
                }),
            });

            const data = await res.json();

            if (res.status === 200 || res.status === 202) {
                const seatIds = selectedSeats.map((s) => s.id);
                setReservationSuccess(data.order_id ?? crypto.randomUUID(), {
                    eventTitle: `${event.artist} — ${event.title}`,
                    zoneLabel: ZONE_LABEL,
                    seatIds,
                    amount: totalAmount,
                });
                clearSelection();
                router.push('/checkout');
            } else if (res.status === 409) {
                setBookingError('Selected seats or ticket quota for this zone has sold out!');
            } else {
                setBookingError(data.message || 'Seat lock reservation failed.');
            }
        } catch {
            setBookingError('Unable to execute reservation request to backend server.');
        } finally {
            setIsReserving(false);
        }
    };

    return (
        <main className="min-h-screen bg-surface text-ink p-4 sm:p-8 flex flex-col items-center">
            <div className="max-w-4xl w-full space-y-6">

                {/* Navigation & Header */}
                <div className="flex items-center justify-between border-b border-line pb-4">
                    <button
                        onClick={() => router.back()}
                        className="flex items-center space-x-2 text-xs font-semibold text-muted hover:text-ink transition"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        <span>{t.seats.backToQueue}</span>
                    </button>
                    <div className="text-right">
                        <h1 className="text-lg font-bold text-ink">{event.artist} — {event.title}</h1>
                        <p className="text-xs text-primary font-mono">Zone: {ZONE_LABEL}</p>
                    </div>
                </div>

                {/* Booking Error Banner */}
                {bookingError && (
                    <div className="p-4 rounded-xl bg-danger/10 border border-danger/40 text-danger text-xs flex items-center space-x-3">
                        <AlertCircle className="w-5 h-5 flex-shrink-0" />
                        <span>{bookingError}</span>
                    </div>
                )}

                {/* Interactive Seat Picker Canvas Component */}
                <SeatPickerCanvas zoneId={activeZoneId} zoneLabel={ZONE_LABEL} pricePerSeat={pricePerSeat} />

                {/* Checkout Bar Footer */}
                <div className="bg-surface-alt border border-line p-5 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4 shadow-2xl">
                    <div className="text-center sm:text-left">
                        <span className="text-xs text-muted block">Total Lock Reservation ({selectedSeats.length} Seats)</span>
                        <span className="text-xl font-black text-success font-mono">
                            {formatTHB(selectedSeats.reduce((sum, s) => sum + s.price, 0))} THB
                        </span>
                    </div>

                    <button
                        onClick={handleReserveTickets}
                        disabled={isReserving || selectedSeats.length === 0}
                        className={`w-full sm:w-auto px-8 py-3.5 rounded-xl font-black text-xs transition flex items-center justify-center space-x-2 shadow-lg ${
                            selectedSeats.length > 0 && !isReserving
                                ? 'bg-success hover:opacity-90 text-white shadow-success/20'
                                : 'bg-line text-muted cursor-not-allowed'
                        }`}
                    >
                        {isReserving ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                            <>
                                <Lock className="w-4 h-4" />
                                <span>{t.seats.confirmSeats}</span>
                            </>
                        )}
                    </button>
                </div>

            </div>
        </main>
    );
}
