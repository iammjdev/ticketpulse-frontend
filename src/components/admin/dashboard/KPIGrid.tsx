'use client';

import React from 'react';
import { Wallet, Ticket, Zap, DoorOpen, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useDictionary } from '@/store/useLanguageStore';
import type { Dictionary } from '@/lib/i18n/dictionary';
import type { KPICardData } from '@/types/dashboard';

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

function KPICard({ kpi }: { kpi: KPICardData }) {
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

            {kpi.progress && (
                <div className="space-y-1">
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface">
                        <div
                            className="h-full rounded-full bg-gradient-to-r from-primary to-accent"
                            style={{ width: `${Math.min(100, Math.round((kpi.progress.current / kpi.progress.total) * 100))}%` }}
                        />
                    </div>
                    <span className="text-[10px] font-mono text-muted">
                        {Math.round((kpi.progress.current / kpi.progress.total) * 100)}% of capacity sold
                    </span>
                </div>
            )}

            {kpi.caption && <p className="text-[11px] text-muted font-mono">{kpi.caption}</p>}
        </div>
    );
}

export default function KPIGrid({ kpis }: { kpis: KPICardData[] | null }) {
    return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {kpis ? kpis.map((kpi) => <KPICard key={kpi.id} kpi={kpi} />) : Array.from({ length: 4 }).map((_, i) => <KPISkeletonCard key={i} />)}
        </div>
    );
}
