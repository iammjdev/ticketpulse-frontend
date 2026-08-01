'use client';

import React from 'react';
import Link from 'next/link';
import { ShieldAlert, Server, Database, Cpu, ArrowLeft } from 'lucide-react';

export default function AdminHeader() {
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

            {/* Real-time Infrastructure Badges */}
            <div className="hidden md:flex items-center space-x-4 text-[11px] font-mono">
                <div className="flex items-center space-x-1.5 px-3 py-1 bg-surface rounded-lg border border-line">
                    <Server className="w-3.5 h-3.5 text-success animate-pulse" />
                    <span className="text-muted">Go Fiber Nodes:</span>
                    <strong className="text-success">3 Healthy</strong>
                </div>

                <div className="flex items-center space-x-1.5 px-3 py-1 bg-surface rounded-lg border border-line">
                    <Database className="w-3.5 h-3.5 text-primary" />
                    <span className="text-muted">Redis ZSET Queue:</span>
                    <strong className="text-primary">12,450 Waiting</strong>
                </div>

                <div className="flex items-center space-x-1.5 px-3 py-1 bg-surface rounded-lg border border-line">
                    <Cpu className="w-3.5 h-3.5 text-primary" />
                    <span className="text-muted">Kafka Lag:</span>
                    <strong className="text-primary">0 msgs</strong>
                </div>
            </div>

            {/* Exit Admin Button */}
            <Link
                href="/"
                className="flex items-center space-x-1.5 px-3 py-1.5 bg-surface hover:bg-line/40 border border-line text-ink text-xs font-semibold rounded-lg transition"
            >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Exit Backstage</span>
            </Link>
        </header>
    );
}
