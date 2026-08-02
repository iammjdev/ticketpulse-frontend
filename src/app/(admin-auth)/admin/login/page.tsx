'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/useAuthStore';
import { useDictionary } from '@/store/useLanguageStore';
import { ShieldAlert, Mail, Lock, AlertCircle } from 'lucide-react';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';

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
                    <Input
                        id="admin-email"
                        type="email"
                        required
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="admin@ticketpulse.co.th"
                        icon={<Mail />}
                        className="focus:ring-danger/30 focus:border-danger"
                    />
                </div>

                <div className="space-y-1.5">
                    <label htmlFor="admin-password" className="block text-xs font-semibold text-ink">{t.auth.password}</label>
                    <Input
                        id="admin-password"
                        type="password"
                        required
                        autoComplete="current-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        icon={<Lock />}
                        className="focus:ring-danger/30 focus:border-danger"
                    />
                </div>

                <Button type="submit" variant="danger" isLoading={isSubmitting} className="w-full">
                    {isSubmitting ? null : t.auth.adminLoginCta}
                </Button>

                <p className="text-[11px] text-muted text-center">{t.auth.adminDemoHint}</p>
            </form>

            {/* DEV-ONLY: remove before shipping to production */}
            <div className="rounded-2xl border border-warning/30 bg-warning/10 p-4 text-center space-y-1">
                <p className="text-[11px] font-semibold text-warning uppercase tracking-wide">Dev credentials — remove before prod</p>
                <p className="text-xs text-ink">
                    <span className="text-muted">Email:</span> admin@ticketpulse.com
                </p>
                <p className="text-xs text-ink">
                    <span className="text-muted">Password:</span> qoqDaU2H%MqHa4zL
                </p>
            </div>
        </div>
    );
}
