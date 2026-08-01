'use client';

import React, { useCallback, useEffect, useState, useTransition } from 'react';
import DashboardHeader from '@/components/admin/dashboard/DashboardHeader';
import KPIGrid from '@/components/admin/dashboard/KPIGrid';
import AnalyticsSection from '@/components/admin/dashboard/AnalyticsSection';
import SystemHealthWidget from '@/components/admin/dashboard/SystemHealthWidget';
import RecentOrdersTable from '@/components/admin/dashboard/RecentOrdersTable';
import { getDashboardData, formatCompactBaht } from '@/lib/admin/dashboardData';
import { fetchAdminStats } from '@/lib/api';
import type { DashboardData, DashboardRange } from '@/types/dashboard';

export default function AdminDashboardPage() {
    const [range, setRange] = useState<DashboardRange>('30d');
    const [data, setData] = useState<DashboardData | null>(null);
    const [isPending, startTransition] = useTransition();

    // `startTransition` — not a state setter React tracks — owns the async fetch; `setData`
    // only ever runs after the await settles, so no setState happens synchronously in the effect.
    const load = useCallback((nextRange: DashboardRange) => {
        startTransition(async () => {
            const result = await getDashboardData(nextRange);
            try {
                // Ground the headline revenue/tickets/holds numbers in real PostgreSQL +
                // Redis data when the admin stats endpoint is reachable; keep the mock
                // deltas/progress bars (no real equivalent exists yet) and silently fall
                // back to the fully-mocked KPI set on any network error.
                const stats = await fetchAdminStats();
                result.kpis = result.kpis.map((kpi) => {
                    if (kpi.id === 'revenue') return { ...kpi, value: formatCompactBaht(stats.gross_revenue) };
                    if (kpi.id === 'tickets') {
                        const total = kpi.progress?.total ?? stats.tickets_sold;
                        return {
                            ...kpi,
                            value: `${stats.tickets_sold.toLocaleString('en-US')} / ${total.toLocaleString('en-US')}`,
                            progress: kpi.progress ? { ...kpi.progress, current: stats.tickets_sold } : kpi.progress,
                        };
                    }
                    if (kpi.id === 'holds') return { ...kpi, value: stats.active_queue_length.toLocaleString('en-US') };
                    return kpi;
                });
            } catch {
                // Real stats unavailable — keep the mock-generated KPI set as-is.
            }
            setData(result);
        });
    }, []);

    useEffect(() => {
        load(range);
    }, [range, load]);

    const lastUpdatedLabel = data
        ? new Date(data.generatedAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
        : 'just now';

    const displayData = data?.range === range ? data : null;

    return (
        <div className="space-y-6 max-w-[1600px] mx-auto">
            <DashboardHeader
                range={range}
                onRangeChange={setRange}
                onRefresh={() => load(range)}
                isRefreshing={isPending}
                lastUpdatedLabel={lastUpdatedLabel}
            />

            <KPIGrid kpis={displayData?.kpis ?? null} />

            <AnalyticsSection sales={displayData?.sales ?? null} zones={displayData?.zones ?? null} />

            <SystemHealthWidget health={displayData?.health ?? null} />

            <RecentOrdersTable orders={displayData?.orders ?? null} />
        </div>
    );
}
