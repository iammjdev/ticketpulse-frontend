'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { BarChart3, PieChart, ChevronRight, Search } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatBaht, formatCompactBaht } from '@/lib/format';
import { ZONE_COLORS } from '@/lib/admin/zoneColors';
import { fetchAdminEvents, fetchAdminZoneBreakdown, ApiError, type AdminEventSummary, type AdminZoneBreakdownRecord } from '@/lib/api';
import Modal from '@/components/ui/Modal';
import type { SalesPoint, ZoneBreakdown } from '@/types/dashboard';

function SalesTrendChart({ sales }: { sales: SalesPoint[] }) {
    const [hoverIndex, setHoverIndex] = useState<number | null>(null);

    const { linePath, areaPath, points, maxRevenue, peakIndex } = useMemo(() => {
        const padTop = 10;
        const padBottom = 12;
        const max = Math.max(...sales.map((p) => p.revenue), 1);
        const min = 0;
        const pts = sales.map((p, i) => {
            const x = sales.length > 1 ? (i / (sales.length - 1)) * 100 : 50;
            const y = padTop + (1 - (p.revenue - min) / (max - min)) * (100 - padTop - padBottom);
            return { x, y, point: p };
        });
        const line = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
        const area = `${line} L ${pts[pts.length - 1]?.x ?? 0} ${100 - padBottom} L ${pts[0]?.x ?? 0} ${100 - padBottom} Z`;
        let peak = 0;
        sales.forEach((p, i) => {
            if (p.revenue > sales[peak].revenue) peak = i;
        });
        return { linePath: line, areaPath: area, points: pts, maxRevenue: max, peakIndex: sales.length > 1 ? peak : -1 };
    }, [sales]);

    const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const pct = (e.clientX - rect.left) / rect.width;
        const idx = Math.round(pct * (sales.length - 1));
        setHoverIndex(Math.min(sales.length - 1, Math.max(0, idx)));
    };

    const hovered = hoverIndex !== null ? points[hoverIndex] : null;
    const totalRevenue = sales.reduce((sum, p) => sum + p.revenue, 0);

    return (
        <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 font-bold text-ink">
                    <BarChart3 className="h-4 w-4 text-primary" />
                    <span>Sales &amp; Ticket Velocity</span>
                </div>
                <span className="font-mono text-muted">Period total: {formatBaht(totalRevenue)}</span>
            </div>

            <div
                className="relative h-52 w-full cursor-crosshair rounded-2xl border border-line bg-surface p-3"
                onMouseMove={handleMove}
                onMouseLeave={() => setHoverIndex(null)}
            >
                <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="h-full w-full" aria-hidden="true">
                    {[0, 1, 2, 3].map((i) => (
                        <line key={i} x1={0} x2={100} y1={10 + i * 26} y2={10 + i * 26} stroke="var(--tp-border)" strokeWidth={0.4} vectorEffect="non-scaling-stroke" />
                    ))}
                    <path d={areaPath} fill="var(--tp-accent-purple)" fillOpacity={0.1} stroke="none" />
                    <path d={linePath} fill="none" stroke="var(--tp-accent-purple)" strokeWidth={2} vectorEffect="non-scaling-stroke" strokeLinecap="round" strokeLinejoin="round" />
                    {hovered && (
                        <line x1={hovered.x} x2={hovered.x} y1={0} y2={100} stroke="var(--tp-text-secondary)" strokeWidth={0.5} strokeDasharray="2,2" vectorEffect="non-scaling-stroke" />
                    )}
                </svg>

                {peakIndex >= 0 && hoverIndex !== peakIndex && (
                    <div
                        className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
                        style={{ left: `${points[peakIndex].x}%`, top: `${points[peakIndex].y}%` }}
                        title={`Peak: ${formatBaht(sales[peakIndex].revenue)}`}
                    >
                        <span className="absolute inset-0 -m-1 animate-ping rounded-full bg-gold opacity-60" />
                        <span className="relative block h-1.5 w-1.5 rounded-full bg-gold ring-2 ring-surface" />
                    </div>
                )}

                {hovered && (
                    <>
                        {/* HTML dot, not an SVG circle — the viewBox stretches non-uniformly (preserveAspectRatio="none"),
                            which would render a circle as an ellipse. */}
                        <div
                            className="pointer-events-none absolute h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary ring-2 ring-surface"
                            style={{ left: `${hovered.x}%`, top: `${hovered.y}%` }}
                        />
                        <div
                            className="pointer-events-none absolute -translate-x-1/2 -translate-y-full rounded-lg border border-line bg-surface-alt px-2.5 py-1.5 text-[10px] shadow-2xl"
                            style={{ left: `${hovered.x}%`, top: `${Math.max(hovered.y - 4, 4)}%` }}
                        >
                            <div className="font-bold text-ink">{hovered.point.label}</div>
                            <div className="font-mono text-primary">{formatBaht(hovered.point.revenue)}</div>
                            <div className="font-mono text-muted">{hovered.point.ticketsSold} tickets</div>
                        </div>
                    </>
                )}

                <div className="pointer-events-none absolute left-3 top-2 font-mono text-[9px] text-muted">{formatCompactBaht(maxRevenue)}</div>
            </div>

            <details className="text-[11px] text-muted">
                <summary className="cursor-pointer select-none font-semibold hover:text-ink">View as table</summary>
                <div className="mt-2 overflow-x-auto rounded-xl border border-line">
                    <table className="w-full text-left font-mono text-[11px]">
                        <thead className="bg-surface-alt text-muted">
                            <tr>
                                <th className="px-3 py-1.5 font-semibold">Period</th>
                                <th className="px-3 py-1.5 font-semibold">Revenue</th>
                                <th className="px-3 py-1.5 font-semibold">Tickets</th>
                            </tr>
                        </thead>
                        <tbody>
                            {sales.map((p) => (
                                <tr key={p.label} className="border-t border-line">
                                    <td className="px-3 py-1.5 text-ink">{p.label}</td>
                                    <td className="px-3 py-1.5">{formatBaht(p.revenue)}</td>
                                    <td className="px-3 py-1.5">{p.ticketsSold}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </details>
        </div>
    );
}

type ZoneView = 'occupancy' | 'revenue';

function tierOf(zoneName: string): string {
    const n = zoneName.toUpperCase();
    if (n.includes('VIP')) return 'VIP Tiers';
    if (n.includes('CAT')) return 'Category (CAT) Tiers';
    return 'General / Standing Tiers';
}

function ZoneBar({ zone, view, color }: { zone: AdminZoneBreakdownRecord; view: ZoneView; color: string }) {
    const pctSold = zone.capacity > 0 ? Math.round((zone.sold / zone.capacity) * 100) : 0;
    return (
        <div className="space-y-1">
            <div className="flex items-center justify-between text-[11px]">
                <span className="inline-flex items-center gap-1.5 font-semibold text-ink truncate">
                    <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: color }} />
                    {zone.name}
                </span>
                <span className="font-mono text-muted shrink-0">
                    {view === 'occupancy' ? `${zone.sold.toLocaleString('en-US')}/${zone.capacity.toLocaleString('en-US')} · ${pctSold}%` : formatBaht(zone.revenue)}
                </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-surface">
                <div
                    className="h-full rounded-full transition-all"
                    style={{ width: view === 'occupancy' ? `${pctSold}%` : '100%', backgroundColor: color, opacity: view === 'occupancy' ? 1 : 0.85 }}
                />
            </div>
        </div>
    );
}

