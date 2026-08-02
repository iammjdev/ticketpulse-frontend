'use client';

import React from 'react';
import { Database, HardDrive, Radio, Server, ShieldCheck } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { HealthStatus, SystemHealthMetric } from '@/types/dashboard';

const METRIC_ICON: Record<SystemHealthMetric['id'], React.ElementType> = {
    redisQueue: Database,
    redisMemory: HardDrive,
    kafkaLag: Radio,
    postgresPool: Server,
};

const STATUS_DOT: Record<HealthStatus, string> = {
    good: 'bg-success',
    warning: 'bg-warning',
    critical: 'bg-danger',
};

const STATUS_LABEL: Record<HealthStatus, string> = {
    good: 'Healthy',
    warning: 'Degraded',
    critical: 'Critical',
};

const STATUS_TEXT: Record<HealthStatus, string> = {
    good: 'text-success',
    warning: 'text-warning',
    critical: 'text-danger',
};

function HealthSkeleton() {
    return (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="tp-shimmer h-20 rounded-xl border border-line bg-surface" />
            ))}
        </div>
    );
}

/** Dense HUD-style telemetry strip — every segment is a live poll of real infrastructure
 * (Postgres pool stats, Kafka consumer-group offset lag, Redis INFO), not a placeholder. A
 * "good" status gets the same live pulse dot as the header's operational badge so the whole
 * page reads as one continuously-breathing system rather than a static snapshot. */
export default function SystemHealthWidget({ health }: { health: SystemHealthMetric[] | null }) {
    return (
        <div className="rounded-3xl border border-line bg-surface-alt p-5 shadow-2xl space-y-3">
            <h3 className="flex items-center gap-2 text-xs font-bold text-ink">
                <ShieldCheck className="h-4 w-4 text-success" />
                <span>Infrastructure Telemetry</span>
            </h3>

            {!health ? (
                <HealthSkeleton />
            ) : (
                <div className="grid grid-cols-1 divide-y divide-line rounded-2xl border border-line bg-surface sm:grid-cols-2 sm:divide-y-0 sm:divide-x lg:grid-cols-4">
                    {health.map((metric) => {
                        const Icon = METRIC_ICON[metric.id];
                        return (
                            <div key={metric.id} className="flex items-center gap-3 p-4">
                                <span className={cn('grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-line bg-surface-alt', STATUS_TEXT[metric.status])}>
                                    <Icon className="h-4 w-4" />
                                </span>
                                <div className="min-w-0 flex-1 space-y-0.5">
                                    <div className="flex items-center gap-1.5">
                                        <span className="relative flex h-1.5 w-1.5 shrink-0">
                                            {metric.status === 'good' && (
                                                <span className={cn('absolute inline-flex h-full w-full animate-ping rounded-full opacity-75', STATUS_DOT[metric.status])} />
                                            )}
                                            <span className={cn('relative inline-flex h-1.5 w-1.5 rounded-full', STATUS_DOT[metric.status])} />
                                        </span>
                                        <span className="truncate text-[10px] font-semibold uppercase tracking-wide text-muted">{metric.label}</span>
                                    </div>
                                    <div className="font-mono text-sm font-bold text-ink">{metric.headline}</div>
                                    <div className="flex items-center gap-1.5 font-mono text-[9px]">
                                        <span className={STATUS_TEXT[metric.status]}>{STATUS_LABEL[metric.status]}</span>
                                        <span className="text-muted">· {metric.detail}</span>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
