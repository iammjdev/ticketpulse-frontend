'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/useAuthStore';
import { useDictionary } from '@/store/useLanguageStore';
import { ShieldAlert, Mail, Lock, AlertCircle, Loader2 } from 'lucide-react';

export default function AdminLoginPage() {
    const router = useRouter();
    const { login, logout } = useAuthStore();
    const { t } = useDictionary();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setIsSubmitting(true);

        const result = await login({ email, password });
        if (!result.ok) {
            setIsSubmitting(false);
            setError(result.error ?? t.auth.loginError);
            return;
        }

        const loggedInUser = useAuthStore.getState().user;
        if (loggedInUser?.role !== 'ADMIN') {
            logout();
            setIsSubmitting(false);
            setError(t.auth.adminOnlyPortal);
            return;
        }

        router.push('/admin/dashboard');
    };

    return (
        <main className="min-h-screen bg-surface text-ink flex items-center justify-center p-6">
            <div className="max-w-sm w-full space-y-6">
                <div className="text-center space-y-2">
                    <span className="inline-grid place-items-center h-10 w-10 rounded-xl bg-danger/10 border border-danger/30 text-danger">
                        <ShieldAlert className="h-5 w-5" />
                    </span>
                    <h1 className="text-xl font-bold text-ink pt-2">{t.auth.adminLoginTitle}</h1>
                    <p className="text-sm text-muted">{t.auth.adminLoginSubtitle}</p>
                </div>

                <form onSubmit={handleSubmit} className="bg-surface-alt border border-line rounded-2xl p-6 sm:p-8 space-y-4 shadow-xl">
                    {error && (
                        <div role="alert" className="flex items-center gap-2 p-3 rounded-xl bg-danger/10 border border-danger/30 text-danger text-xs">
                            <AlertCircle className="h-4 w-4 shrink-0" />
                            <span>{error}</span>
                        </div>
                    )}

                    <div className="space-y-1.5">
                        <label htmlFor="admin-email" className="block text-xs font-semibold text-ink">{t.auth.email}</label>
                        <div className="relative">
                            <Mail className="h-4 w-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
                            <input
                                id="admin-email"
                                type="email"
                                required
                                autoComplete="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full rounded-xl border border-line bg-surface pl-9 pr-3 py-2.5 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-danger/30 focus:border-danger"
                                placeholder="admin@ticketpulse.co.th"
                            />
                        </div>
                    </div>

                    <div className="space-y-1.5">
                        <label htmlFor="admin-password" className="block text-xs font-semibold text-ink">{t.auth.password}</label>
                        <div className="relative">
                            <Lock className="h-4 w-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
                            <input
                                id="admin-password"
                                type="password"
                                required
                                autoComplete="current-password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full rounded-xl border border-line bg-surface pl-9 pr-3 py-2.5 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-danger/30 focus:border-danger"
                                placeholder="••••••••"
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-danger hover:opacity-90 text-white text-sm font-bold shadow-lg shadow-danger/20 transition"
                    >
                        {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : t.auth.adminLoginCta}
                    </button>

                    <p className="text-[11px] text-muted text-center">{t.auth.adminDemoHint}</p>
                </form>
            </div>
        </main>
    );
}