/** Compact, event-filtered zone analytics: an event selector, an occupancy/revenue view
 * toggle, the top 5 revenue zones inline, and a "View All Zones" drawer with the full
 * tier-grouped (VIP / CAT / General) accordion breakdown — real per-event data from
 * GET /admin/dashboard/zone-breakdown?event_id=. */
function ZoneAnalyticsPanel() {
    const [events, setEvents] = useState<AdminEventSummary[]>([]);
    const [eventId, setEventId] = useState<string>('');
    const [zones, setZones] = useState<AdminZoneBreakdownRecord[] | null>(null);
    const [view, setView] = useState<ZoneView>('occupancy');
    const [error, setError] = useState<string | null>(null);
    const [allZonesOpen, setAllZonesOpen] = useState(false);

    useEffect(() => {
        (async () => {
            try {
                const res = await fetchAdminEvents();
                setEvents(res.events);
                const preferred = res.events.find((e) => e.status === 'LIVE') ?? res.events[0];
                if (preferred) setEventId(preferred.id);
            } catch {
                setError('Failed to load events.');
            }
        })();
    }, []);

    useEffect(() => {
        if (!eventId) return;
        let cancelled = false;
        (async () => {
            try {
                const res = await fetchAdminZoneBreakdown(eventId);
                if (!cancelled) {
                    setZones(res.zones);
                    setError(null);
                }
            } catch (err) {
                if (!cancelled) setError(err instanceof ApiError ? err.message : 'Failed to load zone breakdown.');
            }
        })();
        return () => {
            cancelled = true;
        };
    }, [eventId]);

    const colorByName = useMemo(() => {
        const map: Record<string, string> = {};
        (zones ?? []).forEach((z, i) => {
            map[z.name] = ZONE_COLORS[i % ZONE_COLORS.length];
        });
        return map;
    }, [zones]);

    const topFive = useMemo(() => [...(zones ?? [])].sort((a, b) => b.revenue - a.revenue).slice(0, 5), [zones]);

    const grouped = useMemo(() => {
        const groups: Record<string, AdminZoneBreakdownRecord[]> = {};
        (zones ?? []).forEach((z) => {
            (groups[tierOf(z.name)] ??= []).push(z);
        });
        return groups;
    }, [zones]);

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-bold text-ink">
                    <PieChart className="h-4 w-4 text-accent" />
                    <span>Zone Occupancy &amp; Revenue Share</span>
                </div>
                <select
                    value={eventId}
                    onChange={(e) => {
                        setZones(null);
                        setEventId(e.target.value);
                    }}
                    className="max-w-[180px] rounded-lg border border-line bg-surface px-2 py-1 text-[11px] text-ink focus:outline-none focus:ring-2 focus:ring-primary/30"
                >
                    {events.map((e) => (
                        <option key={e.id} value={e.id}>
                            {e.title}
                        </option>
                    ))}
                </select>
            </div>

            <div role="tablist" aria-label="Zone view" className="inline-flex items-center gap-1 rounded-xl border border-line bg-surface p-1 text-[11px]">
                {(['occupancy', 'revenue'] as ZoneView[]).map((v) => (
                    <button
                        key={v}
                        type="button"
                        role="tab"
                        aria-selected={view === v}
                        onClick={() => setView(v)}
                        className={cn('rounded-lg px-2.5 py-1 font-semibold transition', view === v ? 'bg-primary text-white' : 'text-muted hover:text-ink')}
                    >
                        {v === 'occupancy' ? '📊 Occupancy Progress' : '💰 Revenue Distribution'}
                    </button>
                ))}
            </div>

            {error && <p className="text-[11px] text-danger">{error}</p>}

            {!zones ? (
                <div className="space-y-2">
                    {Array.from({ length: 4 }).map((_, i) => (
                        <div key={i} className="tp-shimmer h-6 rounded-lg bg-surface" />
                    ))}
                </div>
            ) : zones.length === 0 ? (
                <p className="text-[11px] text-muted">No zones configured for this event yet.</p>
            ) : (
                <>
                    <div className="space-y-3">
                        {topFive.map((zone) => (
                            <ZoneBar key={zone.id ?? zone.name} zone={zone} view={view} color={colorByName[zone.name]} />
                        ))}
                    </div>

                    {zones.length > 5 && (
                        <button
                            type="button"
                            onClick={() => setAllZonesOpen(true)}
                            className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-line bg-surface py-2 text-[11px] font-semibold text-ink transition hover:bg-surface-alt"
                        >
                            <Search className="h-3.5 w-3.5" />
                            View All Zones ({zones.length})
                            <ChevronRight className="h-3.5 w-3.5" />
                        </button>
                    )}
                </>
            )}

            <Modal
                open={allZonesOpen}
                onClose={() => setAllZonesOpen(false)}
                variant="drawer"
                labelledBy="all-zones-title"
                title={`All Zones (${zones?.length ?? 0})`}
            >
                <div className="flex-1 overflow-y-auto p-6 space-y-5">
                    {Object.entries(grouped).map(([tier, tierZones]) => (
                        <details key={tier} open className="rounded-xl border border-line bg-surface p-3">
                            <summary className="cursor-pointer select-none text-xs font-bold text-ink">
                                {tier} <span className="font-mono font-normal text-muted">({tierZones.length})</span>
                            </summary>
                            <div className="mt-3 space-y-3">
                                {tierZones.map((zone) => (
                                    <ZoneBar key={zone.id ?? zone.name} zone={zone} view={view} color={colorByName[zone.name]} />
                                ))}
                            </div>
                        </details>
                    ))}
                </div>
            </Modal>
        </div>
    );
}

function AnalyticsSkeleton() {
    return (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
            <div className="tp-shimmer rounded-3xl border border-line bg-surface-alt p-6 lg:col-span-3 h-72" />
            <div className="tp-shimmer rounded-3xl border border-line bg-surface-alt p-6 lg:col-span-2 h-72" />
        </div>
    );
}

export default function AnalyticsSection({ sales }: { sales: SalesPoint[] | null; zones?: ZoneBreakdown[] | null }) {
    if (!sales) return <AnalyticsSkeleton />;

    return (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
            <div className="rounded-3xl border border-line bg-surface-alt p-6 shadow-2xl lg:col-span-3">
                <SalesTrendChart sales={sales} />
            </div>
            <div className="rounded-3xl border border-line bg-surface-alt p-6 shadow-2xl lg:col-span-2">
                <ZoneAnalyticsPanel />
            </div>
        </div>
    );
}
