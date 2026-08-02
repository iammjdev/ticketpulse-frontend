'use client';

import React, { useCallback, useEffect, useState, useTransition } from 'react';
import DashboardHeader from '@/components/admin/dashboard/DashboardHeader';
import KPIGrid from '@/components/admin/dashboard/KPIGrid';
import AnalyticsSection from '@/components/admin/dashboard/AnalyticsSection';
import SystemHealthWidget from '@/components/admin/dashboard/SystemHealthWidget';
import RecentOrdersTable from '@/components/admin/dashboard/RecentOrdersTable';
import { formatBytes, formatCompactBaht } from '@/lib/format';
import {
    fetchAdminStats,
    fetchAdminSalesSeries,
    fetchAdminZoneBreakdown,
    fetchAdminSystemHealth,
} from '@/lib/api';
import type {
    DashboardData,
    DashboardRange,
    KPICardData,
    SalesPoint,
    SystemHealthMetric,
    ZoneBreakdown,
} from '@/types/dashboard';

function bucketLabel(iso: string, range: DashboardRange): string {
    const d = new Date(iso);
    if (range === 'today') return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    if (range === 'ytd') return d.toLocaleDateString('en-US', { month: 'short' });
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function slugify(name: string): string {
    return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

export default function AdminDashboardPage() {
    const [range, setRange] = useState<DashboardRange>('30d');
    const [data, setData] = useState<DashboardData | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [isPending, startTransition] = useTransition();

    // `startTransition` — not a state setter React tracks — owns the async fetch; `setData`
    // only ever runs after the await settles, so no setState happens synchronously in the effect.
    const load = useCallback((nextRange: DashboardRange) => {
        startTransition(async () => {
            try {
                const [stats, series, zoneResp, health] = await Promise.all([
                    fetchAdminStats(),
                    fetchAdminSalesSeries(nextRange),
                    fetchAdminZoneBreakdown(),
                    fetchAdminSystemHealth(),
                ]);

                const zones: ZoneBreakdown[] = zoneResp.zones.map((z) => ({
                    id: slugify(z.name),
                    name: z.name,
                    sold: z.sold,
                    capacity: z.capacity,
                    revenue: z.revenue,
                }));
                const totalCapacity = zones.reduce((sum, z) => sum + z.capacity, 0);

                const sales: SalesPoint[] = series.points.map((p) => ({
                    label: bucketLabel(p.bucket, nextRange),
                    revenue: p.revenue,
                    ticketsSold: p.tickets_sold,
                }));

                const priorRevenue = series.prior_total.revenue;
                const revenueDeltaPct = priorRevenue > 0
                    ? ((series.current_total.revenue - priorRevenue) / priorRevenue) * 100
                    : series.current_total.revenue > 0 ? 100 : 0;

                const kpis: KPICardData[] = [
                    {
                        id: 'revenue',
                        label: 'Gross Revenue',
                        value: formatCompactBaht(stats.gross_revenue),
                        delta: {
                            percent: Math.round(revenueDeltaPct * 10) / 10,
                            direction: revenueDeltaPct > 0 ? 'up' : revenueDeltaPct < 0 ? 'down' : 'flat',
                            positiveIsUp: true,
                            comparedTo: 'prior period',
                        },
                    },
                    {
                        id: 'tickets',
                        label: 'Tickets Issued',
                        value: `${stats.tickets_sold.toLocaleString('en-US')} / ${totalCapacity.toLocaleString('en-US')}`,
                        progress: { current: stats.tickets_sold, total: totalCapacity },
                    },
                    {
                        id: 'holds',
                        label: 'Redis Active Holds',
                        value: stats.active_holds.toLocaleString('en-US'),
                        caption: 'Pending reservations in 10-min countdown',
                    },
                    {
                        id: 'scanVelocity',
                        label: 'Gate Scan Velocity',
                        value: `${stats.gate_scan_velocity}/min`,
                        caption: `${Math.round(stats.checked_in_share * 100)}% of issued tickets checked in`,
                    },
                ];

                const healthMetrics: SystemHealthMetric[] = [
                    {
                        id: 'redisQueue',
                        label: 'Redis Queue Depth',
                        status: health.redis.status === 'degraded' ? 'critical' : health.redis.active_holds > 350 ? 'warning' : 'good',
                        headline: `${health.redis.active_holds.toLocaleString('en-US')} active holds`,
                        detail: 'order:expire:* TTL keys currently tracked',
                    },
                    {
                        id: 'redisMemory',
                        label: 'Redis Memory Usage',
                        status: health.redis.status === 'degraded' ? 'critical' : 'good',
                        headline: formatBytes(health.redis.memory_used_bytes),
                        detail: 'INFO memory · used_memory',
                    },
                    {
                        id: 'kafkaLag',
                        label: 'Kafka Consumer Lag',
                        status: health.kafka.status === 'degraded' ? 'critical' : health.kafka.consumer_lag > 4 ? 'warning' : 'good',
                        headline: health.kafka.consumer_lag === 0 ? 'Fully synced' : `${health.kafka.consumer_lag} msgs behind`,
                        detail: `${health.kafka.topic} consumer group`,
                    },
                    {
                        id: 'postgresPool',
                        label: 'PostgreSQL Pool Health',
                        status: health.postgres.status === 'degraded' ? 'critical' : health.postgres.ping_ms > 4 ? 'warning' : 'good',
                        headline: `${health.postgres.acquired_conns} / ${health.postgres.max_conns} connections`,
                        detail: `ping latency ${health.postgres.ping_ms.toFixed(1)}ms`,
                    },
                ];

                setData({ range: nextRange, kpis, sales, zones, health: healthMetrics, generatedAt: new Date().toISOString() });
                setError(null);
            } catch {
                setError('Failed to load dashboard data. Check that the backend API is running.');
            }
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

            {error && (
                <div role="alert" className="p-4 rounded-2xl bg-danger/10 border border-danger/30 text-danger text-sm font-semibold">
                    {error}
                </div>
            )}

            <KPIGrid kpis={displayData?.kpis ?? null} sales={displayData?.sales} zones={displayData?.zones} />

            <AnalyticsSection sales={displayData?.sales ?? null} zones={displayData?.zones ?? null} />

            <SystemHealthWidget health={displayData?.health ?? null} />

            <RecentOrdersTable />
        </div>
    );
}
