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
    Mic2,
    HelpCircle,
} from 'lucide-react';
import DOMPurify from 'isomorphic-dompurify';
import { fetchEventById, type EventDetail } from '@/lib/api';
import { formatTHB } from '@/lib/events';
import { parseRichContent, type RichContentParsed } from '@/lib/richContent';
import { useDictionary } from '@/store/useLanguageStore';

function DetailSkeleton() {
    return (
        <main className="min-h-screen bg-surface text-ink p-4 sm:p-8 flex flex-col items-center">
            <div className="max-w-6xl w-full space-y-8 animate-pulse">
                <div className="h-80 rounded-3xl bg-surface-alt border border-line" />
                <div className="space-y-4">
                    <div className="h-6 w-64 bg-surface-alt rounded" />
                    <div className="h-40 rounded-3xl bg-surface-alt border border-line" />
                </div>
            </div>
        </main>
    );
}

type TabKey = 'overview' | 'lineup' | 'rules' | 'faq';

export default function EventDetailPage() {
    const params = useParams();
    const router = useRouter();
    const { t } = useDictionary();
    const eventId = params?.id as string;

    const [event, setEvent] = useState<EventDetail | null>(null);
    const [notFoundFlag, setNotFoundFlag] = useState(false);
    const [activeTab, setActiveTab] = useState<TabKey>('overview');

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

    const rich: RichContentParsed = parseRichContent(event.description_rich);
    const eventDate = new Date(event.event_date);
    const dateLabel = Number.isNaN(eventDate.getTime())
        ? 'TBA'
        : eventDate.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase();
    const timeLabel = Number.isNaN(eventDate.getTime())
        ? ''
        : eventDate.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
    const minPrice = event.zones.length > 0 ? Math.min(...event.zones.map((z) => z.price)) : 0;
    const maxPrice = event.zones.length > 0 ? Math.max(...event.zones.map((z) => z.price)) : 0;
    const isEnded = event.status === 'ENDED';

    const TABS: { key: TabKey; label: string; icon: React.ReactNode }[] = [
        { key: 'overview', label: t.eventDetail.overviewTab, icon: <Info className="w-3.5 h-3.5" /> },
        { key: 'lineup', label: t.eventDetail.lineupTab, icon: <Mic2 className="w-3.5 h-3.5" /> },
        { key: 'rules', label: t.eventDetail.regulations, icon: <AlertTriangle className="w-3.5 h-3.5" /> },
        { key: 'faq', label: t.eventDetail.faqTab, icon: <HelpCircle className="w-3.5 h-3.5" /> },
    ];

    return (
        <main className="min-h-screen bg-surface text-ink p-4 sm:p-8 flex flex-col items-center">
            <div className="max-w-6xl w-full space-y-8">

                {/* Hero Banner Header */}
                <div
                    className="relative rounded-3xl overflow-hidden border border-line shadow-2xl"
                    style={{ background: event.banner_url ? `url(${event.banner_url}) center/cover` : 'linear-gradient(135deg,#4F39F6 0%,#2A6DF4 55%,#12102A 100%)' }}
                >
                    <div className="bg-gradient-to-t from-black/85 via-black/40 to-black/10 p-6 sm:p-10">
                        <div className="flex flex-wrap items-center gap-2 mb-3">
                            <span className="px-3 py-1 rounded-full text-[10px] font-bold bg-white/15 text-white border border-white/25 flex items-center gap-1 backdrop-blur-sm">
                                <Flame className="w-3 h-3" />
                                <span>CONCERT</span>
                            </span>
                            <span className="px-3 py-1 rounded-full text-[10px] font-mono font-bold bg-success/20 text-white border border-white/25 backdrop-blur-sm">
                                {event.status}
                            </span>
                        </div>
                        <h1 className="text-2xl sm:text-4xl font-black text-white leading-tight drop-shadow-sm max-w-3xl">
                            {event.title}
                        </h1>
                        <div className="flex flex-wrap gap-4 mt-4 text-xs text-white/90">
                            <span className="flex items-center gap-1.5">
                                <Calendar className="w-4 h-4" />
                                {dateLabel}{timeLabel && ` · ${timeLabel}`}
                            </span>
                            <span className="flex items-center gap-1.5">
                                <MapPin className="w-4 h-4" />
                                {event.venue.name}, {event.venue.location}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Content + Sticky Booking Card */}
                <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6 items-start">
                    <div className="space-y-6 min-w-0">
                        <div className="flex border-b border-line gap-6 text-xs font-bold overflow-x-auto">
                            {TABS.map((tab) => (
                                <button
                                    key={tab.key}
                                    onClick={() => setActiveTab(tab.key)}
                                    className={`flex items-center gap-1.5 pb-3 border-b-2 whitespace-nowrap transition ${
                                        activeTab === tab.key ? 'border-accent text-accent font-extrabold' : 'border-transparent text-muted hover:text-ink'
                                    }`}
                                >
                                    {tab.icon}
                                    {tab.label}
                                </button>
                            ))}
                        </div>

                        {activeTab === 'overview' && (
                            <div className="space-y-4">
                                {(event.description || rich.overview) && (
                                    <div className="bg-surface-alt border border-line rounded-3xl p-6 space-y-3">
                                        <h3 className="text-sm font-bold text-ink flex items-center gap-2">
                                            <Info className="w-4 h-4 text-accent" />
                                            About This Event
                                        </h3>
                                        {event.description && <p className="text-xs text-muted leading-relaxed">{event.description}</p>}
                                        {rich.overview && (
                                            <div
                                                className="prose prose-invert prose-purple prose-sm max-w-none prose-headings:font-bold prose-img:rounded-2xl prose-img:shadow-lg prose-a:text-primary"
                                                dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(rich.overview) }}
                                            />
                                        )}
                                    </div>
                                )}

                                {rich.schedule.length > 0 && (
                                    <div className="bg-surface-alt border border-line rounded-3xl p-6 space-y-3">
                                        <h3 className="text-sm font-bold text-ink flex items-center gap-2">
                                            <Clock className="w-4 h-4 text-accent" />
                                            Schedule
                                        </h3>
                                        <ul className="space-y-2 text-xs">
                                            {rich.schedule.map((s, i) => (
                                                <li key={i} className="flex items-center gap-3 rounded-xl border border-line bg-surface px-3 py-2">
                                                    <span className="font-mono font-bold text-primary shrink-0">{s.time || '—'}</span>
                                                    <span className="text-ink">{s.label}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}

                                <div className="bg-surface-alt border border-line rounded-3xl p-6 space-y-4">
                                    <h3 className="text-sm font-bold text-ink flex items-center gap-2">
                                        <Info className="w-4 h-4 text-accent" />
                                        {t.eventDetail.zonePricingBreakdown}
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
                            </div>
                        )}

                        {activeTab === 'lineup' && (
                            <div className="bg-surface-alt border border-line rounded-3xl p-6">
                                {rich.lineup.length > 0 ? (
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        {rich.lineup.map((l, i) => (
                                            <div key={i} className="flex items-center gap-3 rounded-xl border border-line bg-surface px-4 py-3">
                                                <span className="grid place-items-center h-9 w-9 rounded-full bg-primary/15 text-primary shrink-0">
                                                    <Mic2 className="w-4 h-4" />
                                                </span>
                                                <div>
                                                    <div className="text-xs font-bold text-ink">{l.name}</div>
                                                    {l.role && <div className="text-[10px] text-muted uppercase tracking-wide">{l.role}</div>}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="text-xs text-muted text-center py-6">Lineup has not been announced yet.</p>
                                )}
                            </div>
                        )}

                        {activeTab === 'rules' && (
                            <div className="bg-surface-alt border border-line rounded-3xl p-6 space-y-3 text-xs text-ink">
                                <div className="flex items-center gap-2 text-warning font-bold mb-2">
                                    <AlertTriangle className="w-4 h-4" />
                                    <span>Important Event Guidelines</span>
                                </div>
                                <ul className="list-disc pl-5 space-y-1.5 leading-relaxed text-muted">
                                    <li>Ticket buyer name must match the National ID / Passport presented at the gate.</li>
                                    <li>Maximum 4 tickets allowed per user transaction.</li>
                                    <li>Dynamic QR e-tickets refresh every 30 seconds to prevent screenshot reselling.</li>
                                    {rich.rules
                                        .split('\n')
                                        .map((line) => line.trim())
                                        .filter(Boolean)
                                        .map((line, i) => <li key={i}>{line}</li>)}
                                </ul>
                            </div>
                        )}

                        {activeTab === 'faq' && (
                            <div className="bg-surface-alt border border-line rounded-3xl p-6">
                                {rich.faq.length > 0 ? (
                                    <div className="space-y-3">
                                        {rich.faq.map((f, i) => (
                                            <div key={i} className="rounded-xl border border-line bg-surface p-4">
                                                <div className="text-xs font-bold text-ink mb-1.5">{f.question}</div>
                                                <p className="text-xs text-muted leading-relaxed">{f.answer}</p>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="text-xs text-muted text-center py-6">No FAQ has been published for this event yet.</p>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Sticky Booking Card */}
                    <aside className="lg:sticky lg:top-8 space-y-4">
                        <div className="w-full bg-black/20 backdrop-blur-sm rounded-2xl flex flex-col items-center justify-center p-6 text-center shadow-2xl border border-white/10 aspect-[3/4] relative"
                             style={{ background: event.banner_url ? `url(${event.banner_url}) center/cover` : undefined }}>
                            {!event.banner_url && (
                                <>
                                    <Sparkles className="w-10 h-10 text-white mb-2 animate-pulse" />
                                    <span className="text-[10px] font-black text-white tracking-widest uppercase">OFFICIAL EVENT POSTER</span>
                                </>
                            )}
                        </div>
                        <div className="rounded-2xl border border-line bg-surface-alt p-5 space-y-4 shadow-2xl">
                            <div className="space-y-2 text-xs">
                                <div className="flex items-center gap-2 text-muted">
                                    <Calendar className="w-4 h-4 shrink-0" />
                                    <span>{dateLabel}{timeLabel && ` · ${timeLabel}`}</span>
                                </div>
                                <div className="flex items-center gap-2 text-muted">
                                    <MapPin className="w-4 h-4 shrink-0" />
                                    <span>{event.venue.name}</span>
                                </div>
                            </div>
                            <div className="text-[11px] text-muted font-mono border-t border-line pt-3">
                                {t.eventDetail.priceTiersLabel}: <strong className="text-ink">{formatTHB(minPrice)} - {formatTHB(maxPrice)} THB</strong>
                            </div>
                            <button
                                onClick={() => router.push(`/queue/${eventId}`)}
                                disabled={isEnded}
                                className="w-full px-6 py-3.5 bg-gradient-to-r from-accent to-primary hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed text-white font-extrabold rounded-2xl text-xs shadow-xl shadow-accent/20 flex items-center justify-center gap-2 transition tracking-wider uppercase"
                            >
                                <Clock className="w-4 h-4 text-gold animate-spin" />
                                <span>{t.eventDetail.joinQueue}</span>
                                <ArrowRight className="w-4 h-4" />
                            </button>
                        </div>
                    </aside>
                </div>

            </div>
        </main>
    );
}
