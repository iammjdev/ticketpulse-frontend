'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/useAuthStore';
import {
    LayoutDashboard,
    Activity,
    QrCode,
    ShieldAlert,
    Server,
    Cpu,
    Database,
    ArrowLeft,
    Loader2,
    Newspaper,
    Zap
} from 'lucide-react';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const router = useRouter();
    const { user, isAuthenticated } = useAuthStore();
    const isLoginPage = pathname === '/admin/login';
    const isAuthorizedAdmin = isAuthenticated && user?.role === 'ADMIN';

    useEffect(() => {
        if (isLoginPage) return;
        if (!isAuthenticated) {
            router.replace('/admin/login');
        } else if (user?.role !== 'ADMIN') {
            router.replace('/');
        }
    }, [isLoginPage, isAuthenticated, user, router]);

    // Admin login itself renders bare, without the staff-only chrome/guard below.
    if (isLoginPage) {
        return <>{children}</>;
    }

    if (!isAuthorizedAdmin) {
        return (
            <div className="min-h-screen grid place-items-center bg-surface">
                <Loader2 className="h-6 w-6 text-primary animate-spin" />
            </div>
        );
    }

    const navItems = [
        { label: 'Metrics Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
        { label: 'Queue Traffic Control', href: '/admin/queue', icon: Activity },
        { label: 'Gate Ticket Scanner', href: '/admin/scanner', icon: QrCode },
        { label: 'News & Announcements', href: '/admin/news', icon: Newspaper },
        { label: 'Payment Simulator', href: '/admin/payment-simulator', icon: Zap },
    ];

    return (
        <div className="min-h-screen bg-surface text-ink flex flex-col antialiased">
            {/* Top Enterprise Control Bar */}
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

            {/* Main Content Layout with Sidebar */}
            <div className="flex-1 flex flex-col md:flex-row">
                {/* Sidebar Nav */}
                <aside className="w-full md:w-64 bg-surface-alt/60 border-r border-line p-4 space-y-2">
                    <span className="text-[10px] uppercase font-mono font-bold tracking-wider text-muted block px-3 py-1">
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
                                        ? 'bg-danger text-white shadow-lg shadow-danger/20'
                                        : 'text-muted hover:text-ink hover:bg-surface-alt'
                                }`}
                            >
                                <Icon className="w-4 h-4" />
                                <span>{item.label}</span>
                            </Link>
                        );
                    })}
                </aside>

                {/* Main Body View */}
                <main className="flex-1 p-6 md:p-8 bg-surface overflow-y-auto">
                    {children}
                </main>
            </div>
        </div>
    );
}
