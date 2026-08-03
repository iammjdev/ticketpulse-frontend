'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { ExternalLink, Settings, LogOut, ChevronDown, ShieldCheck, Sun, Moon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/useAuthStore';
import { useDictionary, useLanguageStore } from '@/store/useLanguageStore';
import { useThemeStore } from '@/store/useThemeStore';
import type { Lang } from '@/lib/i18n/dictionary';
import Badge from '@/components/ui/Badge';

export default function AdminProfileDropdown() {
    const [open, setOpen] = useState(false);
    const router = useRouter();
    const { user, logout } = useAuthStore();
    const { theme, toggleTheme } = useThemeStore();
    const { t, lang } = useDictionary();
    const setLanguage = useLanguageStore((s) => s.setLanguage);

    if (!user) return null;

    const handleLogout = () => {
        logout();
        setOpen(false);
        router.push('/login');
    };

    return (
        <div className="relative">
            <button
                type="button"
                onClick={() => setOpen((v) => !v)}
                className="flex items-center gap-2 pl-1.5 pr-2.5 py-1.5 rounded-full border border-line bg-surface hover:bg-surface-alt transition-colors"
                aria-haspopup="true"
                aria-expanded={open}
            >
                <span className="relative shrink-0">
                    <Image src={user.avatar} alt={user.name} width={30} height={30} className="rounded-full object-cover ring-2 ring-surface" unoptimized />
                </span>
                <span className="hidden sm:flex flex-col items-start leading-tight">
                    <span className="text-xs font-semibold text-ink max-w-[8rem] truncate">{user.name}</span>
                    <span className="text-[10px] text-success flex items-center gap-1">
                        <span className="h-1.5 w-1.5 rounded-full bg-success" />
                        {t.admin.header.online}
                    </span>
                </span>
                <ChevronDown className={cn('h-3.5 w-3.5 text-muted transition-transform', open && 'rotate-180')} />
            </button>

            {open && (
                <>
                    <button type="button" aria-label="Close menu" className="fixed inset-0 z-40 cursor-default" onClick={() => setOpen(false)} />
                    <div className="absolute right-0 top-[calc(100%+0.5rem)] z-50 w-72 rounded-2xl border border-line bg-surface/95 backdrop-blur-xl shadow-2xl shadow-ink/10 p-4">
                        <div className="flex items-center gap-3 pb-3 border-b border-line">
                            <Image src={user.avatar} alt={user.name} width={44} height={44} className="rounded-full object-cover" unoptimized />
                            <div className="min-w-0 flex-1">
                                <p className="text-sm font-semibold text-ink truncate">{user.name}</p>
                                <p className="text-[11px] text-muted truncate">{user.email}</p>
                            </div>
                        </div>
                        <Badge tone="danger" className="mt-2.5 mb-1">
                            <ShieldCheck className="w-3 h-3" />
                            {user.role}
                        </Badge>

                        <div className="pt-2 space-y-0.5">
                            <Link
                                href="/"
                                onClick={() => setOpen(false)}
                                className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-sm text-ink hover:bg-surface-alt transition-colors"
                            >
                                <ExternalLink className="h-4 w-4 text-primary shrink-0" />
                                {t.admin.header.viewPublicSite}
                            </Link>
                            <Link
                                href="/admin/settings"
                                onClick={() => setOpen(false)}
                                className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-sm text-ink hover:bg-surface-alt transition-colors"
                            >
                                <Settings className="h-4 w-4 text-primary shrink-0" />
                                {t.admin.header.systemSettings}
                            </Link>
                        </div>

                        <div className="pt-2 mt-1 border-t border-line space-y-1.5">
                            <div className="flex items-center justify-between px-2.5 py-1.5">
                                <span className="text-xs text-muted font-medium">{t.navbar.theme}</span>
                                <button
                                    type="button"
                                    onClick={toggleTheme}
                                    aria-label="Toggle theme"
                                    className="grid place-items-center h-8 w-8 rounded-full text-muted hover:text-ink hover:bg-surface-alt transition-colors"
                                >
                                    {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                                </button>
                            </div>
                            <div className="flex items-center justify-between px-2.5 py-1.5">
                                <span className="text-xs text-muted font-medium">{t.navbar.language}</span>
                                <div className="flex items-center rounded-full border border-line bg-surface p-0.5 text-[11px] font-bold">
                                    {(['en', 'th'] as Lang[]).map((code) => (
                                        <button
                                            key={code}
                                            type="button"
                                            onClick={() => setLanguage(code)}
                                            aria-pressed={lang === code}
                                            className={cn(
                                                'px-2 py-1 rounded-full uppercase transition-colors',
                                                lang === code ? 'bg-primary text-white' : 'text-muted hover:text-ink'
                                            )}
                                        >
                                            {code}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={handleLogout}
                            className="w-full flex items-center gap-2.5 px-2.5 py-2 mt-2 pt-3 border-t border-line rounded-xl text-sm font-semibold text-danger hover:bg-danger/10 transition-colors"
                        >
                            <LogOut className="h-4 w-4" />
                            {t.auth.logout}
                        </button>
                    </div>
                </>
            )}
        </div>
    );
}
