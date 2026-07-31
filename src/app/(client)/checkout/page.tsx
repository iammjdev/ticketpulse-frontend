'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useQueueStore } from '@/store/useQueueStore';
import { formatTHB } from '@/lib/events';
import { useDictionary } from '@/store/useLanguageStore';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import {
    Clock,
    QrCode,
    CheckCircle2,
    ShieldCheck,
    ArrowLeft,
    Loader2
} from 'lucide-react';

const HOLD_SECONDS = 600; // Mirrors the backend's Redis seat-lock TTL (not exposed via API yet)

function CheckoutContent() {
    const router = useRouter();
    const { orderId, orderSummary } = useQueueStore();
    const { t } = useDictionary();

    const [timeLeft, setTimeLeft] = useState(HOLD_SECONDS);
    const [isProcessing, setIsProcessing] = useState(false);

    useEffect(() => {
        if (timeLeft <= 0) return;
        const timer = setInterval(() => {
            setTimeLeft((prev) => prev - 1);
        }, 1000);

        return () => clearInterval(timer);
    }, [timeLeft]);

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    const handleSimulatePayment = () => {
        setIsProcessing(true);
        setTimeout(() => {
            setIsProcessing(false);
            router.push('/my-tickets');
        }, 1500);
    };

    return (
        <main className="min-h-screen bg-surface text-ink p-4 sm:p-8 flex flex-col items-center justify-center">
            <div className="max-w-xl w-full space-y-6">

                {/* Top Bar Navigation */}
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

                {/* Redis TTL Countdown Banner */}
                <div className="bg-danger/10 border border-danger/30 p-4 rounded-2xl flex items-center justify-between text-xs shadow-lg">
                    <div className="flex items-center space-x-2 text-danger font-bold">
                        <Clock className="w-4 h-4 animate-pulse" />
                        <span>{t.checkout.expirationTimer}</span>
                    </div>
                    <span className="font-mono text-sm font-black text-danger bg-danger/10 px-3 py-1 rounded-lg border border-danger/40">
                        {formatTime(timeLeft)} MIN
                    </span>
                </div>

                {/* Main Payment Section */}
                <div className="bg-surface-alt border border-line rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl">

                    <div className="space-y-1 text-center sm:text-left">
                        <h1 className="text-xl font-extrabold text-ink">{t.checkout.paymentTitle}</h1>
                        <p className="text-xs text-muted">
                            {t.checkout.paymentSubtitle}
                        </p>
                    </div>

                    {/* Dynamic PromptPay QR Code Display — literal white/black card, always
                        legible regardless of theme (mirrors a real printed PromptPay slip). */}
                    <div className="p-6 bg-white rounded-2xl text-zinc-900 max-w-xs mx-auto flex flex-col items-center space-y-3 shadow-2xl">
                        <div className="w-44 h-44 bg-zinc-900 rounded-xl flex flex-col items-center justify-center text-white relative p-2">
                            <QrCode className="w-32 h-32 text-primary" />
                            <span className="text-[9px] bg-primary text-white px-2 py-0.5 rounded font-mono font-bold uppercase tracking-wider mt-1">
                                PROMPTPAY QR
                            </span>
                        </div>
                        <div className="text-center pt-1">
                            <span className="text-[10px] text-zinc-500 block font-bold uppercase tracking-wider">{t.checkout.paymentAmount}</span>
                            <span className="text-xl font-black text-zinc-900 font-mono">
                                {formatTHB(orderSummary?.amount ?? 0)} THB
                            </span>
                        </div>
                    </div>

                    {/* Order Details Metadata */}
                    <div className="bg-surface border border-line rounded-xl p-4 text-xs font-mono space-y-2">
                        <div className="flex justify-between text-muted">
                            <span>{t.checkout.orderReference}:</span>
                            <span className="text-primary truncate max-w-[200px]">{orderId || 'pending'}</span>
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
                    </div>

                    {/* Simulate Payment Action */}
                    <button
                        onClick={handleSimulatePayment}
                        disabled={isProcessing}
                        className="w-full py-4 bg-success hover:opacity-90 text-white font-black rounded-xl text-xs transition duration-200 shadow-lg shadow-success/20 flex items-center justify-center space-x-2"
                    >
                        {isProcessing ? (
                            <Loader2 className="w-5 h-5 animate-spin" />
                        ) : (
                            <>
                                <CheckCircle2 className="w-4 h-4" />
                                <span>{t.checkout.confirmPayment}</span>
                            </>
                        )}
                    </button>

                </div>

            </div>
        </main>
    );
}

export default function CheckoutPage() {
    return (
        <ProtectedRoute>
            <CheckoutContent />
        </ProtectedRoute>
    );
}
