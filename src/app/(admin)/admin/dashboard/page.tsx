'use client';

import React, { useCallback, useEffect, useState, useTransition } from 'react';
import DashboardHeader from '@/components/admin/dashboard/DashboardHeader';
import KPIGrid from '@/components/admin/dashboard/KPIGrid';
import AnalyticsSection from '@/components/admin/dashboard/AnalyticsSection';
import SystemHealthWidget from '@/components/admin/dashboard/SystemHealthWidget';
import RecentOrdersTable from '@/components/admin/dashboard/RecentOrdersTable';
import { getDashboardData } from '@/lib/admin/dashboardData';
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
