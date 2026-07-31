'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useQueueStore } from '@/store/useQueueStore';
import { useSeatStore } from '@/store/useSeatStore';
import { useAuthStore } from '@/store/useAuthStore';
import { useQueueSSE } from '@/hooks/useQueueSSE';
import { fetchEventById, type EventDetail } from '@/lib/api';
import { useDictionary } from '@/store/useLanguageStore';
import { Ticket, Users, CheckCircle2, AlertCircle, Loader2, ArrowRight, LogIn } from 'lucide-react';

export default function VirtualQueuePage() {
    const params = useParams();
    const router = useRouter();
    const eventIdFromUrl = params?.eventId as string;
    const [event, setEvent] = useState<EventDetail | null>(null);
    const defaultZoneId = event?.zones[0]?.id ?? '';
    const { t } = useDictionary();

    useEffect(() => {
        let cancelled = false;
        fetchEventById(eventIdFromUrl)
            .then((res) => {
                if (!cancelled) setEvent(res.event);
            })
            .catch(() => {
                /* keep event null — header falls back to a truncated id */
            });
        return () => {
            cancelled = true;
        };
    }, [eventIdFromUrl]);

    const { user } = useAuthStore();
    const {
        status,
        queuePosition,
        errorMessage,
        setIdentity,
        setStatus,
        setError,
        reset,
    } = useQueueStore();
    const { setSelectedZone } = useSeatStore();

    const [isSubmitting, setIsSubmitting] = useState(false);

    // Activate SSE Listener Hook
    useQueueSSE();

    // Handle Joining Queue — identity comes straight from the active mock account,
    // no manual UUID entry needed for testing multi-session bookings.
    const handleJoinQueue = async () => {
        if (!user) return;
        setIsSubmitting(true);
        setIdentity(eventIdFromUrl, defaultZoneId, user.id);
        setSelectedZone(defaultZoneId);

        try {
            const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8080';
            const res = await fetch(`${backendUrl}/api/v1/queue/join`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    event_id: eventIdFromUrl,
                    user_id: user.id,
                }),
            });

            const data = await res.json();
            if (res.ok) {
                setStatus('WAITING');
            } else {
                setError(data.message || 'Failed to join queue.');
            }
        } catch {
            setError('Unable to connect to API server.');
        } finally {
            setIsSubmitting(false);
        }
    };

    // Redirect to Seat Selection when status reaches READY
    const handleProceedToSeats = () => {
        router.push(`/events/${eventIdFromUrl}/seats`);
    };

    return (
        <main className="min-h-screen bg-surface text-ink flex flex-col items-center justify-center p-6">
            <div className="max-w-lg w-full bg-surface-alt border border-line rounded-2xl p-8 shadow-2xl space-y-6">

                {/* Header */}
                <div className="flex items-center space-x-3 border-b border-line pb-4">
                    <div className="p-3 bg-primary/10 text-primary rounded-xl">
                        <Ticket className="w-7 h-7" />
                    </div>
                    <div>
                        <h1 className="text-xl font-bold tracking-tight">{t.queue.waitingRoomTitle}</h1>
                        <p className="text-xs text-muted font-mono">
                            {event ? event.title : `Event ${eventIdFromUrl?.substring(0, 8)}...`}
                        </p>
                    </div>
                </div>

                {/* Status: IDLE — confirm active account, no manual UUID entry */}
                {status === 'IDLE' && user && (
                    <div className="space-y-4">
                        <div className="flex items-center gap-3 bg-surface border border-line rounded-xl p-3">
                            <Image
                                src={user.avatar}
                                alt={user.name}
                                width={40}
                                height={40}
                                className="rounded-full object-cover"
                                unoptimized
                            />
                            <div className="min-w-0">
                                <span className="block text-[10px] uppercase tracking-wider text-muted">{t.queue.joiningAs}</span>
                                <span className="block text-sm font-semibold text-ink truncate">{user.name}</span>
                            </div>
                            <span className="ml-auto text-[10px] font-bold px-2 py-1 rounded-full bg-gold/15 text-gold border border-gold/30">
                                {user.memberTier}
                            </span>
                        </div>
                        <button
                            type="button"
                            onClick={handleJoinQueue}
                            disabled={isSubmitting}
                            className="w-full bg-primary hover:bg-primary-dark text-white font-bold py-3.5 rounded-xl transition duration-200 flex items-center justify-center space-x-2 text-xs shadow-lg shadow-primary/30"
                        >
                            {isSubmitting ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                                <>
                                    <Users className="w-4 h-4" />
                                    <span>{t.queue.joinQueueLine}</span>
                                </>
                            )}
                        </button>
                    </div>
                )}

                {/* Status: IDLE, not authenticated — must log in before joining */}
                {status === 'IDLE' && !user && (
                    <div className="space-y-4 text-center py-4">
                        <p className="text-sm text-muted">{t.auth.mustLoginToJoinQueue}</p>
                        <Link
                            href={`/login?redirect=${encodeURIComponent(`/queue/${eventIdFromUrl}`)}`}
                            className="w-full inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary-dark text-white font-bold py-3.5 rounded-xl transition duration-200 text-xs shadow-lg shadow-primary/30"
                        >
                            <LogIn className="w-4 h-4" />
                            <span>{t.auth.login}</span>
                        </Link>
                    </div>
                )}

                {/* Status: WAITING (Real-time SSE Rank) */}
                {status === 'WAITING' && (
                    <div className="text-center py-6 space-y-4">
                        <Loader2 className="w-10 h-10 text-primary animate-spin mx-auto" />
                        <div>
                            <h3 className="text-base font-bold text-ink">{t.queue.inLine}</h3>
                            <p className="text-muted text-xs mt-1">{t.queue.doNotRefresh}</p>
                        </div>
                        <div className="bg-surface border border-line rounded-2xl p-6 shadow-inner">
                            <span className="text-[10px] uppercase tracking-widest text-muted font-mono">{t.queue.currentRank}</span>
                            <p className="text-5xl font-black text-primary font-mono mt-2">
                                #{queuePosition !== null ? queuePosition : '...'}
                            </p>
                        </div>
                    </div>
                )}

                {/* Status: READY (Proceed to Seat Map) */}
                {status === 'READY' && (
                    <div className="text-center py-6 space-y-4">
                        <div className="inline-flex p-3 bg-success/10 text-success rounded-full">
                            <CheckCircle2 className="w-8 h-8" />
                        </div>
                        <div>
                            <h3 className="text-lg font-bold text-success">{t.queue.yourTurn}</h3>
                            <p className="text-ink/80 text-xs">{t.queue.rankOneHint}</p>
                        </div>
                        <button
                            onClick={handleProceedToSeats}
                            className="w-full bg-success hover:opacity-90 text-white font-black py-3.5 rounded-xl transition duration-200 flex items-center justify-center space-x-2 text-xs shadow-lg shadow-success/20"
                        >
                            <span>{t.queue.proceedToSeats}</span>
                            <ArrowRight className="w-4 h-4" />
                        </button>
                    </div>
                )}

                {/* Error Handling */}
                {status === 'ERROR' && (
                    <div className="text-center py-6 space-y-4">
                        <AlertCircle className="w-10 h-10 text-danger mx-auto" />
                        <h3 className="text-base font-bold text-danger">{t.queue.connectionError}</h3>
                        <p className="text-muted text-xs">{errorMessage}</p>
                        <button
                            onClick={reset}
                            className="w-full bg-surface hover:bg-line/40 border border-line text-ink font-bold py-2.5 rounded-xl text-xs transition"
                        >
                            {t.queue.tryAgain}
                        </button>
                    </div>
                )}

            </div>
        </main>
    );
}
