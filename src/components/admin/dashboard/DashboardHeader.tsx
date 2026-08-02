'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { PlusCircle, Flame, ScanLine, RefreshCw } from 'lucide-react';
import { cn } from '@/lib/utils';
import { DASHBOARD_RANGES, type DashboardRange } from '@/types/dashboard';
import Button from '@/components/ui/Button';
import PrewarmModal from './PrewarmModal';

interface DashboardHeaderProps {
    range: DashboardRange;
    onRangeChange: (range: DashboardRange) => void;
    onRefresh: () => void;
    isRefreshing: boolean;
    lastUpdatedLabel: string;
}

const AUTO_REFRESH_INTERVAL_MS = 30_000;

function formatClock(date: Date) {
    return date.toLocaleTimeString('en-US', { hour12: false });
}

export default function DashboardHeader({ range, onRangeChange, onRefresh, isRefreshing, lastUpdatedLabel }: DashboardHeaderProps) {
    const [prewarmOpen, setPrewarmOpen] = useState(false);
    const [syncedAt, setSyncedAt] = useState(() => new Date());

    // Stamp the freshness clock the moment a refresh (manual or interval) actually completes.
    const wasRefreshing = useRef(isRefreshing);
    useEffect(() => {
        if (wasRefreshing.current && !isRefreshing) {
            setSyncedAt(new Date());
        }
        wasRefreshing.current = isRefreshing;
    }, [isRefreshing]);

    // Keep a stable interval that always calls the latest onRefresh without resetting itself
    // on every re-render (onRefresh is a fresh closure each time the parent renders).
    const onRefreshRef = useRef(onRefresh);
    useEffect(() => {
        onRefreshRef.current = onRefresh;
    }, [onRefresh]);
    useEffect(() => {
        const id = window.setInterval(() => onRefreshRef.current(), AUTO_REFRESH_INTERVAL_MS);
        return () => window.clearInterval(id);
    }, []);

    // Keyboard shortcut: "r" triggers a manual refresh, ignored while typing in a field.
    useEffect(() => {
        const handler = (e: KeyboardEvent) => {
            const target = e.target as HTMLElement | null;
            const typing = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable);
            if (!typing && e.key.toLowerCase() === 'r' && !e.metaKey && !e.ctrlKey && !e.altKey) {
                onRefreshRef.current();
            }
        };
        window.addEventListener('keydown', handler);
        return () => window.removeEventListener('keydown', handler);
    }, []);

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2.5">
                        <h1 className="text-xl font-black text-ink tracking-tight sm:text-2xl">TicketPulse Executive Overview</h1>
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-success/30 bg-success/10 px-2.5 py-1 text-[10px] font-bold text-success">
                            <span className="relative flex h-1.5 w-1.5">
                                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-75" />
                                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-success" />
                            </span>
                            System Operational (Kafka &amp; Redis Synced)
                        </span>
                        <span className="text-[10px] font-mono text-muted">Last synced: {formatClock(syncedAt)}</span>
                    </div>
                    <p className="text-xs text-muted">
                        Revenue, gate velocity, inventory, and infrastructure health, refreshed {lastUpdatedLabel}.
                    </p>
                </div>

                <div
                    role="tablist"
                    aria-label="Time range"
                    className="inline-flex items-center gap-1 rounded-xl border border-line bg-surface-alt p-1"
                >
                    {DASHBOARD_RANGES.map((option) => (
                        <button
                            key={option.key}
                            type="button"
                            role="tab"
                            aria-selected={range === option.key}
                            onClick={() => onRangeChange(option.key)}
                            className={cn(
                                'rounded-lg px-3 py-1.5 text-xs font-semibold transition',
                                range === option.key ? 'bg-primary text-white shadow-sm' : 'text-muted hover:text-ink hover:bg-surface'
                            )}
                        >
                            {option.label}
                        </button>
                    ))}
                </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
                <Link
                    href="/admin/events/create"
                    className="inline-flex items-center gap-2 rounded-xl bg-primary px-3 py-2 text-xs font-bold text-white transition hover:bg-primary-dark"
                >
                    <PlusCircle className="h-3.5 w-3.5" />
                    Create Event
                </Link>
                <Button variant="secondary" className="text-xs px-3 py-2" onClick={() => setPrewarmOpen(true)}>
                    <Flame className="h-3.5 w-3.5" />
                    Pre-warm Redis Stock
                </Button>
                <Link
                    href="/admin/scanner"
                    className="inline-flex items-center gap-2 rounded-xl border border-line bg-surface px-3 py-2 text-xs font-bold text-ink transition hover:bg-line/40"
                >
                    <ScanLine className="h-3.5 w-3.5" />
                    Open Scanner
                </Link>
                <Button variant="ghost" className="text-xs px-3 py-2 border border-line" onClick={onRefresh} isLoading={isRefreshing}>
                    {!isRefreshing && <RefreshCw className="h-3.5 w-3.5" />}
                    Manual Refresh
                    <kbd className="ml-1 rounded border border-line bg-surface px-1 font-mono text-[9px] text-muted">R</kbd>
                </Button>
            </div>

            <PrewarmModal open={prewarmOpen} onClose={() => setPrewarmOpen(false)} />
        </div>
    );
}
