'use client';

import React, { Suspense, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useAuthStore } from '@/store/useAuthStore';
import { useDictionary } from '@/store/useLanguageStore';
import OTPVerificationView from '@/components/client/OTPVerificationView';
import { Ticket, Mail, Lock, Eye, EyeOff, AlertCircle, Loader2 } from 'lucide-react';

function RegisterForm() {
    const searchParams = useSearchParams();
    const redirect = searchParams.get('redirect') || '/profile';
    const { register } = useAuthStore();
    const { t } = useDictionary();

    const [step, setStep] = useState<'FORM' | 'OTP'>('FORM');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);

        if (password.length < 6) {
            setError(t.auth.passwordTooShort);
            return;
        }
        if (password !== confirmPassword) {
            setError(t.auth.passwordMismatch);
            return;
        }

        setIsSubmitting(true);
        const result = await register({ email, password });
        setIsSubmitting(false);
        if (result.ok) {
            setStep('OTP');
        } else {
            setError(result.error ?? t.auth.registerError);
        }
    };

    if (step === 'OTP') {
        return (
            <main className="min-h-screen bg-surface text-ink flex items-center justify-center p-6 py-12">
                <OTPVerificationView email={email} redirectTo={redirect} />
            </main>
        );
    }

    return (
        <main className="min-h-screen bg-surface text-ink flex items-center justify-center p-6 py-12">
            <div className="max-w-md w-full space-y-6">
                <div className="text-center space-y-2">
                    <Link href="/" className="inline-flex items-center gap-2.5">
                        <span className="grid place-items-center h-10 w-10 rounded-xl bg-gradient-to-tr from-accent to-primary shadow-lg shadow-accent/30">
                            <Ticket className="h-5 w-5 text-white" />
                        </span>
                        <span className="font-display font-bold text-xl text-ink">TicketPulse</span>
                    </Link>
                    <h1 className="text-2xl font-bold text-ink pt-2">{t.auth.registerTitle}</h1>
                    <p className="text-sm text-muted">{t.auth.registerSubtitle}</p>
                </div>

                <form onSubmit={handleSubmit} className="bg-surface-alt border border-line rounded-2xl p-6 sm:p-8 space-y-4 shadow-xl">
                    {error && (
                        <div role="alert" className="flex items-center gap-2 p-3 rounded-xl bg-danger/10 border border-danger/30 text-danger text-xs">
                            <AlertCircle className="h-4 w-4 shrink-0" />
                            <span>{error}</span>
                        </div>
                    )}

                    <div className="space-y-1.5">
                        <label htmlFor="email" className="block text-xs font-semibold text-ink">{t.auth.email}</label>
                        <div className="relative">
                            <Mail className="h-4 w-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
                            <input
                                id="email"
                                type="email"
                                required
                                autoComplete="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full rounded-xl border border-line bg-surface pl-9 pr-3 py-2.5 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                                placeholder="you@example.com"
                            />
                        </div>
                    </div>

                    <div className="space-y-1.5">
                        <label htmlFor="password" className="block text-xs font-semibold text-ink">{t.auth.password}</label>
                        <div className="relative">
                            <Lock className="h-4 w-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
                            <input
                                id="password"
                                type={showPassword ? 'text' : 'password'}
                                required
                                minLength={6}
                                autoComplete="new-password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full rounded-xl border border-line bg-surface pl-9 pr-10 py-2.5 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                                placeholder="••••••••"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword((v) => !v)}
                                aria-label={showPassword ? t.auth.hidePassword : t.auth.showPassword}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-ink"
                            >
                                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                            </button>
                        </div>
                    </div>

                    <div className="space-y-1.5">
                        <label htmlFor="confirmPassword" className="block text-xs font-semibold text-ink">{t.auth.confirmPassword}</label>
                        <div className="relative">
                            <Lock className="h-4 w-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
                            <input
                                id="confirmPassword"
                                type={showPassword ? 'text' : 'password'}
                                required
                                autoComplete="new-password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                className="w-full rounded-xl border border-line bg-surface pl-9 pr-3 py-2.5 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                                placeholder="••••••••"
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-accent to-primary text-white text-sm font-bold shadow-lg shadow-accent/30 hover:opacity-90 transition"
                    >
                        {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : t.auth.register}
                    </button>
                </form>

                <p className="text-center text-sm text-muted">
                    {t.auth.alreadyHaveAccount}{' '}
                    <Link
                        href={`/login?redirect=${encodeURIComponent(redirect)}`}
                        className="font-semibold text-primary hover:text-primary-dark"
                    >
                        {t.auth.login}
                    </Link>
                </p>
            </div>
        </main>
    );
}

export default function RegisterPage() {
    return (
        <Suspense fallback={null}>
            <RegisterForm />
        </Suspense>
    );
}
