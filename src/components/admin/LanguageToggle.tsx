'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { useDictionary, useLanguageStore } from '@/store/useLanguageStore';
import type { Lang } from '@/lib/i18n/dictionary';

export default function LanguageToggle() {
    const { lang } = useDictionary();
    const setLanguage = useLanguageStore((s) => s.setLanguage);

    return (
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
    );
}
