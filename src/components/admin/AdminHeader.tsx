'use client';

import React, { useEffect, useState } from 'react';
import { ShieldAlert, Server, Database, Cpu } from 'lucide-react';
import { fetchAdminQueueStatus, fetchAdminSystemHealth, API_BASE_URL } from '@/lib/api';
import ThemeToggle from './ThemeToggle';
import LanguageToggle from './LanguageToggle';
import AdminProfileDropdown from './AdminProfileDropdown';

const POLL_INTERVAL_MS = 10000;

export default function AdminHeader() {
    const [apiOnline, setApiOnline] = useState<boolean | null>(null);
    const [queueBacklog, setQueueBacklog] = useState<number | null>(null);
    const [kafkaLag, setKafkaLag] = useState<number | null>(null);

    useEffect(() => {
        let cancelled = false;

        const tick = async () => {
            const [healthRes, queueRes, health] = await Promise.allSettled([
                fetch(`${API_BASE_URL}/health`),
                fetchAdminQueueStatus(),
                fetchAdminSystemHealth(),
            ]);
            if (cancelled) return;

            setApiOnline(healthRes.status === 'fulfilled' && healthRes.value.ok);
            setQueueBacklog(queueRes.status === 'fulfilled' ? queueRes.value.backlog : null);
            setKafkaLag(health.status === 'fulfilled' ? health.value.kafka.consumer_lag : null);
        };

        tick();
        const interval = setInterval(tick, POLL_INTERVAL_MS);
        return () => {
            cancelled = true;
            clearInterval(interval);
        };
    }, []);

    return (
        <header className="bg-surface-alt border-b border-line px-6 py-3 sticky top-0 z-50 flex items-center justify-between">
            <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                    <div className="p-2 bg-danger/10 border border-danger/30 rounded-lg text-danger">
                        <ShieldAlert className="w-5 h-5" />
                    </div>
                    <div>
                        <span className="font-extrabold text-sm tracking-tight text-ink block">
                            TicketPulse <span className="text-danger font-mono text-xs">[BACKSTAGE PORTAL]</span>
                        </span>
                        <span className="text-[10px] text-muted font-mono">Control Tower & Infrastructure Monitor</span>
                    </div>
                </div>
            </div>

            {/* Real-time Infrastructure Badges — polled from the live Go API every 10s */}
            <div className="hidden md:flex items-center space-x-4 text-[11px] font-mono">
                <div className="flex items-center space-x-1.5 px-3 py-1 bg-surface rounded-lg border border-line">
                    <Server className={`w-3.5 h-3.5 ${apiOnline ? 'text-success animate-pulse' : 'text-danger'}`} />
                    <span className="text-muted">API:</span>
                    <strong className={apiOnline ? 'text-success' : 'text-danger'}>
                        {apiOnline === null ? 'Checking…' : apiOnline ? 'Online' : 'Unreachable'}
                    </strong>
                </div>

                <div className="flex items-center space-x-1.5 px-3 py-1 bg-surface rounded-lg border border-line">
                    <Database className="w-3.5 h-3.5 text-primary" />
                    <span className="text-muted">Redis ZSET Queue:</span>
                    <strong className="text-primary">
                        {queueBacklog === null ? '—' : `${queueBacklog.toLocaleString('en-US')} Waiting`}
                    </strong>
                </div>

                <div className="flex items-center space-x-1.5 px-3 py-1 bg-surface rounded-lg border border-line">
                    <Cpu className="w-3.5 h-3.5 text-primary" />
                    <span className="text-muted">Kafka Lag:</span>
                    <strong className="text-primary">{kafkaLag === null ? '—' : `${kafkaLag} msgs`}</strong>
                </div>
            </div>

            <div className="flex items-center gap-2">
                <ThemeToggle />
                <LanguageToggle />
                <AdminProfileDropdown />
            </div>
        </header>
    );
}
