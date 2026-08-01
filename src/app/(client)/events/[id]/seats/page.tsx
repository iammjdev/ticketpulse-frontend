'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter, notFound } from 'next/navigation';
import { useQueueStore } from '@/store/useQueueStore';
import { useSeatStore } from '@/store/useSeatStore';
import { formatTHB } from '@/lib/events';
import { fetchEventById, apiFetch, ApiError, type EventDetail } from '@/lib/api';
import SeatPickerCanvas from '@/components/client/SeatPickerCanvas';
import { useDictionary } from '@/store/useLanguageStore';
import ProtectedRoute from '@/components/client/ProtectedRoute';
import IdentityVerificationModal from '@/components/client/IdentityVerificationModal';
import { ArrowLeft, Lock, Loader2, AlertCircle } from 'lucide-react';

function SeatsSkeleton() {
    return (
        <main className="min-h-screen bg-surface text-ink p-4 sm:p-8 flex flex-col items-center">
            <div className="max-w-4xl w-full space-y-6 animate-pulse">
                <div className="h-10 bg-surface-alt rounded-xl" />
                <div className="h-96 bg-surface-alt border border-line rounded-2xl" />
                <div className="h-20 bg-surface-alt border border-line rounded-2xl" />
            </div>
        </main>
    );
}

function SeatMapContent() {
    const params = useParams();
    const router = useRouter();
    const eventId = params?.id as string;
    const { t } = useDictionary();

    const [event, setEvent] = useState<EventDetail | null>(null);
    const [notFoundFlag, setNotFoundFlag] = useState(false);

    const { userId, setReservationSuccess } = useQueueStore();
    const { selectedZoneId, selectedSeats, clearSelection } = useSeatStore();

    const [isReserving, setIsReserving] = useState(false);
    const [bookingError, setBookingError] = useState<string | null>(null);
    const [showIdModal, setShowIdModal] = useState(false);

    useEffect(() => {
        let cancelled = false;
        (async () => {
            try {
                const res = await fetchEventById(eventId);
                if (!cancelled) setEvent(res.event);
            } catch {
                if (!cancelled) setNotFoundFlag(true);
            }
        })();
        return () => {
            cancelled = true;
        };
    }, [eventId]);

    if (notFoundFlag) {
        notFound();
    }

    if (!event) {
        return <SeatsSkeleton />;
    }

    const activeZone = event.zones.find((z) => z.id === selectedZoneId) ?? event.zones[0];

    // Trigger Atomic Seat Reservation API
    const handleReserveTickets = async () => {
        if (selectedSeats.length === 0) {
            setBookingError(t.seats.selectAtLeastOne);
            return;
        }
        if (!activeZone) return;

        setIsReserving(true);
        setBookingError(null);

        const totalAmount = selectedSeats.reduce((sum, seat) => sum + seat.price, 0);

        try {
            const data = await apiFetch<{ order_id: string }>('/api/v1/tickets/reserve', {
                method: 'POST',
                body: JSON.stringify({
                    event_id: eventId,
                    zone_id: activeZone.id,
                    user_id: userId,
                    quantity: selectedSeats.length,
                    price: totalAmount,
                }),
            });

            const orderId = data.order_id ?? crypto.randomUUID();
            const seatIds = selectedSeats.map((s) => `${s.row}${s.number}`);
            setReservationSuccess(orderId, {
                eventTitle: event.title,
                zoneLabel: activeZone.name,
                seatIds,
                amount: totalAmount,
            });
            clearSelection();
            router.push(`/checkout/${orderId}`);
        } catch (err) {
            if (err instanceof ApiError) {
                if (err.status === 403 && err.message === 'IDENTITY_VERIFICATION_REQUIRED') {
                    setShowIdModal(true);
                } else if (err.status === 409) {
                    setBookingError(t.seats.soldOutError);
                } else {
                    setBookingError(err.message || t.seats.reservationFailed);
                }
            } else {
                setBookingError(t.seats.connectionFailed);
            }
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
                        <h1 className="text-lg font-bold text-ink">{event.title}</h1>
                        <p className="text-xs text-primary font-mono">{event.venue.name}, {event.venue.location}</p>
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
                <SeatPickerCanvas zones={event.zones} />

                {/* Checkout Bar Footer */}
                <div className="bg-surface-alt border border-line p-5 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4 shadow-2xl">
                    <div className="text-center sm:text-left">
                        <span className="text-xs text-muted block">{t.seats.totalLockReservation} ({selectedSeats.length})</span>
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

            <IdentityVerificationModal
                open={showIdModal}
                onClose={() => setShowIdModal(false)}
                onVerified={() => {
                    setShowIdModal(false);
                    handleReserveTickets();
                }}
            />
        </main>
    );
}

export default function InteractiveSeatMapPage() {
    return (
        <ProtectedRoute>
            <SeatMapContent />
        </ProtectedRoute>
    );
}
