'use client';

import React, { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useQueueStore } from '@/store/useQueueStore';
import { useSeatStore } from '@/store/useSeatStore';
import SeatPickerCanvas from '@/components/seat-map/SeatPickerCanvas';
import { ArrowLeft, Lock, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';

export default function InteractiveSeatMapPage() {
    const params = useParams();
    const router = useRouter();
    const eventId = (params?.id as string) || '11111111-1111-1111-1111-111111111111';

    const { userId, zoneId, setReservationSuccess, setError } = useQueueStore();
    const { selectedSeats, clearSelection } = useSeatStore();

    const [isReserving, setIsReserving] = useState(false);
    const [bookingError, setBookingError] = useState<string | null>(null);

    // Trigger Atomic Seat Reservation API
    const handleReserveTickets = async () => {
        if (selectedSeats.length === 0) {
            alert('Please select at least 1 seat before proceeding.');
            return;
        }

        setIsReserving(true);
        setBookingError(null);

        const activeUserId = userId || '33333333-3333-3333-3333-333333333333';
        const activeZoneId = zoneId || '22222222-2222-2222-2222-222222222222';
        const totalAmount = selectedSeats.reduce((sum, seat) => sum + seat.price, 0);

        try {
            const res = await fetch('http://localhost:8080/api/v1/tickets/reserve', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    event_id: eventId,
                    zone_id: activeZoneId,
                    user_id: activeUserId,
                    quantity: selectedSeats.length,
                    price: totalAmount,
                }),
            });

            const data = await res.json();

            if (res.status === 200 || res.status === 202) {
                setReservationSuccess(data.order_id);
                clearSelection();
                // Navigate to Checkout Page
                router.push('/checkout');
            } else if (res.status === 409) {
                setBookingError('Selected seats or ticket quota for this zone has sold out!');
            } else {
                setBookingError(data.message || 'Seat lock reservation failed.');
            }
        } catch (err) {
            setBookingError('Unable to execute reservation request to backend server.');
        } finally {
            setIsReserving(false);
        }
    };

    return (
        <main className="min-h-screen bg-slate-950 text-slate-100 p-4 sm:p-8 flex flex-col items-center">
            <div className="max-w-4xl w-full space-y-6">

                {/* Navigation & Header */}
                <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                    <button
                        onClick={() => router.back()}
                        className="flex items-center space-x-2 text-xs font-semibold text-slate-400 hover:text-white transition"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Back to Queue</span>
                    </button>
                    <div className="text-right">
                        <h1 className="text-lg font-bold text-white">BLACKPINK World Tour</h1>
                        <p className="text-xs text-indigo-400 font-mono">Zone: VIP-A Standing</p>
                    </div>
                </div>

                {/* Booking Error Banner */}
                {bookingError && (
                    <div className="p-4 rounded-xl bg-rose-950/60 border border-rose-500/40 text-rose-300 text-xs flex items-center space-x-3">
                        <AlertCircle className="w-5 h-5 flex-shrink-0 text-rose-400" />
                        <span>{bookingError}</span>
                    </div>
                )}

                {/* Interactive Seat Picker Canvas Component */}
                <SeatPickerCanvas />

                {/* Checkout Bar Footer */}
                <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4 shadow-2xl">
                    <div className="text-center sm:text-left">
                        <span className="text-xs text-slate-400 block">Total Lock Reservation ({selectedSeats.length} Seats)</span>
                        <span className="text-xl font-black text-emerald-400 font-mono">
              ฿{selectedSeats.reduce((sum, s) => sum + s.price, 0).toLocaleString()} THB
            </span>
                    </div>

                    <button
                        onClick={handleReserveTickets}
                        disabled={isReserving || selectedSeats.length === 0}
                        className={`w-full sm:w-auto px-8 py-3.5 rounded-xl font-black text-xs transition flex items-center justify-center space-x-2 shadow-lg ${
                            selectedSeats.length > 0 && !isReserving
                                ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-emerald-500/20'
                                : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                        }`}
                    >
                        {isReserving ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                            <>
                                <Lock className="w-4 h-4" />
                                <span>CONFIRM & LOCK SEATS NOW</span>
                            </>
                        )}
                    </button>
                </div>

            </div>
        </main>
    );
}