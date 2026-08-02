'use client';

import React from 'react';
import { Wallet, Ticket, Zap, DoorOpen, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useDictionary } from '@/store/useLanguageStore';
import type { Dictionary } from '@/lib/i18n/dictionary';
import { ZONE_COLORS } from '@/lib/admin/zoneColors';
import type { KPICardData, SalesPoint, ZoneBreakdown } from '@/types/dashboard';

const ICON: Record<KPICardData['id'], React.ElementType> = {
    revenue: Wallet,
    tickets: Ticket,
    holds: Zap,
    scanVelocity: DoorOpen,
};

const ICON_TONE: Record<KPICardData['id'], string> = {
    revenue: 'text-success bg-success/10 border-success/30',
    tickets: 'text-primary bg-primary/10 border-primary/30',
    holds: 'text-gold bg-gold/10 border-gold/30',
    scanVelocity: 'text-accent bg-accent/10 border-accent/30',
};

function KPISkeletonCard() {
    return (
        <div className="tp-shimmer rounded-2xl border border-line bg-surface-alt p-5 space-y-3">
            <div className="h-3 w-24 rounded bg-surface" />
            <div className="h-7 w-32 rounded bg-surface" />
            <div className="h-3 w-40 rounded bg-surface" />
        </div>
    );
}

const KPI_LABEL_KEY: Record<KPICardData['id'], keyof Dictionary['admin']['kpi']> = {
    revenue: 'grossRevenue',
    tickets: 'ticketsIssued',
    holds: 'activeHolds',
    scanVelocity: 'scanVelocity',
};

/** Compact bar-chart sparkline built from real trailing sales points — no interpolation, no
 * synthetic data, just the last N buckets already fetched for the main trend chart. */
function RevenueSparkline({ sales }: { sales: SalesPoint[] }) {
    const points = sales.slice(-12);
    const max = Math.max(...points.map((p) => p.revenue), 1);
    return (
        <div className="flex h-6 items-end gap-0.5" role="img" aria-label="Recent revenue trend">
            {points.map((p, i) => (
                <div
                    key={i}
                    className="flex-1 rounded-[1px] bg-success/60 transition-all group-hover:bg-success"
                    style={{ height: `${Math.max(8, (p.revenue / max) * 100)}%` }}
                    title={`${p.label}: ${p.revenue.toLocaleString('en-US')}`}
                />
            ))}
        </div>
    );
}

/** Compact stacked-bar zone preview using the same colors as the full Zone Occupancy widget,
 * so a zone's color reads consistently everywhere on the page. */
function ZoneDistributionPreview({ zones }: { zones: ZoneBreakdown[] }) {
    const total = zones.reduce((sum, z) => sum + z.sold, 0);
    if (total === 0) {
        return <div className="h-1.5 w-full rounded-full bg-surface" />;
    }
    return (
        <div className="flex h-1.5 w-full overflow-hidden rounded-full bg-surface" role="img" aria-label="Tickets sold by zone">
            {zones.map((z, i) =>
                z.sold > 0 ? (
                    <div
                        key={z.id}
                        className={cn('h-full', i > 0 && 'ml-px')}
                        style={{ width: `${(z.sold / total) * 100}%`, backgroundColor: ZONE_COLORS[i % ZONE_COLORS.length] }}
                        title={`${z.name}: ${z.sold.toLocaleString('en-US')} sold`}
                    />
                ) : null
            )}
        </div>
    );
}

function KPICard({ kpi, sales, zones }: { kpi: KPICardData; sales: SalesPoint[]; zones: ZoneBreakdown[] }) {
    const { t } = useDictionary();
    const Icon = ICON[kpi.id];
    const delta = kpi.delta;
    const isPositive = delta ? (delta.direction === 'up') === delta.positiveIsUp : true;
    const DeltaIcon = delta?.direction === 'down' ? ArrowDownRight : ArrowUpRight;

    return (
        <div className="group rounded-2xl border border-line bg-surface-alt p-5 space-y-2.5 shadow-xl transition hover:border-line hover:bg-surface-alt/80 hover:-translate-y-0.5">
            <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wide text-muted">{t.admin.kpi[KPI_LABEL_KEY[kpi.id]]}</span>
                <span className={cn('grid h-7 w-7 place-items-center rounded-lg border', ICON_TONE[kpi.id])}>
                    <Icon className="h-3.5 w-3.5" />
                </span>
            </div>

            <div className="font-mono text-2xl font-black text-ink">{kpi.value}</div>

            {delta && (
                <span className={cn('inline-flex items-center gap-1 text-[11px] font-mono font-bold', isPositive ? 'text-success' : 'text-danger')}>
                    <DeltaIcon className="h-3 w-3" />
                    {delta.percent}% vs {delta.comparedTo}
                </span>
            )}

            {kpi.id === 'revenue' && sales.length > 1 && <RevenueSparkline sales={sales} />}

            {kpi.progress && (
                <div className="space-y-1.5">
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface">
                        <div
                            className="h-full rounded-full bg-gradient-to-r from-primary to-accent"
                            style={{ width: `${Math.min(100, Math.round((kpi.progress.current / kpi.progress.total) * 100))}%` }}
                        />
                    </div>
                    <span className="text-[10px] font-mono text-muted">
                        {Math.round((kpi.progress.current / kpi.progress.total) * 100)}% of capacity sold
                    </span>
                    {kpi.id === 'tickets' && zones.length > 0 && <ZoneDistributionPreview zones={zones} />}
                </div>
            )}

            {kpi.caption && <p className="text-[11px] text-muted font-mono">{kpi.caption}</p>}
        </div>
    );
}

interface KPIGridProps {
    kpis: KPICardData[] | null;
    sales?: SalesPoint[];
    zones?: ZoneBreakdown[];
}

export default function KPIGrid({ kpis, sales = [], zones = [] }: KPIGridProps) {
    return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {kpis
                ? kpis.map((kpi) => <KPICard key={kpi.id} kpi={kpi} sales={sales} zones={zones} />)
                : Array.from({ length: 4 }).map((_, i) => <KPISkeletonCard key={i} />)}
        </div>
    );
}
