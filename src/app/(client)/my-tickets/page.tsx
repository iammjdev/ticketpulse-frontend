'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useQueueStore } from '@/store/useQueueStore';
import {
    Ticket,
    QrCode,
    RefreshCw,
    CheckCircle2,
    ArrowLeft,
    Calendar,
    MapPin,
    ShieldCheck,
    Download
} from 'lucide-react';

export default function MyTicketsPage() {
    const { orderId } = useQueueStore();

    // Anti-Screenshot Dynamic Rotating QR Code Security Simulation (Refreshes every 30s)
    const [countdown, setCountdown] = useState(30);

    useEffect(() => {
        const timer = setInterval(() => {
            setCountdown((prev) => (prev <= 1 ? 30 : prev - 1));
        }, 1000);

        return () => clearInterval(timer);
    }, []);

    return (
        <main className="min-h-screen bg-slate-950 text-slate-100 p-4 sm:p-8 flex flex-col items-center justify-center">
            <div className="max-w-md w-full space-y-6">

                {/* Navigation Bar */}
                <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                    <Link
                        href="/"
                        className="flex items-center space-x-2 text-xs font-semibold text-slate-400 hover:text-white transition"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Back to Concerts</span>
                    </Link>
                    <div className="flex items-center space-x-1.5 text-xs text-emerald-400 font-mono">
                        <ShieldCheck className="w-4 h-4" />
                        <span>Verified Pass</span>
                    </div>
                </div>

                {/* E-Ticket Card Layout */}
                <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl">

                    {/* Ticket Header Banner */}
                    <div className="bg-gradient-to-r from-pink-600 via-purple-600 to-indigo-600 p-6 text-white space-y-2">
                        <div className="flex justify-between items-center">
              <span className="text-[10px] uppercase font-bold tracking-widest bg-white/20 backdrop-blur-md px-2.5 py-1 rounded-full border border-white/20">
                OFFICIAL ENTRY PASS
              </span>
                            <span className="text-xs font-mono font-bold">GATE 03</span>
                        </div>

                        <h1 className="text-xl font-black tracking-tight pt-1">BLACKPINK WORLD TOUR 2026</h1>
                        <p className="text-xs opacity-90 font-medium">BLACKPINK World Tour in Bangkok</p>
                    </div>

                    {/* Ticket Body Details */}
                    <div className="p-6 space-y-6 bg-slate-950">

                        {/* Dynamic QR Code Pass Container */}
                        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl text-center space-y-4 shadow-inner relative">
                            <div className="w-44 h-44 mx-auto bg-white p-3 rounded-2xl flex flex-col items-center justify-center shadow-lg relative">
                                <QrCode className="w-36 h-36 text-slate-950" />
                            </div>

                            {/* Dynamic Refresh Timer Badge */}
                            <div className="inline-flex items-center space-x-1.5 bg-slate-950 px-3 py-1.5 rounded-full border border-slate-800 text-[10px] font-mono text-indigo-300">
                                <RefreshCw className="w-3 h-3 animate-spin text-indigo-400" />
                                <span>DYNAMIC HMAC QR REFRESHES IN: <strong className="text-white">{countdown}s</strong></span>
                            </div>
                            <p className="text-[10px] text-slate-500">
                                Anti-Screenshot Security Active. Present this live pass atฮอลล์ประตูทางเข้า
                            </p>
                        </div>

                        {/* Event Info Details */}
                        <div className="space-y-3 text-xs">
                            <div className="flex items-center space-x-3 text-slate-300">
                                <Calendar className="w-4 h-4 text-purple-400 flex-shrink-0" />
                                <div>
                                    <span className="text-slate-500 block text-[10px]">DATE & TIME</span>
                                    <span className="font-semibold">26 SEP 2026 | Doors Open 16:00 PM</span>
                                </div>
                            </div>

                            <div className="flex items-center space-x-3 text-slate-300">
                                <MapPin className="w-4 h-4 text-indigo-400 flex-shrink-0" />
                                <div>
                                    <span className="text-slate-500 block text-[10px]">VENUE</span>
                                    <span className="font-semibold">Rajamangala National Stadium</span>
                                </div>
                            </div>

                            <div className="flex items-center space-x-3 text-slate-300">
                                <Ticket className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                                <div>
                                    <span className="text-slate-500 block text-[10px]">SEAT / ZONE TIER</span>
                                    <span className="font-bold text-emerald-400">VIP-A Standing (฿6,500 THB)</span>
                                </div>
                            </div>
                        </div>

                        {/* Order Reference ID */}
                        <div className="pt-4 border-t border-slate-800/80 flex justify-between items-center text-xs font-mono">
                            <span className="text-slate-500">Order Ref:</span>
                            <span className="text-indigo-300 font-bold truncate max-w-[180px]">
                {orderId || 'fe63a13c-demo-order'}
              </span>
                        </div>

                    </div>

                </div>

                {/* Action Button */}
                <button
                    onClick={() => alert('E-Ticket downloaded as PDF/Wallet Pass')}
                    className="w-full py-3.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 font-bold rounded-xl text-xs transition flex items-center justify-center space-x-2"
                >
                    <Download className="w-4 h-4" />
                    <span>Save Pass to Apple / Google Wallet</span>
                </button>

            </div>
        </main>
    );
}