'use client';

import React, { useState } from 'react';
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
    AlertTriangle,
    Trash2,
    type LucideIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAdminSidebarStore } from '@/store/useAdminSidebarStore';
import { useDictionary } from '@/store/useLanguageStore';
import { flushAdminCache, ApiError } from '@/lib/api';
import { toast } from '@/store/useToastStore';
import DangerConfirmationModal from '@/components/admin/DangerConfirmationModal';

interface NavLeaf {
    label: string;
    href: string;
    icon: LucideIcon;
}

interface NavGroup {
    label: string;
    items: NavLeaf[];
}

const FLUSH_CACHE_CODE = 'FLUSH-CACHE';

export default function AdminSidebar() {
    const pathname = usePathname();
    const { collapsed, toggle } = useAdminSidebarStore();
    const { t } = useDictionary();
    const [flushModalOpen, setFlushModalOpen] = useState(false);
    const [flushing, setFlushing] = useState(false);

    const NAV_GROUPS: NavGroup[] = [
        {
            label: t.admin.sidebar.groupOverview,
            items: [{ label: t.admin.sidebar.dashboard, href: '/admin/dashboard', icon: LayoutDashboard }],
        },
        {
            label: t.admin.sidebar.groupCatalog,
            items: [
                { label: t.admin.sidebar.events, href: '/admin/events', icon: CalendarRange },
                { label: t.admin.sidebar.categories, href: '/admin/categories', icon: Tag },
                { label: t.admin.sidebar.venues, href: '/admin/venues', icon: MapPin },
            ],
        },
        {
            label: t.admin.sidebar.groupOrdersGate,
            items: [
                { label: t.admin.sidebar.orders, href: '/admin/orders', icon: Receipt },
                { label: t.admin.sidebar.queue, href: '/admin/queue', icon: Activity },
                { label: t.admin.sidebar.scanner, href: '/admin/scanner', icon: QrCode },
                { label: t.admin.sidebar.payments, href: '/admin/payment-simulator', icon: CreditCard },
            ],
        },
        {
            label: t.admin.sidebar.groupUsers,
            items: [{ label: t.admin.sidebar.users, href: '/admin/users', icon: Users }],
        },
        {
            label: t.admin.sidebar.groupContent,
            items: [{ label: t.admin.sidebar.news, href: '/admin/news', icon: Newspaper }],
        },
    ];

    const handleFlushCache = async () => {
        setFlushing(true);
        try {
            const res = await flushAdminCache();
            toast.success(`${t.admin.dangerZone.flushSuccess} (${res.cleared_count})`);
            setFlushModalOpen(false);
        } catch (err) {
            toast.error(err instanceof ApiError ? err.message : t.admin.dangerZone.flushError);
        } finally {
            setFlushing(false);
        }
    };

    return (
        <aside
            className={cn(
                'shrink-0 bg-surface-alt/60 border-r border-line p-3 flex flex-col transition-all duration-300 ease-in-out md:min-h-0 md:overflow-hidden',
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

            <nav aria-label="Admin navigation" className="flex-1 min-h-0 overflow-y-auto space-y-4">
                {NAV_GROUPS.map((group) => {
                    const headingId = `sidebar-group-${group.label.replace(/\s+/g, '-').toLowerCase()}`;
                    return (
                        <div key={group.label} role="group" aria-labelledby={collapsed ? undefined : headingId}>
                            {!collapsed && (
                                <h3
                                    id={headingId}
                                    className="px-3 mb-1 text-[10px] font-semibold text-muted uppercase tracking-wider"
                                >
                                    {group.label}
                                </h3>
                            )}
                            <div className="space-y-1">
                                {group.items.map((item) => {
                                    const Icon = item.icon;
                                    const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
                                    return (
                                        <div key={item.href} className="relative group">
                                            <Link
                                                href={item.href}
                                                aria-current={isActive ? 'page' : undefined}
                                                className={cn(
                                                    'flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition',
                                                    collapsed && 'justify-center px-0',
                                                    isActive
                                                        ? 'bg-primary text-white shadow-lg shadow-primary/30'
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
                            </div>
                        </div>
                    );
                })}
            </nav>

            {/* Danger Zone — guarded system actions, never plain nav links. */}
            <div className="shrink-0 mt-3 pt-3 border-t border-line">
                {!collapsed && (
                    <h3 className="px-3 mb-1.5 flex items-center gap-1.5 text-[10px] font-semibold text-danger uppercase tracking-wider">
                        <AlertTriangle className="w-3 h-3" />
                        {t.admin.sidebar.groupDanger}
                    </h3>
                )}
                <div className={cn('rounded-xl border border-danger/20 bg-danger/10 p-2', collapsed && 'p-1')}>
                    <div className="relative group">
                        <button
                            type="button"
                            onClick={() => setFlushModalOpen(true)}
                            aria-label={t.admin.dangerZone.flushCacheLabel}
                            className={cn(
                                'flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-[11px] font-semibold text-danger transition hover:bg-danger/15',
                                collapsed && 'justify-center px-0'
                            )}
                        >
                            <Trash2 className="w-4 h-4 shrink-0" />
                            {!collapsed && <span className="truncate">{t.admin.dangerZone.flushCacheLabel}</span>}
                        </button>
                        {collapsed && (
                            <span className="pointer-events-none absolute left-full top-1/2 -translate-y-1/2 ml-2 whitespace-nowrap rounded-lg border border-line bg-surface px-2.5 py-1.5 text-[11px] font-semibold text-ink opacity-0 shadow-xl transition-opacity duration-150 group-hover:opacity-100 z-50">
                                {t.admin.dangerZone.flushCacheLabel}
                            </span>
                        )}
                    </div>
                    {!collapsed && (
                        <p className="px-2.5 pt-1 text-[10px] leading-snug text-muted">{t.admin.dangerZone.flushCacheDesc}</p>
                    )}
                </div>
            </div>

            <DangerConfirmationModal
                open={flushModalOpen}
                onClose={() => setFlushModalOpen(false)}
                onConfirm={handleFlushCache}
                title={t.admin.dangerZone.modalFlushTitle}
                impact={t.admin.dangerZone.modalFlushImpact}
                confirmCode={FLUSH_CACHE_CODE}
                typeToConfirmTemplate={t.admin.dangerZone.typeToConfirm}
                placeholder={t.admin.dangerZone.confirmPlaceholder}
                confirmLabel={t.admin.dangerZone.confirmAction}
                cancelLabel={t.admin.dangerZone.cancel}
                isLoading={flushing}
            />
        </aside>
    );
}
