'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useAuthStore } from '@/store/useAuthStore';
import { useDictionary } from '@/store/useLanguageStore';
import { Ticket, Settings, IdCard, Mail, Phone, QrCode, ArrowRight } from 'lucide-react';

const TIER_BADGE_CLASS: Record<string, string> = {
    REGULAR: 'bg-surface-alt text-muted border-line',
    VIP: 'bg-gold/15 text-gold border-gold/30',
    VVIP: 'bg-accent/15 text-accent border-accent/30',
};

function maskNationalId(id: string) {
    const digits = id.replace(/[^0-9]/g, '');
    if (digits.length < 4) return id;
    const visibleStart = digits.slice(0, 1);
    const visibleEnd = digits.slice(-3);
    return `${visibleStart}-••••-•••••-••-${visibleEnd.slice(-1)}`;
}

export default function ProfilePage() {
    const { user } = useAuthStore();
    const { t } = useDictionary();

    if (!user) return null; // ProtectedRoute redirects before this renders

    return (
        <main className="min-h-screen bg-surface text-ink p-4 sm:p-8 flex flex-col items-center">
            <div className="max-w-2xl w-full space-y-6">
                <div className="flex items-center justify-between border-b border-line pb-4">
                    <h1 className="text-xl font-bold text-ink">{t.profile.title}</h1>
                    <Link
                        href="/settings"
                        className="flex items-center gap-1.5 text-xs font-semibold text-muted hover:text-ink transition"
                    >
                        <Settings className="h-4 w-4" />
                        {t.profile.editSettings}
                    </Link>
                </div>

                <div className="bg-surface-alt border border-line rounded-3xl p-6 sm:p-8 space-y-6 shadow-xl">
                    <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 text-center sm:text-left">
                        <Image
                            src={user.avatar}
                            alt={user.name}
                            width={80}
                            height={80}
                            className="rounded-full object-cover ring-4 ring-surface"
                            unoptimized
                        />
                        <div className="space-y-2">
                            <div className="flex flex-col sm:flex-row items-center sm:items-baseline gap-2">
                                <h2 className="text-lg font-bold text-ink">{user.name}</h2>
                                <span
                                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${TIER_BADGE_CLASS[user.memberTier]}`}
                                >
                                    {user.memberTier} {t.profile.member}
                                </span>
                            </div>
                            <div className="flex items-center gap-1.5 text-xs text-muted justify-center sm:justify-start">
                                <Mail className="h-3.5 w-3.5" />
                                {user.email}
                            </div>
                            <div className="flex items-center gap-1.5 text-xs text-muted justify-center sm:justify-start">
                                <Phone className="h-3.5 w-3.5" />
                                {user.phone}
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="bg-surface border border-line rounded-xl p-4 space-y-1.5">
                            <span className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-muted font-bold">
                                <IdCard className="h-3.5 w-3.5" />
                                {t.profile.nationalId}
                            </span>
                            <p className="font-mono text-sm text-ink">{maskNationalId(user.nationalId)}</p>
                            <p className="text-[10px] text-muted">{t.profile.nationalIdNote}</p>
                        </div>

                        <div className="bg-surface border border-line rounded-xl p-4 space-y-1.5">
                            <span className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-muted font-bold">
                                <QrCode className="h-3.5 w-3.5" />
                                {t.profile.paymentMethods}
                            </span>
                            <p className="text-sm text-ink font-semibold">PromptPay</p>
                            <p className="text-[10px] text-muted">{t.profile.paymentMethodsNote}</p>
                        </div>
                    </div>

                    <Link
                        href="/my-tickets"
                        className="flex items-center justify-between p-4 rounded-xl bg-gradient-to-r from-accent to-primary text-white shadow-lg shadow-accent/20 hover:opacity-90 transition"
                    >
                        <span className="flex items-center gap-2.5 text-sm font-bold">
                            <Ticket className="h-4 w-4" />
                            {t.profile.myTicketsQuickLink}
                        </span>
                        <ArrowRight className="h-4 w-4" />
                    </Link>
                </div>
            </div>
        </main>
    );
}
