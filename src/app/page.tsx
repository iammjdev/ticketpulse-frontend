'use client';

import React, { useState } from 'react';
import { useQueueStore } from '@/store/useQueueStore';
import { useQueueSSE } from '@/hooks/useQueueSSE';
import { Ticket, Users, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';

export default function TicketPulseHome() {
  const {
    eventId,
    zoneId,
    status,
    queuePosition,
    orderId,
    errorMessage,
    setIdentity,
    setStatus,
    setReservationSuccess,
    setError,
    reset,
  } = useQueueStore();

  const [inputUserId, setInputUserId] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Activate SSE Real-time listener
  useQueueSSE();

  const handleJoinQueue = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputUserId.trim()) return;

    setIsSubmitting(true);
    setIdentity(eventId, zoneId, inputUserId.trim());

    try {
      const res = await fetch('http://localhost:8080/api/v1/queue/join', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event_id: eventId,
          user_id: inputUserId.trim(),
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setStatus('WAITING');
      } else {
        setError(data.message || 'Failed to join queue');
      }
    } catch (err) {
      setError('Unable to connect to API server.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReserveTicket = async () => {
    setIsSubmitting(true);
    try {
      const res = await fetch('http://localhost:8080/api/v1/tickets/reserve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event_id: eventId,
          zone_id: zoneId,
          user_id: inputUserId,
          quantity: 1,
          price: 6500.0,
        }),
      });

      const data = await res.json();
      if (res.status === 200 || res.status === 202) {
        setReservationSuccess(data.order_id);
      } else if (res.status === 409) {
        setStatus('SOLD_OUT');
      } else {
        setError(data.message || 'Reservation failed.');
      }
    } catch (err) {
      setError('Transaction execution failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
      <main className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-6">
        <div className="max-w-xl w-full bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl">
          {/* Header */}
          <div className="flex items-center space-x-3 mb-6">
            <div className="p-3 bg-indigo-600/20 text-indigo-400 rounded-xl">
              <Ticket className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">TicketPulse Engine</h1>
              <p className="text-sm text-slate-400">High-Throughput Concert Reservation</p>
            </div>
          </div>

          {/* Event Card Info */}
          <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-5 mb-6">
          <span className="bg-rose-500/10 text-rose-400 text-xs font-semibold px-2.5 py-1 rounded-full border border-rose-500/20">
            K-POP World Tour 2026
          </span>
            <h2 className="text-xl font-bold mt-2">BLACKPINK World Tour in Bangkok</h2>
            <div className="mt-2 text-sm text-slate-300 flex justify-between">
              <span>Zone: VIP-A (Standing)</span>
              <span className="font-semibold text-emerald-400">฿6,500 THB</span>
            </div>
          </div>

          {/* Dynamic UI Content Based on Status */}
          {status === 'IDLE' && (
              <form onSubmit={handleJoinQueue} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    User ID (UUID Format)
                  </label>
                  <input
                      type="text"
                      required
                      value={inputUserId}
                      onChange={(e) => setInputUserId(e.target.value)}
                      placeholder="e.g. 33333333-3333-3333-3333-333333333333"
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-slate-100 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-mono"
                  />
                </div>
                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-medium py-3 rounded-lg transition duration-200 flex items-center justify-center space-x-2"
                >
                  {isSubmitting ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                      <>
                        <Users className="w-5 h-5" />
                        <span>Enter Virtual Waiting Room</span>
                      </>
                  )}
                </button>
              </form>
          )}

          {status === 'WAITING' && (
              <div className="text-center py-8 space-y-4">
                <Loader2 className="w-12 h-12 text-indigo-500 animate-spin mx-auto" />
                <h3 className="text-lg font-semibold">Virtual Waiting Room Active</h3>
                <p className="text-slate-400 text-sm">Please do not refresh or close this tab.</p>
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-6">
                  <span className="text-xs uppercase tracking-widest text-slate-500">Your Current Rank</span>
                  <p className="text-5xl font-extrabold text-indigo-400 mt-2">
                    #{queuePosition !== null ? queuePosition : '...'}
                  </p>
                </div>
              </div>
          )}

          {status === 'READY' && (
              <div className="text-center py-6 space-y-4">
                <div className="inline-flex p-3 bg-emerald-500/10 text-emerald-400 rounded-full mb-2">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold text-emerald-400">It&apos;s Your Turn!</h3>
                <p className="text-slate-300 text-sm">You have reached Position #1. Lock your ticket now!</p>
                <button
                    onClick={handleReserveTicket}
                    disabled={isSubmitting}
                    className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-3.5 rounded-lg transition duration-200 flex items-center justify-center space-x-2 shadow-lg shadow-emerald-900/30"
                >
                  {isSubmitting ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                      <span>Buy Ticket Now (Atomic Lock)</span>
                  )}
                </button>
              </div>
          )}

          {status === 'RESERVED' && (
              <div className="text-center py-6 space-y-4">
                <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
                <h3 className="text-2xl font-bold text-emerald-400">Ticket Reserved Successfully!</h3>
                <p className="text-slate-300 text-sm">Order event is being processed asynchronously via Kafka Worker.</p>
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 font-mono text-xs text-slate-400 break-all">
                  Order ID: {orderId}
                </div>
                <button
                    onClick={reset}
                    className="w-full bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium py-2.5 rounded-lg transition"
                >
                  Back to Home
                </button>
              </div>
          )}

          {status === 'SOLD_OUT' && (
              <div className="text-center py-6 space-y-4">
                <AlertCircle className="w-12 h-12 text-rose-500 mx-auto" />
                <h3 className="text-xl font-bold text-rose-400">Tickets Sold Out!</h3>
                <p className="text-slate-400 text-sm">All available tickets for this zone have been claimed.</p>
                <button
                    onClick={reset}
                    className="w-full bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium py-2.5 rounded-lg transition"
                >
                  Try Again
                </button>
              </div>
          )}

          {status === 'ERROR' && (
              <div className="text-center py-6 space-y-4">
                <AlertCircle className="w-12 h-12 text-amber-500 mx-auto" />
                <h3 className="text-xl font-bold text-amber-400">System Notice</h3>
                <p className="text-slate-400 text-sm">{errorMessage}</p>
                <button
                    onClick={reset}
                    className="w-full bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium py-2.5 rounded-lg transition"
                >
                  Reset
                </button>
              </div>
          )}
        </div>
      </main>
  );
}