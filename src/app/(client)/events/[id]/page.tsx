'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { notFound } from 'next/navigation';
import {
    Calendar,
    MapPin,
    Clock,
    Sparkles,
    Flame,
    ArrowRight,
    Info,
    AlertTriangle,
} from 'lucide-react';
import { fetchEventById, type EventDetail } from '@/lib/api';
import { formatTHB } from '@/lib/events';
import { useDictionary } from '@/store/useLanguageStore';

function DetailSkeleton() {
    return (
        <main className="min-h-screen bg-surface text-ink p-4 sm:p-8 flex flex-col items-center">
            <div className="max-w-5xl w-full space-y-8 animate-pulse">
                <div className="h-80 rounded-3xl bg-surface-alt border border-line" />
                <div className="space-y-4">
                    <div className="h-6 w-64 bg-surface-alt rounded" />
                    <div className="h-40 rounded-3xl bg-surface-alt border border-line" />
                </div>
            </div>
        </main>
    );
}

export default function EventDetailPage() {
    const params = useParams();
    const router = useRouter();
    const { t } = useDictionary();
    const eventId = params?.id as string;

    const [event, setEvent] = useState<EventDetail | null>(null);
    const [notFoundFlag, setNotFoundFlag] = useState(false);
    const [activeTab, setActiveTab] = useState<'tiers' | 'rules' | 'venue'>('tiers');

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
        return <DetailSkeleton />;
    }

    const eventDate = new Date(event.event_date);
    const dateLabel = Number.isNaN(eventDate.getTime())
        ? 'TBA'
        : eventDate.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase();
    const minPrice = event.zones.length > 0 ? Math.min(...event.zones.map((z) => z.price)) : 0;
    const maxPrice = event.zones.length > 0 ? Math.max(...event.zones.map((z) => z.price)) : 0;
    const isEnded = event.status === 'ENDED';

    return (
        <main className="min-h-screen bg-surface text-ink p-4 sm:p-8 flex flex-col items-center">
            <div className="max-w-5xl w-full space-y-8">

                {/* Concert Main Banner Header */}
                <div
                    className="relative rounded-3xl overflow-hidden border border-line p-6 sm:p-10 shadow-2xl flex flex-col md:flex-row gap-8 items-center"
                    style={{ background: event.banner_url ? `url(${event.banner_url}) center/cover` : 'linear-gradient(135deg,#4F39F6 0%,#2A6DF4 55%,#12102A 100%)' }}
                >
                    {/* Official Poster Container */}
                    <div className="w-full md:w-64 h-80 bg-black/20 backdrop-blur-sm rounded-2xl flex flex-col items-center justify-center p-6 text-center shadow-2xl border border-white/10 flex-shrink-0 relative group">
                        <Sparkles className="w-12 h-12 text-white mb-2 animate-pulse" />
                        <span className="text-xs font-black text-white tracking-widest uppercase">OFFICIAL EVENT POSTER</span>
                        <div className="absolute inset-0 bg-black/20 rounded-2xl opacity-0 group-hover:opacity-100 transition"></div>
                    </div>

                    {/* Event Fast Details */}
                    <div className="flex-1 space-y-4 text-center md:text-left">
                        <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
                            <span className="px-3 py-1 rounded-full text-[10px] font-bold bg-white/15 text-white border border-white/25 flex items-center space-x-1 backdrop-blur-sm">
                                <Flame className="w-3 h-3" />
                                <span>CONCERT</span>
                            </span>
                            <span className="px-3 py-1 rounded-full text-[10px] font-mono font-bold bg-success/20 text-white border border-white/25 backdrop-blur-sm">
                                {event.status}
                            </span>
                        </div>

                        <h1 className="text-2xl sm:text-4xl font-black text-white leading-tight drop-shadow-sm">
                            {event.title}
                        </h1>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-2">
                            <div className="bg-black/25 backdrop-blur-sm p-3 rounded-xl border border-white/15 flex items-center space-x-3">
                                <Calendar className="w-5 h-5 text-white flex-shrink-0" />
                                <div>
                                    <span className="text-white/70 block text-[10px]">SHOW DATE</span>
                                    <strong className="text-white">{dateLabel}</strong>
                                </div>
                            </div>

                            <div className="bg-black/25 backdrop-blur-sm p-3 rounded-xl border border-white/15 flex items-center space-x-3">
                                <MapPin className="w-5 h-5 text-white flex-shrink-0" />
                                <div>
                                    <span className="text-white/70 block text-[10px]">VENUE</span>
                                    <strong className="text-white">{event.venue.name}, {event.venue.location}</strong>
                                </div>
                            </div>
                        </div>

                        {/* CTA Button -> Enter Virtual Waiting Room */}
                        <div className="pt-4 flex flex-col sm:flex-row items-center gap-4">
                            <button
                                onClick={() => router.push(`/queue/${eventId}`)}
                                disabled={isEnded}
                                className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-accent to-primary hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed text-white font-extrabold rounded-2xl text-xs shadow-xl shadow-accent/20 flex items-center justify-center space-x-2 transition tracking-wider uppercase"
                            >
                                <Clock className="w-4 h-4 text-gold animate-spin" />
                                <span>{t.eventDetail.joinQueue}</span>
                                <ArrowRight className="w-4 h-4 ml-1" />
                            </button>

                            <span className="text-[11px] text-white/80 font-mono">
                                {t.eventDetail.priceTiersLabel}: <strong className="text-white">{formatTHB(minPrice)} - {formatTHB(maxPrice)} THB</strong>
                            </span>
                        </div>
                    </div>
                </div>

                {/* Tab Selector Sections */}
                <div className="space-y-6">
                    <div className="flex border-b border-line space-x-6 text-xs font-bold">
                        <button
                            onClick={() => setActiveTab('tiers')}
                            className={`pb-3 border-b-2 transition ${activeTab === 'tiers' ? 'border-accent text-accent font-extrabold' : 'border-transparent text-muted hover:text-ink'}`}
                        >
                            {t.eventDetail.ticketTiers}
                        </button>
                        <button
                            onClick={() => setActiveTab('rules')}
                            className={`pb-3 border-b-2 transition ${activeTab === 'rules' ? 'border-accent text-accent font-extrabold' : 'border-transparent text-muted hover:text-ink'}`}
                        >
                            {t.eventDetail.regulations}
                        </button>
                        <button
                            onClick={() => setActiveTab('venue')}
                            className={`pb-3 border-b-2 transition ${activeTab === 'venue' ? 'border-accent text-accent font-extrabold' : 'border-transparent text-muted hover:text-ink'}`}
                        >
                            {t.eventDetail.gateMap}
                        </button>
                    </div>

                    {/* Tab 1: Ticket Tiers Table */}
                    {activeTab === 'tiers' && (
                        <div className="bg-surface-alt border border-line rounded-3xl p-6 space-y-4">
                            <h3 className="text-sm font-bold text-ink flex items-center space-x-2">
                                <Info className="w-4 h-4 text-accent" />
                                <span>{t.eventDetail.zonePricingBreakdown}</span>
                            </h3>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                                {event.zones.map((zone, i) => (
                                    <div
                                        key={zone.id}
                                        className={`p-4 bg-surface rounded-2xl border space-y-2 ${
                                            i === 0 ? 'border-primary/40' : i === 1 ? 'border-accent/40' : 'border-line'
                                        }`}
                                    >
                                        <div className={`flex justify-between font-bold ${i === 0 ? 'text-primary' : i === 1 ? 'text-accent' : 'text-ink'}`}>
                                            <span>{zone.name}</span>
                                            <span className="text-success">{formatTHB(zone.price)}</span>
                                        </div>
                                        <p className="text-[11px] text-muted uppercase tracking-wide">
                                            {zone.type === 'STANDING' ? t.seats.standing : t.seats.seated}
                                        </p>
                                        <p className="text-[10px] text-muted">
                                            {zone.available_seats.toLocaleString()} / {zone.total_capacity.toLocaleString()} available
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Tab 2: Rules */}
                    {activeTab === 'rules' && (
                        <div className="bg-surface-alt border border-line rounded-3xl p-6 space-y-3 text-xs text-ink">
                            <div className="flex items-center space-x-2 text-warning font-bold mb-2">
                                <AlertTriangle className="w-4 h-4" />
                                <span>Important Event Guidelines</span>
                            </div>
                            <ul className="list-disc pl-5 space-y-1.5 leading-relaxed text-muted">
                                <li>Ticket buyer name must match the National ID / Passport presented at the gate.</li>
                                <li>Maximum 4 tickets allowed per user transaction.</li>
                                <li>Dynamic QR e-tickets refresh every 30 seconds to prevent screenshot reselling.</li>
                            </ul>
                        </div>
                    )}

                    {/* Tab 3: Venue */}
                    {activeTab === 'venue' && (
                        <div className="bg-surface-alt border border-line rounded-3xl p-8 text-center space-y-4">
                            <div className="w-full h-48 bg-surface rounded-2xl border border-line flex flex-col items-center justify-center text-muted text-xs font-mono gap-1">
                                <span>[{event.venue.name.toUpperCase()} GATE MAP VIEW]</span>
                                <span className="text-[10px]">{event.venue.location} · Capacity {event.venue.capacity.toLocaleString()}</span>
                            </div>
                        </div>
                    )}
                </div>

            </div>
        </main>
    );
}
