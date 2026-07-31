'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useQueueStore } from '@/store/useQueueStore';
import { useQueueSSE } from '@/hooks/useQueueSSE';
import { Ticket, Users, CheckCircle2, AlertCircle, Loader2, ArrowRight } from 'lucide-react';

export default function VirtualQueuePage() {
    const params = useParams();
    const router = useRouter();
    const eventIdFromUrl = (params?.eventId as string) || '11111111-1111-1111-1111-111111111111';

    const {
        status,
        queuePosition,
        errorMessage,
        setIdentity,
        setStatus,
        setError,
        reset,
    } = useQueueStore();

    const [inputUserId, setInputUserId] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Activate SSE Listener Hook
    useQueueSSE();

    // Handle Joining Queue
    const handleJoinQueue = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!inputUserId.trim()) return;

        setIsSubmitting(true);
        // Fixed Zone ID for demo
        const defaultZoneId = '22222222-2222-2222-2222-222222222222';
        setIdentity(eventIdFromUrl, defaultZoneId, inputUserId.trim());

        try {
            const res = await fetch('http://localhost:8080/api/v1/queue/join', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    event_id: eventIdFromUrl,
                    user_id: inputUserId.trim(),
                }),
            });

            const data = await res.json();
            if (res.ok) {
                setStatus('WAITING');
            } else {
                setError(data.message || 'Failed to join queue.');
            }
        } catch (err) {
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
        <main className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-6">
            <div className="max-w-lg w-full bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl space-y-6">

                {/* Header */}
                <div className="flex items-center space-x-3 border-b border-slate-800 pb-4">
                    <div className="p-3 bg-indigo-600/20 text-indigo-400 rounded-xl">
                        <Ticket className="w-7 h-7" />
                    </div>
                    <div>
                        <h1 className="text-xl font-bold tracking-tight">Virtual Waiting Room</h1>
                        <p className="text-xs text-slate-400 font-mono">Event ID: {eventIdFromUrl.substring(0, 8)}...</p>
                    </div>
                </div>

                {/* Status: IDLE (Enter User UUID) */}
                {status === 'IDLE' && (
                    <form onSubmit={handleJoinQueue} className="space-y-4">
                        <div>
                            <label className="block text-xs font-semibold text-slate-300 mb-2">
                                USER IDENTIFIER (UUID Format)
                            </label>
                            <input
                                type="text"
                                required
                                value={inputUserId}
                                onChange={(e) => setInputUserId(e.target.value)}
                                placeholder="e.g. 33333333-3333-3333-3333-333333333333"
                                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-100 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-xs font-mono"
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3.5 rounded-xl transition duration-200 flex items-center justify-center space-x-2 text-xs shadow-lg shadow-indigo-600/30"
                        >
                            {isSubmitting ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                                <>
                                    <Users className="w-4 h-4" />
                                    <span>Join Virtual Queue Line</span>
                                </>
                            )}
                        </button>
                    </form>
                )}

                {/* Status: WAITING (Real-time SSE Rank) */}
                {status === 'WAITING' && (
                    <div className="text-center py-6 space-y-4">
                        <Loader2 className="w-10 h-10 text-indigo-500 animate-spin mx-auto" />
                        <div>
                            <h3 className="text-base font-bold text-white">You are in Line!</h3>
                            <p className="text-slate-400 text-xs mt-1">Please do not refresh or close this browser tab.</p>
                        </div>
                        <div className="bg-slate-950 border border-slate-800/80 rounded-2xl p-6 shadow-inner">
                            <span className="text-[10px] uppercase tracking-widest text-slate-500 font-mono">YOUR CURRENT RANK</span>
                            <p className="text-5xl font-black text-indigo-400 font-mono mt-2">
                                #{queuePosition !== null ? queuePosition : '...'}
                            </p>
                        </div>
                    </div>
                )}

                {/* Status: READY (Proceed to Seat Map) */}
                {status === 'READY' && (
                    <div className="text-center py-6 space-y-4">
                        <div className="inline-flex p-3 bg-emerald-500/10 text-emerald-400 rounded-full">
                            <CheckCircle2 className="w-8 h-8" />
                        </div>
                        <div>
                            <h3 className="text-lg font-bold text-emerald-400">It's Your Turn!</h3>
                            <p className="text-slate-300 text-xs">You have reached Rank #1. Lock your seats now!</p>
                        </div>
                        <button
                            onClick={handleProceedToSeats}
                            className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black py-3.5 rounded-xl transition duration-200 flex items-center justify-center space-x-2 text-xs shadow-lg shadow-emerald-500/20"
                        >
                            <span>PROCEED TO INTERACTIVE SEAT MAP</span>
                            <ArrowRight className="w-4 h-4" />
                        </button>
                    </div>
                )}

                {/* Error Handling */}
                {status === 'ERROR' && (
                    <div className="text-center py-6 space-y-4">
                        <AlertCircle className="w-10 h-10 text-rose-500 mx-auto" />
                        <h3 className="text-base font-bold text-rose-400">Connection Error</h3>
                        <p className="text-slate-400 text-xs">{errorMessage}</p>
                        <button
                            onClick={reset}
                            className="w-full bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold py-2.5 rounded-xl text-xs transition"
                        >
                            Try Again
                        </button>
                    </div>
                )}

            </div>
        </main>
    );
}