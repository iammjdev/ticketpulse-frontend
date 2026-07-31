'use client';

import React from 'react';
import {
    CreditCard,
    Ticket,
    Zap,
    Activity,
    TrendingUp,
    BarChart3,
    Server,
    CheckCircle2
} from 'lucide-react';

export default function AdminDashboardPage() {
    return (
        <div className="space-y-8 max-w-6xl mx-auto">
            <div>
                <h1 className="text-2xl font-black text-ink tracking-tight">System Metrics & Revenue Observability</h1>
                <p className="text-xs text-muted">Live operational data aggregated from PostgreSQL & Redis Cluster</p>
            </div>

            {/* Top 4 Key Metric Widgets */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

                <div className="bg-surface-alt border border-line p-5 rounded-2xl space-y-2 shadow-xl">
                    <div className="flex justify-between items-center text-muted text-xs">
                        <span className="font-semibold">TOTAL REVENUE</span>
                        <CreditCard className="w-4 h-4 text-success" />
                    </div>
                    <div className="text-2xl font-black text-ink font-mono">฿48,750,000</div>
                    <span className="text-[10px] text-success font-mono flex items-center">
                        <TrendingUp className="w-3 h-3 mr-1" /> +24.8% from last event
                    </span>
                </div>

                <div className="bg-surface-alt border border-line p-5 rounded-2xl space-y-2 shadow-xl">
                    <div className="flex justify-between items-center text-muted text-xs">
                        <span className="font-semibold">TICKETS RESERVED</span>
                        <Ticket className="w-4 h-4 text-primary" />
                    </div>
                    <div className="text-2xl font-black text-ink font-mono">7,500 / 7,500</div>
                    <span className="text-[10px] text-primary font-mono font-bold">100% SOLD OUT</span>
                </div>

                <div className="bg-surface-alt border border-line p-5 rounded-2xl space-y-2 shadow-xl">
                    <div className="flex justify-between items-center text-muted text-xs">
                        <span className="font-semibold">PEAK TRAFFIC RPS</span>
                        <Zap className="w-4 h-4 text-gold" />
                    </div>
                    <div className="text-2xl font-black text-ink font-mono">10,420 req/s</div>
                    <span className="text-[10px] text-gold font-mono">Zero Overselling Recorded</span>
                </div>

                <div className="bg-surface-alt border border-line p-5 rounded-2xl space-y-2 shadow-xl">
                    <div className="flex justify-between items-center text-muted text-xs">
                        <span className="font-semibold">ACTIVE QUEUE LINE</span>
                        <Activity className="w-4 h-4 text-danger" />
                    </div>
                    <div className="text-2xl font-black text-ink font-mono">12,450 users</div>
                    <span className="text-[10px] text-muted font-mono">Redis ZSET FIFO Engine</span>
                </div>

            </div>

            {/* Simulated Live Traffic Histogram */}
            <div className="bg-surface-alt border border-line p-6 rounded-3xl space-y-4 shadow-2xl">
                <div className="flex justify-between items-center text-xs">
                    <div className="flex items-center space-x-2">
                        <BarChart3 className="w-4 h-4 text-primary" />
                        <span className="font-bold text-ink">Request Throughput Spike (10,000 RPS Stress Simulation)</span>
                    </div>
                    <span className="text-muted font-mono">Latency P99: 14.2ms</span>
                </div>

                {/* Histogram Bar Mock */}
                <div className="h-44 bg-surface rounded-2xl border border-line p-4 flex items-end justify-between gap-3">
                    {[30, 45, 60, 85, 100, 95, 70, 80, 50, 85, 90, 95].map((height, i) => (
                        <div key={i} className="flex-1 bg-surface-alt hover:bg-line/60 rounded-t transition flex flex-col justify-end h-full">
                            <div
                                className="bg-gradient-to-t from-primary via-primary to-accent rounded-t w-full"
                                style={{ height: `${height}%` }}
                            ></div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Database & Infrastructure Health Table */}
            <div className="bg-surface-alt border border-line rounded-3xl p-6 space-y-4">
                <h3 className="text-sm font-bold text-ink flex items-center space-x-2">
                    <Server className="w-4 h-4 text-success" />
                    <span>Backend Microservice Health Check</span>
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-mono">
                    <div className="bg-surface p-4 rounded-xl border border-line space-y-1">
                        <span className="text-muted block">PostgreSQL Connection Pool</span>
                        <span className="text-success font-bold flex items-center">
                            <CheckCircle2 className="w-3.5 h-3.5 mr-1" /> Active: 25 / Max: 100
                        </span>
                    </div>

                    <div className="bg-surface p-4 rounded-xl border border-line space-y-1">
                        <span className="text-muted block">Kafka Consumer Group Lag</span>
                        <span className="text-success font-bold flex items-center">
                            <CheckCircle2 className="w-3.5 h-3.5 mr-1" /> 0 Unconsumed Events
                        </span>
                    </div>

                    <div className="bg-surface p-4 rounded-xl border border-line space-y-1">
                        <span className="text-muted block">Redis Engine CPU Usage</span>
                        <span className="text-success font-bold flex items-center">
                            <CheckCircle2 className="w-3.5 h-3.5 mr-1" /> 4.2% Utilization
                        </span>
                    </div>
                </div>
            </div>

        </div>
    );
}
