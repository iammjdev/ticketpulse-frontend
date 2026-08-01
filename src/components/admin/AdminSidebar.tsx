'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
    LayoutDashboard,
    CalendarRange,
    Activity,
    Users,
    Newspaper,
    QrCode,
    CreditCard,
} from 'lucide-react';

const NAV_ITEMS = [
    { label: 'Executive Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
    { label: 'Events Management', href: '/admin/events', icon: CalendarRange },
    { label: 'Queue Control Room', href: '/admin/queue', icon: Activity },
    { label: 'User Management', href: '/admin/users', icon: Users },
    { label: 'News & Banner CMS', href: '/admin/news', icon: Newspaper },
    { label: 'Gate QR Scanner', href: '/admin/scanner', icon: QrCode },
    { label: 'Payment Simulator', href: '/admin/payment-simulator', icon: CreditCard },
];

export default function AdminSidebar() {
    const pathname = usePathname();

    return (
        <aside className="w-full md:w-64 bg-surface-alt/60 border-r border-line p-4 space-y-2">
            <span className="text-[10px] uppercase font-mono font-bold tracking-wider text-muted block px-3 py-1">
                CONTROL MODULES
            </span>
            {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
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
    );
}
