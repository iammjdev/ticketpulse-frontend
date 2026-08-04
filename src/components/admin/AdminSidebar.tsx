'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
    LayoutDashboard,
    CalendarRange,
    Tag,
    MapPin,
    Receipt,
    Activity,
    Users,
    Newspaper,
    QrCode,
    CreditCard,
    ChevronsLeft,
    ChevronsRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAdminSidebarStore } from '@/store/useAdminSidebarStore';
import { useDictionary } from '@/store/useLanguageStore';

export default function AdminSidebar() {
    const pathname = usePathname();
    const { collapsed, toggle } = useAdminSidebarStore();
    const { t } = useDictionary();

    const NAV_ITEMS = [
        { label: t.admin.sidebar.dashboard, href: '/admin/dashboard', icon: LayoutDashboard },
        { label: t.admin.sidebar.events, href: '/admin/events', icon: CalendarRange },
        { label: t.admin.sidebar.categories, href: '/admin/categories', icon: Tag },
        { label: t.admin.sidebar.venues, href: '/admin/venues', icon: MapPin },
        { label: t.admin.sidebar.orders, href: '/admin/orders', icon: Receipt },
        { label: t.admin.sidebar.queue, href: '/admin/queue', icon: Activity },
        { label: t.admin.sidebar.users, href: '/admin/users', icon: Users },
        { label: t.admin.sidebar.news, href: '/admin/news', icon: Newspaper },
        { label: t.admin.sidebar.scanner, href: '/admin/scanner', icon: QrCode },
        { label: t.admin.sidebar.payments, href: '/admin/payment-simulator', icon: CreditCard },
    ];

    return (
        <aside
            className={cn(
                'shrink-0 bg-surface-alt/60 border-r border-line p-3 flex flex-col transition-all duration-300 ease-in-out',
                collapsed ? 'w-full md:w-20' : 'w-full md:w-64'
            )}
        >
            <div className={cn('flex items-center px-1 py-1 mb-2', collapsed ? 'justify-center' : 'justify-between')}>
                {!collapsed && (
                    <span className="text-[10px] uppercase font-mono font-bold tracking-wider text-muted whitespace-nowrap">
                        {t.admin.sidebar.controlModules}
                    </span>
                )}
                <button
                    type="button"
                    onClick={toggle}
                    aria-label={collapsed ? t.admin.sidebar.expand : t.admin.sidebar.collapse}
                    className="grid place-items-center h-7 w-7 rounded-lg text-muted hover:text-ink hover:bg-surface-alt transition shrink-0"
                >
                    {collapsed ? <ChevronsRight className="w-4 h-4" /> : <ChevronsLeft className="w-4 h-4" />}
                </button>
            </div>

            <nav className="space-y-1">
                {NAV_ITEMS.map((item) => {
                    const Icon = item.icon;
                    const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
                    return (
                        <div key={item.href} className="relative group">
                            <Link
                                href={item.href}
                                className={cn(
                                    'flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition',
                                    collapsed && 'justify-center px-0',
                                    isActive
                                        ? 'bg-danger text-white shadow-lg shadow-danger/20'
                                        : 'text-muted hover:text-ink hover:bg-surface-alt'
                                )}
                            >
                                <Icon className="w-4 h-4 shrink-0" />
                                {!collapsed && <span className="truncate">{item.label}</span>}
                            </Link>
                            {collapsed && (
                                <span className="pointer-events-none absolute left-full top-1/2 -translate-y-1/2 ml-2 whitespace-nowrap rounded-lg border border-line bg-surface px-2.5 py-1.5 text-[11px] font-semibold text-ink opacity-0 shadow-xl transition-opacity duration-150 group-hover:opacity-100 z-50">
                                    {item.label}
                                </span>
                            )}
                        </div>
                    );
                })}
            </nav>
        </aside>
    );
}
