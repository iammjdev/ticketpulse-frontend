'use client';

import React from 'react';
import { Settings, Palette, Languages, Info } from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';
import { useThemeStore } from '@/store/useThemeStore';
import { useDictionary } from '@/store/useLanguageStore';
import ThemeToggle from '@/components/admin/ThemeToggle';
import LanguageToggle from '@/components/admin/LanguageToggle';

export default function AdminSettingsPage() {
    const { user } = useAuthStore();
    const { theme } = useThemeStore();
    const { t, lang } = useDictionary();

    return (
        <div className="space-y-8 max-w-3xl mx-auto">
            <div>
                <h1 className="flex items-center gap-2 text-2xl font-black text-ink tracking-tight">
                    <Settings className="w-6 h-6 text-primary" />
                    {t.admin.header.systemSettings}
                </h1>
                <p className="text-xs text-muted">Preferences for this admin session</p>
            </div>

            <div className="rounded-3xl border border-line bg-surface-alt p-6 shadow-2xl space-y-4">
                <div className="flex items-center justify-between rounded-xl border border-line bg-surface px-4 py-3.5">
                    <div className="flex items-center gap-2.5">
                        <Palette className="w-4 h-4 text-primary" />
                        <div>
                            <div className="text-xs font-bold text-ink">Appearance</div>
                            <div className="text-[10px] text-muted">Currently {theme === 'dark' ? 'Dark' : 'Light'} mode</div>
                        </div>
                    </div>
                    <ThemeToggle />
                </div>

                <div className="flex items-center justify-between rounded-xl border border-line bg-surface px-4 py-3.5">
                    <div className="flex items-center gap-2.5">
                        <Languages className="w-4 h-4 text-primary" />
                        <div>
                            <div className="text-xs font-bold text-ink">Language</div>
                            <div className="text-[10px] text-muted">Currently {lang === 'en' ? 'English' : 'ไทย'}</div>
                        </div>
                    </div>
                    <LanguageToggle />
                </div>

                <div className="flex items-center justify-between rounded-xl border border-line bg-surface px-4 py-3.5">
                    <div className="flex items-center gap-2.5">
                        <Info className="w-4 h-4 text-primary" />
                        <div>
                            <div className="text-xs font-bold text-ink">Signed in as</div>
                            <div className="text-[10px] text-muted">{user?.email}</div>
                        </div>
                    </div>
                    <span className="text-[10px] font-mono text-muted">{user?.role}</span>
                </div>
            </div>
        </div>
    );
}
