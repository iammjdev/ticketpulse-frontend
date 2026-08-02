'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useParams, useRouter, notFound } from 'next/navigation';
import { ArrowLeft, AlertCircle } from 'lucide-react';
import { useQueueStore } from '@/store/useQueueStore';
import { useSeatMapStore } from '@/store/useSeatMapStore';
import { useAuthStore } from '@/store/useAuthStore';
import { fetchEventById, fetchEventSeats, reserveSeat, ApiError, type EventDetail } from '@/lib/api';
import type { Seat } from '@/types/seatMap';
import CanvasSeatMap from '@/components/seat-map/CanvasSeatMap';
import SeatLegend from '@/components/seat-map/SeatLegend';
import SelectedSeatsDrawer from '@/components/seat-map/SelectedSeatsDrawer';
import ProtectedRoute from '@/components/client/ProtectedRoute';
import IdentityVerificationModal from '@/components/client/IdentityVerificationModal';

function SeatSelectionSkeleton() {
    return (
        <main className="min-h-screen bg-surface text-ink p-4 sm:p-8 flex flex-col items-center">
            <div className="max-w-5xl w-full space-y-6 animate-pulse">
                <div className="h-10 bg-surface-alt rounded-xl" />
                <div className="h-[480px] bg-surface-alt border border-line rounded-2xl" />
                <div className="h-24 bg-surface-alt border border-line rounded-2xl" />
            </div>
        </main>
    );
}

function SeatSelectionContent() {
    const params = useParams<{ id: string }>();
    const router = useRouter();
    const eventId = params.id;

    const [event, setEvent] = useState<EventDetail | null>(null);
    const [seats, setSeats] = useState<Seat[]>([]);
    const [notFoundFlag, setNotFoundFlag] = useState(false);
    const [checkoutError, setCheckoutError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [showIdModal, setShowIdModal] = useState(false);

    const { setReservationSuccess } = useQueueStore();
    const { user } = useAuthStore();
    const { selectedSeats, toggleSeatSelection, clearSelection, setHoveredSeat } = useSeatMapStore();

    useEffect(() => {
        let cancelled = false;
        (async () => {
            try {
                const [eventRes, seatsRes] = await Promise.all([fetchEventById(eventId), fetchEventSeats(eventId)]);
                if (cancelled) return;
                setEvent(eventRes.event);
                setSeats(seatsRes.seats);
            } catch {
                if (!cancelled) setNotFoundFlag(true);
            }
        })();
        return () => {
            cancelled = true;
        };
    }, [eventId]);

    // Selection is local until checkout — reset it whenever the map data is refetched.
    useEffect(() => () => clearSelection(), [clearSelection]);

    const zonePriceById = useMemo(() => {
        const map: Record<string, number> = {};
        event?.zones.forEach((z) => {
            map[z.id] = z.price;
        });
        return map;
    }, [event]);

    const selectedSeatIds = useMemo(() => new Set(selectedSeats.map((s) => s.id)), [selectedSeats]);

    if (notFoundFlag) {
        notFound();
    }

    if (!event) {
        return <SeatSelectionSkeleton />;
    }

    // The reserve-seat endpoint holds one seat per order — checkout is gated to a single
    // selection until a batch/multi-seat order endpoint exists on the backend.
    const canCheckout = selectedSeats.length === 1;
    const checkoutHint =
        selectedSeats.length > 1 ? `Select exactly 1 seat to check out (${selectedSeats.length} selected)` : undefined;

    const handleReserve = async () => {
        const seat = selectedSeats[0];
        if (!seat || !user) return;

        setIsSubmitting(true);
        setCheckoutError(null);

        try {
            const res = await reserveSeat(eventId, seat.id);
            const zoneLabel = event.zones.find((z) => z.id === seat.zone_id)?.name ?? '';
            clearSelection();
            setReservationSuccess(res.order_id, {
                eventTitle: event.title,
                zoneLabel,
                seatIds: [`${seat.row_label}${seat.seat_number}`],
                amount: zonePriceById[seat.zone_id] ?? 0,
            });
            router.push(`/checkout/${res.order_id}`);
        } catch (err) {
            if (err instanceof ApiError) {
                if (err.status === 403 && err.message === 'IDENTITY_VERIFICATION_REQUIRED') {
                    setShowIdModal(true);
                } else if (err.status === 409) {
                    setCheckoutError('Sorry, this seat was just taken by someone else.');
                    setSeats((prev) => prev.map((s) => (s.id === seat.id ? { ...s, status: 'HELD' } : s)));
                    toggleSeatSelection(seat);
                } else {
                    setCheckoutError(err.message || 'Failed to reserve this seat.');
                }
            } else {
                setCheckoutError('Connection failed. Please try again.');
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <main className="min-h-screen bg-surface text-ink p-4 sm:p-8 flex flex-col items-center">
            <div className="max-w-5xl w-full space-y-6">
                <div className="flex items-center justify-between border-b border-line pb-4">
                    <button
                        onClick={() => router.back()}
                        className="flex items-center space-x-2 text-xs font-semibold text-muted hover:text-ink transition"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Back</span>
                    </button>
                    <div className="text-right">
                        <h1 className="text-lg font-bold text-ink">{event.title}</h1>
                        <p className="text-xs text-primary font-mono">{event.venue.name}, {event.venue.location}</p>
                    </div>
                </div>

                {checkoutError && (
                    <div className="p-4 rounded-xl bg-danger/10 border border-danger/40 text-danger text-xs flex items-center space-x-3">
                        <AlertCircle className="w-5 h-5 flex-shrink-0" />
                        <span>{checkoutError}</span>
                    </div>
                )}

                {seats.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-line p-16 text-center text-xs text-muted">
                        This event doesn&apos;t have an interactive seat map yet.
                    </div>
                ) : (
                    <div className="bg-surface-alt border border-line rounded-2xl p-6 space-y-4">
                        <SeatLegend />
                        <CanvasSeatMap
                            seats={seats}
                            zonePriceById={zonePriceById}
                            selectedSeatIds={selectedSeatIds}
                            onSeatClick={toggleSeatSelection}
                            onHoverChange={setHoveredSeat}
                            stageLabel={event.venue.name}
                        />
                        <p className="text-[10px] text-muted text-center">
                            Drag to pan · scroll to zoom · click a seat to select it. Total capacity {event.venue.capacity.toLocaleString()}.
                        </p>
                    </div>
                )}

                <SelectedSeatsDrawer
                    seats={selectedSeats}
                    zonePriceById={zonePriceById}
                    onRemoveSeat={(seatId) => {
                        const seat = selectedSeats.find((s) => s.id === seatId);
                        if (seat) toggleSeatSelection(seat);
                    }}
                    onCheckout={handleReserve}
                    isSubmitting={isSubmitting}
                    errorMessage={null}
                    canCheckout={canCheckout}
                    checkoutHint={checkoutHint}
                />
            </div>

            <IdentityVerificationModal
                open={showIdModal}
                onClose={() => setShowIdModal(false)}
                onVerified={() => {
                    setShowIdModal(false);
                    handleReserve();
                }}
            />
        </main>
    );
}

export default function SeatSelectionPage() {
    return (
        <ProtectedRoute>
            <SeatSelectionContent />
        </ProtectedRoute>
    );
}
