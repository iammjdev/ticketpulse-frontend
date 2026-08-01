'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { QRCodeSVG } from 'qrcode.react';
import {
    Clock,
    ShieldCheck,
    ArrowLeft,
    Loader2,
    AlertCircle,
    CreditCard,
    QrCode as QrCodeIcon,
    CheckCircle2,
    TicketX,
    PartyPopper,
} from 'lucide-react';
import { useQueueStore } from '@/store/useQueueStore';
import { formatTHB } from '@/lib/events';
import {
    createPaymentCharge,
    fetchOrderStatus,
    ApiError,
    type ChargeResponse,
    type PaymentMethod,
} from '@/lib/api';
import type { OrderStatus } from '@/lib/api';
import { useDictionary } from '@/store/useLanguageStore';
import ProtectedRoute from '@/components/client/ProtectedRoute';

const POLL_INTERVAL_MS = 3000;
const CHARGE_RETRY_LIMIT = 5;
const CHARGE_RETRY_DELAY_MS = 900;

function formatTime(seconds: number) {
    const clamped = Math.max(0, seconds);
    const mins = Math.floor(clamped / 60);
    const secs = clamped % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

function sleep(ms: number) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

type Overlay = 'none' | 'success' | 'expired';

function ResultOverlay({ kind }: { kind: Exclude<Overlay, 'none'> }) {
    const isSuccess = kind === 'success';
    return (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/70 backdrop-blur-sm p-4">
            <div className="max-w-sm w-full bg-surface-alt border border-line rounded-3xl p-8 text-center space-y-4 shadow-2xl">
                {isSuccess ? (
                    <>
                        <div className="relative mx-auto w-16 h-16 grid place-items-center">
                            <span className="absolute inset-0 rounded-full bg-success/20 animate-ping" />
                            <CheckCircle2 className="relative w-12 h-12 text-success" />
                        </div>
                        <h2 className="text-lg font-black text-ink flex items-center justify-center gap-2">
                            Payment Confirmed <PartyPopper className="w-5 h-5 text-gold" />
                        </h2>
                        <p className="text-xs text-muted">Your tickets are ready. Redirecting to My Tickets…</p>
                    </>
                ) : (
                    <>
                        <div className="mx-auto w-16 h-16 grid place-items-center rounded-full bg-danger/15">
                            <TicketX className="w-9 h-9 text-danger" />
                        </div>
                        <h2 className="text-lg font-black text-ink">Order Expired — Tickets Released</h2>
                        <p className="text-xs text-muted">
                            Payment wasn&apos;t completed in time, so your seats were returned to inventory. Redirecting…
                        </p>
                    </>
                )}
                <Loader2 className="w-4 h-4 text-muted animate-spin mx-auto" />
            </div>
        </div>
    );
}

function CheckoutContent() {
    const params = useParams();
    const router = useRouter();
    const { t } = useDictionary();
    const orderId = params?.orderId as string;

    const { orderSummary, eventId, reset } = useQueueStore();

    const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('PROMPTPAY');
    const [charge, setCharge] = useState<ChargeResponse | null>(null);
    const [chargeError, setChargeError] = useState<string | null>(null);
    const [status, setStatus] = useState<OrderStatus>('PENDING');
    const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
    const [overlay, setOverlay] = useState<Overlay>('none');

    const overlayRef = useRef<Overlay>('none');
    useEffect(() => {
        overlayRef.current = overlay;
    }, [overlay]);

    // Fetch (or re-fetch on payment-method switch) a simulated gateway charge. Retries
    // through 404s briefly — the order row is written asynchronously by the Kafka consumer,
    // so it may not exist yet in the first moment after the reservation redirect lands here.
    useEffect(() => {
        let cancelled = false;
        (async () => {
            setChargeError(null);
            for (let attempt = 0; attempt < CHARGE_RETRY_LIMIT; attempt++) {
                try {
                    const res = await createPaymentCharge(orderId, paymentMethod);
                    if (cancelled) return;
                    setCharge(res);
                    const remaining = Math.round((new Date(res.expires_at).getTime() - Date.now()) / 1000);
                    setSecondsLeft(Math.max(0, remaining));
                    return;
                } catch (err) {
                    const is404 = err instanceof ApiError && err.status === 404;
                    if (!is404 || attempt === CHARGE_RETRY_LIMIT - 1) {
                        if (!cancelled) {
                            setChargeError(err instanceof ApiError ? err.message : 'Failed to start payment.');
                        }
                        return;
                    }
                    await sleep(CHARGE_RETRY_DELAY_MS);
                }
            }
        })();
        return () => {
            cancelled = true;
        };
    }, [orderId, paymentMethod]);

    // Authoritative status poll — resyncs both order status and the live countdown to the
    // Redis TTL that actually governs cancellation, so the client timer can never drift.
    useEffect(() => {
        const interval = setInterval(async () => {
            if (overlayRef.current !== 'none') return;
            try {
                const res = await fetchOrderStatus(orderId);
                setStatus(res.status);
                if (res.status === 'PENDING') {
                    setSecondsLeft(res.expires_in_seconds);
                } else if (res.status === 'COMPLETED') {
                    setOverlay('success');
                } else if (res.status === 'CANCELLED' || res.status === 'EXPIRED') {
                    setOverlay('expired');
                }
            } catch {
                // Transient poll failures are ignored — the local countdown still governs UX,
                // and the next tick will retry.
            }
        }, POLL_INTERVAL_MS);
        return () => clearInterval(interval);
    }, [orderId]);

    // Smooth 1s local ticker between polls; hitting zero locally flips straight to the expired
    // overlay so the UI feels instant rather than waiting on the next 3s poll to confirm.
    useEffect(() => {
        if (overlay !== 'none' || secondsLeft === null) return;
        if (secondsLeft <= 0) {
            const expireTimer = setTimeout(() => setOverlay('expired'), 0);
            return () => clearTimeout(expireTimer);
        }
        const tickTimer = setTimeout(() => setSecondsLeft((s) => (s === null ? s : s - 1)), 1000);
        return () => clearTimeout(tickTimer);
    }, [secondsLeft, overlay]);

    // Redirect once an overlay is showing.
    useEffect(() => {
        if (overlay === 'success') {
            const timer = setTimeout(() => router.push('/my-tickets'), 2200);
            return () => clearTimeout(timer);
        }
        if (overlay === 'expired') {
            const timer = setTimeout(() => {
                reset();
                router.push(eventId ? `/events/${eventId}` : '/');
            }, 2600);
            return () => clearTimeout(timer);
        }
    }, [overlay, router, reset, eventId]);

    const displaySeconds = secondsLeft ?? 0;
    const isUrgent = displaySeconds <= 60;

    return (
        <main className="min-h-screen bg-surface text-ink p-4 sm:p-8 flex flex-col items-center justify-center">
            <div className="max-w-xl w-full space-y-6">
                <div className="flex items-center justify-between border-b border-line pb-4">
                    <button
                        onClick={() => router.back()}
                        className="flex items-center space-x-2 text-xs font-semibold text-muted hover:text-ink transition"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        <span>{t.checkout.backToSeatMap}</span>
                    </button>
                    <div className="flex items-center space-x-1.5 text-xs text-primary font-mono">
                        <ShieldCheck className="w-4 h-4" />
                        <span>{t.checkout.encryptedCheckout}</span>
                    </div>
                </div>

                {/* Live Countdown Banner */}
                <div
                    className={`p-4 rounded-2xl flex items-center justify-between text-xs shadow-lg border transition-colors ${
                        isUrgent ? 'bg-danger/10 border-danger/30' : 'bg-surface-alt border-line'
                    }`}
                >
                    <div className={`flex items-center space-x-2 font-bold ${isUrgent ? 'text-danger' : 'text-ink'}`}>
                        <Clock className={`w-4 h-4 ${isUrgent ? 'animate-pulse' : ''}`} />
                        <span>{t.checkout.expirationTimer}</span>
                    </div>
                    <span
                        className={`font-mono text-sm font-black px-3 py-1 rounded-lg border ${
                            isUrgent ? 'text-danger bg-danger/10 border-danger/40' : 'text-ink bg-surface border-line'
                        }`}
                    >
                        {secondsLeft === null ? '--:--' : formatTime(displaySeconds)}
                    </span>
                </div>

                <div className="bg-surface-alt border border-line rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl">
                    <div className="space-y-1 text-center sm:text-left">
                        <h1 className="text-xl font-extrabold text-ink">{t.checkout.paymentTitle}</h1>
                        <p className="text-xs text-muted">{t.checkout.paymentSubtitle}</p>
                    </div>

                    {/* Payment Method Toggle */}
                    <div className="flex gap-2">
                        {(['PROMPTPAY', 'CREDIT_CARD'] as PaymentMethod[]).map((method) => (
                            <button
                                key={method}
                                type="button"
                                onClick={() => setPaymentMethod(method)}
                                className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold border transition ${
                                    paymentMethod === method
                                        ? 'bg-primary text-white border-primary'
                                        : 'bg-surface text-muted border-line hover:text-ink'
                                }`}
                            >
                                {method === 'PROMPTPAY' ? (
                                    <QrCodeIcon className="w-3.5 h-3.5" />
                                ) : (
                                    <CreditCard className="w-3.5 h-3.5" />
                                )}
                                {method === 'PROMPTPAY' ? 'PromptPay QR' : 'Credit Card'}
                            </button>
                        ))}
                    </div>

                    {chargeError && (
                        <div className="p-4 rounded-xl bg-danger/10 border border-danger/40 text-danger text-xs flex items-center gap-3">
                            <AlertCircle className="w-5 h-5 flex-shrink-0" />
                            <span>{chargeError}</span>
                        </div>
                    )}

                    {!charge && !chargeError && (
                        <div className="py-10 grid place-items-center">
                            <Loader2 className="w-6 h-6 text-primary animate-spin" />
                        </div>
                    )}

                    {charge && paymentMethod === 'PROMPTPAY' && (
                        <div className="p-6 bg-white rounded-2xl text-zinc-900 max-w-xs mx-auto flex flex-col items-center space-y-3 shadow-2xl">
                            <div className="w-44 h-44 flex items-center justify-center">
                                <QRCodeSVG value={charge.promptpay_payload || charge.charge_id} size={168} level="M" />
                            </div>
                            <span className="text-[9px] bg-primary text-white px-2 py-0.5 rounded font-mono font-bold uppercase tracking-wider">
                                PROMPTPAY QR
                            </span>
                            <div className="text-center pt-1">
                                <span className="text-[10px] text-zinc-500 block font-bold uppercase tracking-wider">
                                    {t.checkout.paymentAmount}
                                </span>
                                <span className="text-xl font-black text-zinc-900 font-mono">
                                    {formatTHB(charge.amount)} THB
                                </span>
                            </div>
                        </div>
                    )}

                    {charge && paymentMethod === 'CREDIT_CARD' && (
                        <div className="p-6 bg-surface border border-line rounded-2xl max-w-xs mx-auto flex flex-col items-center space-y-3 text-center">
                            <CreditCard className="w-10 h-10 text-primary" />
                            <p className="text-xs text-muted">
                                Card charge simulated (no real gateway is connected). Confirm via webhook or the admin
                                payment simulator to complete this order.
                            </p>
                            <span className="text-xl font-black text-success font-mono">{formatTHB(charge.amount)} THB</span>
                        </div>
                    )}

                    <div className="bg-surface border border-line rounded-xl p-4 text-xs font-mono space-y-2">
                        <div className="flex justify-between text-muted">
                            <span>{t.checkout.orderReference}:</span>
                            <span className="text-primary truncate max-w-[200px]">{orderId}</span>
                        </div>
                        <div className="flex justify-between text-muted">
                            <span>{t.checkout.event}:</span>
                            <span className="text-ink">{orderSummary?.eventTitle ?? '—'}</span>
                        </div>
                        <div className="flex justify-between text-muted">
                            <span>{t.checkout.zoneSeats}:</span>
                            <span className="text-success font-bold">
                                {orderSummary ? `${orderSummary.zoneLabel} (${orderSummary.seatIds.join(', ')})` : '—'}
                            </span>
                        </div>
                        <div className="flex justify-between text-muted">
                            <span>Status:</span>
                            <span className="text-ink font-bold">{status}</span>
                        </div>
                    </div>

                    <p className="text-center text-[10px] text-muted">
                        This page checks your payment status automatically — no need to refresh.
                    </p>
                </div>
            </div>

            {overlay !== 'none' && <ResultOverlay kind={overlay} />}
        </main>
    );
}

export default function DynamicCheckoutPage() {
    return (
        <ProtectedRoute>
            <CheckoutContent />
        </ProtectedRoute>
    );
}
