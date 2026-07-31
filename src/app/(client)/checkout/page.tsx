'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useQueueStore } from '@/store/useQueueStore';
import {
    CreditCard,
    Clock,
    QrCode,
    CheckCircle2,
    ShieldCheck,
    ArrowLeft,
    Loader2
} from 'lucide-react';

export default function CheckoutPage() {
    const router = useRouter();
    const { orderId, reset } = useQueueStore();

    // 10-Minute Hold Expiration Countdown Timer (600 seconds)
    const [timeLeft, setTimeLeft] = useState(600);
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
        <main className="min-h-screen bg-slate-950 text-slate-100 p-4 sm:p-8 flex flex-col items-center justify-center">
            <div className="max-w-xl w-full space-y-6">

                {/* Top Bar Navigation */}
                <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                    <button
                        onClick={() => router.back()}
                        className="flex items-center space-x-2 text-xs font-semibold text-slate-400 hover:text-white transition"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Back to Seat Map</span>
                    </button>
                    <div className="flex items-center space-x-1.5 text-xs text-indigo-400 font-mono">
                        <ShieldCheck className="w-4 h-4" />
                        <span>256-Bit Encrypted Checkout</span>
                    </div>
                </div>

                {/* Redis TTL Countdown Banner */}
                <div className="bg-rose-950/40 border border-rose-500/30 p-4 rounded-2xl flex items-center justify-between text-xs shadow-lg">
                    <div className="flex items-center space-x-2 text-rose-300 font-bold">
                        <Clock className="w-4 h-4 animate-pulse text-rose-400" />
                        <span>SEAT LOCK EXPIRATION TIMER</span>
                    </div>
                    <span className="font-mono text-sm font-black text-rose-400 bg-rose-950/80 px-3 py-1 rounded-lg border border-rose-500/40">
            {formatTime(timeLeft)} MIN
          </span>
                </div>

                {/* Main Payment Section */}
                <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl">

                    <div className="space-y-1 text-center sm:text-left">
                        <h1 className="text-xl font-extrabold text-white">PromptPay Dynamic QR Payment</h1>
                        <p className="text-xs text-slate-400">
                            Scan QR Code using any Mobile Banking app in Thailand to complete order.
                        </p>
                    </div>

                    {/* Dynamic PromptPay QR Code Display */}
                    <div className="p-6 bg-white rounded-2xl text-slate-950 max-w-xs mx-auto flex flex-col items-center space-y-3 shadow-2xl">
                        <div className="w-44 h-44 bg-slate-900 rounded-xl flex flex-col items-center justify-center text-white relative p-2">
                            <QrCode className="w-32 h-32 text-indigo-400" />
                            <span className="text-[9px] bg-indigo-600 text-white px-2 py-0.5 rounded font-mono font-bold uppercase tracking-wider mt-1">
                PROMPTPAY QR
              </span>
                        </div>
                        <div className="text-center pt-1">
                            <span className="text-[10px] text-slate-500 block font-bold uppercase tracking-wider">PAYMENT AMOUNT</span>
                            <span className="text-xl font-black text-slate-900 font-mono">฿6,500.00 THB</span>
                        </div>
                    </div>

                    {/* Order Details Metadata */}
                    <div className="bg-slate-950 border border-slate-800/80 rounded-xl p-4 text-xs font-mono space-y-2">
                        <div className="flex justify-between text-slate-400">
                            <span>Order Reference ID:</span>
                            <span className="text-indigo-300 truncate max-w-[200px]">{orderId || 'fe63a13c-demo-order'}</span>
                        </div>
                        <div className="flex justify-between text-slate-400">
                            <span>Event:</span>
                            <span className="text-slate-200">BLACKPINK World Tour 2026</span>
                        </div>
                        <div className="flex justify-between text-slate-400">
                            <span>Zone / Seat:</span>
                            <span className="text-emerald-400 font-bold">VIP-A (Standing)</span>
                        </div>
                    </div>

                    {/* Simulate Payment Action */}
                    <button
                        onClick={handleSimulatePayment}
                        disabled={isProcessing}
                        className="w-full py-4 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black rounded-xl text-xs transition duration-200 shadow-lg shadow-emerald-500/20 flex items-center justify-center space-x-2"
                    >
                        {isProcessing ? (
                            <Loader2 className="w-5 h-5 animate-spin" />
                        ) : (
                            <>
                                <CheckCircle2 className="w-4 h-4" />
                                <span>SIMULATE SUCCESSFUL PAYMENT</span>
                            </>
                        )}
                    </button>

                </div>

            </div>
        </main>
    );
}