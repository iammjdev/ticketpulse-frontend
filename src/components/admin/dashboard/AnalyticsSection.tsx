'use client';

import React, { useMemo, useState } from 'react';
import { BarChart3, PieChart } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatBaht, formatCompactBaht } from '@/lib/admin/dashboardData';
import type { SalesPoint, ZoneBreakdown } from '@/types/dashboard';

/** Validated against the dark surface (#121215) with scripts/validate_palette.js — see
 * dataviz skill. Darkened gold/emerald steps so all four clear the dark-mode lightness band;
 * the CVD floor sits in the 6-8 "legal with secondary encoding" band, so every zone also
 * carries a direct label (name + %), never color alone. */
const ZONE_COLORS = ['#7c3aed', '#ff2d78', '#b8790f', '#059669'];

function SalesTrendChart({ sales }: { sales: SalesPoint[] }) {
    const [hoverIndex, setHoverIndex] = useState<number | null>(null);

    const { linePath, areaPath, points, maxRevenue } = useMemo(() => {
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
        return { linePath: line, areaPath: area, points: pts, maxRevenue: max };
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

function ZoneBreakdownPanel({ zones }: { zones: ZoneBreakdown[] }) {
    const totalRevenue = zones.reduce((sum, z) => sum + z.revenue, 0);

    return (
        <div className="space-y-4">
            <div className="flex items-center gap-2 text-xs font-bold text-ink">
                <PieChart className="h-4 w-4 text-accent" />
                <span>Zone Occupancy &amp; Revenue Share</span>
            </div>

            <div className="space-y-3">
                {zones.map((zone, i) => {
                    const pctSold = Math.round((zone.sold / zone.capacity) * 100);
                    return (
                        <div key={zone.id} className="space-y-1">
                            <div className="flex items-center justify-between text-[11px]">
                                <span className="inline-flex items-center gap-1.5 font-semibold text-ink">
                                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: ZONE_COLORS[i % ZONE_COLORS.length] }} />
                                    {zone.name}
                                </span>
                                <span className="font-mono text-muted">
                                    {zone.sold.toLocaleString('en-US')} / {zone.capacity.toLocaleString('en-US')} · {pctSold}%
                                </span>
                            </div>
                            <div className="h-2 w-full overflow-hidden rounded-full bg-surface">
                                <div
                                    className="h-full rounded-full transition-all"
                                    style={{ width: `${pctSold}%`, backgroundColor: ZONE_COLORS[i % ZONE_COLORS.length] }}
                                />
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="space-y-2 border-t border-line pt-3">
                <span className="text-[10px] font-bold uppercase tracking-wide text-muted">Revenue share</span>
                <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-surface" role="img" aria-label="Revenue share by zone">
                    {zones.map((zone, i) => (
                        <div
                            key={zone.id}
                            className={cn('h-full', i > 0 && 'ml-0.5')}
                            style={{ width: `${(zone.revenue / totalRevenue) * 100}%`, backgroundColor: ZONE_COLORS[i % ZONE_COLORS.length] }}
                            title={`${zone.name}: ${formatBaht(zone.revenue)}`}
                        />
                    ))}
                </div>
                <div className="flex flex-wrap gap-x-4 gap-y-1 text-[10px] font-mono text-muted">
                    {zones.map((zone, i) => (
                        <span key={zone.id} className="inline-flex items-center gap-1">
                            <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: ZONE_COLORS[i % ZONE_COLORS.length] }} />
                            {zone.name} {Math.round((zone.revenue / totalRevenue) * 100)}%
                        </span>
                    ))}
                </div>
            </div>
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

export default function AnalyticsSection({ sales, zones }: { sales: SalesPoint[] | null; zones: ZoneBreakdown[] | null }) {
    if (!sales || !zones) return <AnalyticsSkeleton />;

    return (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
            <div className="rounded-3xl border border-line bg-surface-alt p-6 shadow-2xl lg:col-span-3">
                <SalesTrendChart sales={sales} />
            </div>
            <div className="rounded-3xl border border-line bg-surface-alt p-6 shadow-2xl lg:col-span-2">
                <ZoneBreakdownPanel zones={zones} />
            </div>
        </div>
    );
}
