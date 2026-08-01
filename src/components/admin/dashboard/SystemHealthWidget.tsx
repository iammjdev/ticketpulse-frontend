'use client';

import React from 'react';
import { Database, Radio, Server, CheckCircle2, AlertTriangle, XCircle, ShieldCheck } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { HealthStatus, SystemHealthMetric } from '@/types/dashboard';

const METRIC_ICON: Record<SystemHealthMetric['id'], React.ElementType> = {
    redisQueue: Database,
    kafkaLag: Radio,
    postgresPool: Server,
};

const STATUS_STYLE: Record<HealthStatus, { icon: React.ElementType; label: string; tone: string }> = {
    good: { icon: CheckCircle2, label: 'Healthy', tone: 'text-success bg-success/10 border-success/30' },
    warning: { icon: AlertTriangle, label: 'Degraded', tone: 'text-warning bg-warning/10 border-warning/30' },
    critical: { icon: XCircle, label: 'Critical', tone: 'text-danger bg-danger/10 border-danger/30' },
};

function HealthSkeleton() {
    return (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="tp-shimmer h-24 rounded-xl border border-line bg-surface" />
            ))}
        </div>
    );
}

export default function SystemHealthWidget({ health }: { health: SystemHealthMetric[] | null }) {
    return (
        <div className="rounded-3xl border border-line bg-surface-alt p-6 shadow-2xl space-y-4">
            <h3 className="flex items-center gap-2 text-xs font-bold text-ink">
                <ShieldCheck className="h-4 w-4 text-success" />
                <span>Infrastructure Telemetry</span>
            </h3>

            {!health ? (
                <HealthSkeleton />
            ) : (
                <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                    {health.map((metric) => {
                        const Icon = METRIC_ICON[metric.id];
                        const status = STATUS_STYLE[metric.status];
                        const StatusIcon = status.icon;
                        return (
                            <div key={metric.id} className="rounded-xl border border-line bg-surface p-4 space-y-2">
                                <div className="flex items-center justify-between">
                                    <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-muted">
                                        <Icon className="h-3.5 w-3.5" />
                                        {metric.label}
                                    </span>
                                    <span className={cn('inline-flex items-center gap-1 rounded-full border px-1.5 py-0.5 text-[9px] font-bold', status.tone)}>
                                        <StatusIcon className="h-2.5 w-2.5" />
                                        {status.label}
                                    </span>
                                </div>
                                <div className="font-mono text-sm font-bold text-ink">{metric.headline}</div>
                                <div className="font-mono text-[10px] text-muted">{metric.detail}</div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
