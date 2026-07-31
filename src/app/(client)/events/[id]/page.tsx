'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
    Calendar,
    MapPin,
    Clock,
    ShieldCheck,
    Sparkles,
    Flame,
    ArrowRight,
    Info,
    CheckCircle2,
    AlertTriangle
} from 'lucide-react';

export default function EventDetailPage() {
    const params = useParams();
    const router = useRouter();
    const eventId = (params?.id as string) || '11111111-1111-1111-1111-111111111111';

    const [activeTab, setActiveTab] = useState<'tiers' | 'rules' | 'venue'>('tiers');

    return (
        <main className="min-h-screen bg-slate-950 text-slate-100 p-4 sm:p-8 flex flex-col items-center">
            <div className="max-w-5xl w-full space-y-8">

                {/* Concert Main Banner Header */}
                <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-purple-950 via-pink-950 to-slate-950 border border-slate-800 p-6 sm:p-10 shadow-2xl flex flex-col md:flex-row gap-8 items-center">

                    {/* Official Poster Container */}
                    <div className="w-full md:w-64 h-80 bg-gradient-to-tr from-pink-600 to-purple-800 rounded-2xl flex flex-col items-center justify-center p-6 text-center shadow-2xl border border-white/10 flex-shrink-0 relative group">
                        <Sparkles className="w-12 h-12 text-pink-300 mb-2 animate-pulse" />
                        <span className="text-xs font-black text-white tracking-widest uppercase">OFFICIAL CONCERT POSTER</span>
                        <span className="text-[11px] text-pink-200 mt-1">BLACKPINK World Tour</span>
                        <div className="absolute inset-0 bg-black/20 rounded-2xl opacity-0 group-hover:opacity-100 transition"></div>
                    </div>

                    {/* Event Fast Details */}
                    <div className="flex-1 space-y-4 text-center md:text-left">
                        <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
              <span className="px-3 py-1 rounded-full text-[10px] font-bold bg-pink-500/20 text-pink-300 border border-pink-500/30 flex items-center space-x-1">
                <Flame className="w-3 h-3 text-pink-400" />
                <span>HOT SELLING WORLD TOUR</span>
              </span>
                            <span className="px-3 py-1 rounded-full text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                SYSTEM QUEUE READY
              </span>
                        </div>

                        <h1 className="text-2xl sm:text-4xl font-black text-white leading-tight">
                            BLACKPINK <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-400 to-purple-400">[DEADLINE]</span> WORLD TOUR IN BANGKOK
                        </h1>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-300 pt-2">
                            <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800/80 flex items-center space-x-3">
                                <Calendar className="w-5 h-5 text-purple-400 flex-shrink-0" />
                                <div>
                                    <span className="text-slate-500 block text-[10px]">SHOW DATE</span>
                                    <strong className="text-white">26 - 27 SEP 2026 (19:00 PM)</strong>
                                </div>
                            </div>

                            <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800/80 flex items-center space-x-3">
                                <MapPin className="w-5 h-5 text-pink-400 flex-shrink-0" />
                                <div>
                                    <span className="text-slate-500 block text-[10px]">VENUE</span>
                                    <strong className="text-white">Rajamangala National Stadium</strong>
                                </div>
                            </div>
                        </div>

                        {/* CTA Button -> Enter Virtual Waiting Room */}
                        <div className="pt-4 flex flex-col sm:flex-row items-center gap-4">
                            <button
                                onClick={() => router.push(`/queue/${eventId}`)}
                                className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-pink-500 via-purple-600 to-indigo-600 hover:opacity-95 text-white font-extrabold rounded-2xl text-xs shadow-xl shadow-pink-600/30 flex items-center justify-center space-x-2 transition tracking-wider uppercase"
                            >
                                <Clock className="w-4 h-4 text-amber-300 animate-spin" />
                                <span>JOIN VIRTUAL WAITING ROOM QUEUE</span>
                                <ArrowRight className="w-4 h-4 ml-1" />
                            </button>

                            <span className="text-[11px] text-slate-400 font-mono">
                Price Tiers: <strong className="text-emerald-400">฿2,800 - ฿9,800 THB</strong>
              </span>
                        </div>
                    </div>

                </div>

                {/* Tab Selector Sections */}
                <div className="space-y-6">
                    <div className="flex border-b border-slate-800 space-x-6 text-xs font-bold">
                        <button
                            onClick={() => setActiveTab('tiers')}
                            className={`pb-3 border-b-2 transition ${activeTab === 'tiers' ? 'border-pink-500 text-pink-400 font-extrabold' : 'border-transparent text-slate-400 hover:text-slate-200'}`}
                        >
                            Ticket Tiers & Pricing
                        </button>
                        <button
                            onClick={() => setActiveTab('rules')}
                            className={`pb-3 border-b-2 transition ${activeTab === 'rules' ? 'border-pink-500 text-pink-400 font-extrabold' : 'border-transparent text-slate-400 hover:text-slate-200'}`}
                        >
                            Entry Regulations & Policy
                        </button>
                        <button
                            onClick={() => setActiveTab('venue')}
                            className={`pb-3 border-b-2 transition ${activeTab === 'venue' ? 'border-pink-500 text-pink-400 font-extrabold' : 'border-transparent text-slate-400 hover:text-slate-200'}`}
                        >
                            Stadium Gate Map
                        </button>
                    </div>

                    {/* Tab 1: Ticket Tiers Table */}
                    {activeTab === 'tiers' && (
                        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4">
                            <h3 className="text-sm font-bold text-white flex items-center space-x-2">
                                <Info className="w-4 h-4 text-pink-400" />
                                <span>Zone Pricing Breakdown</span>
                            </h3>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                                <div className="p-4 bg-slate-950 rounded-2xl border border-purple-500/40 space-y-2">
                                    <div className="flex justify-between font-bold text-purple-300">
                                        <span>VIP Standing A/B</span>
                                        <span className="text-emerald-400">฿9,800</span>
                                    </div>
                                    <p className="text-[11px] text-slate-400">Includes Soundcheck Pass, Priority Gate Entry, Lanyard Pass.</p>
                                </div>

                                <div className="p-4 bg-slate-950 rounded-2xl border border-indigo-500/40 space-y-2">
                                    <div className="flex justify-between font-bold text-indigo-300">
                                        <span>CAT 1 Reserved Seated</span>
                                        <span className="text-emerald-400">฿6,500</span>
                                    </div>
                                    <p className="text-[11px] text-slate-400">Tiered Seated Row view facing main stage directly.</p>
                                </div>

                                <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 space-y-2">
                                    <div className="flex justify-between font-bold text-slate-300">
                                        <span>CAT 2 Upper Seated</span>
                                        <span className="text-emerald-400">฿3,500</span>
                                    </div>
                                    <p className="text-[11px] text-slate-400">Upper balcony stadium view with full light show angle.</p>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Tab 2: Rules */}
                    {activeTab === 'rules' && (
                        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-3 text-xs text-slate-300">
                            <div className="flex items-center space-x-2 text-amber-400 font-bold mb-2">
                                <AlertTriangle className="w-4 h-4" />
                                <span>Important Concert Guidelines</span>
                            </div>
                            <ul className="list-disc pl-5 space-y-1.5 leading-relaxed text-slate-400">
                                <li>Ticket buyer name must match the National ID / Passport presented at the gate.</li>
                                <li>Maximum 4 tickets allowed per user transaction.</li>
                                <li>Dynamic QR E-Tickets refresh every 30 seconds to prevent screenshot reselling.</li>
                            </ul>
                        </div>
                    )}

                    {/* Tab 3: Venue */}
                    {activeTab === 'venue' && (
                        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 text-center space-y-4">
                            <div className="w-full h-48 bg-slate-950 rounded-2xl border border-slate-800 flex items-center justify-center text-slate-500 text-xs font-mono">
                                [STADIUM MASTER LAYOUT MAP VIEW]
                            </div>
                        </div>
                    )}
                </div>

            </div>
        </main>
    );
}