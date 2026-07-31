'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
    LayoutDashboard,
    Activity,
    QrCode,
    ShieldAlert,
    Server,
    Cpu,
    Database,
    ArrowLeft
} from 'lucide-react';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();

    const navItems = [
        { label: 'Metrics Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
        { label: 'Queue Traffic Control', href: '/admin/queue', icon: Activity },
        { label: 'Gate Ticket Scanner', href: '/admin/scanner', icon: QrCode },
    ];

    return (
        <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col antialiased">
            {/* Top Enterprise Control Bar */}
            <header className="bg-slate-900 border-b border-slate-800 px-6 py-3 sticky top-0 z-50 flex items-center justify-between">
                <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-2">
                        <div className="p-2 bg-rose-600/20 border border-rose-500/30 rounded-lg text-rose-400">
                            <ShieldAlert className="w-5 h-5" />
                        </div>
                        <div>
              <span className="font-extrabold text-sm tracking-tight text-white block">
                TicketPulse <span className="text-rose-400 font-mono text-xs">[BACKSTAGE PORTAL]</span>
              </span>
                            <span className="text-[10px] text-slate-400 font-mono">Control Tower & Infrastructure Monitor</span>
                        </div>
                    </div>
                </div>

                {/* Real-time Infrastructure Badges */}
                <div className="hidden md:flex items-center space-x-4 text-[11px] font-mono">
                    <div className="flex items-center space-x-1.5 px-3 py-1 bg-slate-950 rounded-lg border border-slate-800">
                        <Server className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
                        <span className="text-slate-400">Go Fiber Nodes:</span>
                        <strong className="text-emerald-400">3 Healthy</strong>
                    </div>

                    <div className="flex items-center space-x-1.5 px-3 py-1 bg-slate-950 rounded-lg border border-slate-800">
                        <Database className="w-3.5 h-3.5 text-cyan-400" />
                        <span className="text-slate-400">Redis ZSET Queue:</span>
                        <strong className="text-cyan-300">12,450 Waiting</strong>
                    </div>

                    <div className="flex items-center space-x-1.5 px-3 py-1 bg-slate-950 rounded-lg border border-slate-800">
                        <Cpu className="w-3.5 h-3.5 text-purple-400" />
                        <span className="text-slate-400">Kafka Lag:</span>
                        <strong className="text-purple-300">0 msgs</strong>
                    </div>
                </div>

                {/* Exit Admin Button */}
                <Link
                    href="/"
                    className="flex items-center space-x-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-lg transition"
                >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Exit Backstage</span>
                </Link>
            </header>

            {/* Main Content Layout with Sidebar */}
            <div className="flex-1 flex flex-col md:flex-row">
                {/* Sidebar Nav */}
                <aside className="w-full md:w-64 bg-slate-900/60 border-r border-slate-800/80 p-4 space-y-2">
          <span className="text-[10px] uppercase font-mono font-bold tracking-wider text-slate-500 block px-3 py-1">
            CONTROL MODULES
          </span>
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = pathname === item.href;
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition ${
                                    isActive
                                        ? 'bg-rose-600 text-white shadow-lg shadow-rose-600/20'
                                        : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                                }`}
                            >
                                <Icon className="w-4 h-4" />
                                <span>{item.label}</span>
                            </Link>
                        );
                    })}
                </aside>

                {/* Main Body View */}
                <main className="flex-1 p-6 md:p-8 bg-slate-950 overflow-y-auto">
                    {children}
                </main>
            </div>
        </div>
    );
}