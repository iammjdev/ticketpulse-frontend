'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/useAuthStore';
import { useDictionary } from '@/store/useLanguageStore';
import { ShieldCheck, AlertCircle, Loader2 } from 'lucide-react';

const OTP_LENGTH = 6;
const RESEND_COOLDOWN_SECONDS = 60;

interface OTPVerificationViewProps {
    email: string;
    /** Where to send the user once verification succeeds. */
    redirectTo: string;
}

/** Step 2 of registration: 6 auto-advancing digit boxes + a resend button gated by a
 * 60s cooldown. Submits automatically once all 6 digits are filled. */
export default function OTPVerificationView({ email, redirectTo }: OTPVerificationViewProps) {
    const router = useRouter();
    const { t } = useDictionary();
    const verifyOtp = useAuthStore((s) => s.verifyOtp);
    const resendOtp = useAuthStore((s) => s.resendOtp);

    const [digits, setDigits] = useState<string[]>(Array(OTP_LENGTH).fill(''));
    const [error, setError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isResending, setIsResending] = useState(false);
    const [cooldown, setCooldown] = useState(RESEND_COOLDOWN_SECONDS);
    const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

    useEffect(() => {
        if (cooldown <= 0) return;
        const timer = setInterval(() => setCooldown((c) => Math.max(0, c - 1)), 1000);
        return () => clearInterval(timer);
    }, [cooldown]);

    const submitOtp = async (code: string) => {
        setIsSubmitting(true);
        setError(null);
        const result = await verifyOtp(email, code);
        setIsSubmitting(false);
        if (result.ok) {
            router.push(redirectTo);
            return;
        }
        setError(result.error === 'INVALID_OR_EXPIRED_OTP' ? t.auth.invalidOtp : result.error ?? t.auth.invalidOtp);
        setDigits(Array(OTP_LENGTH).fill(''));
        inputRefs.current[0]?.focus();
    };

    const handleChange = (index: number, rawValue: string) => {
        const digit = rawValue.replace(/\D/g, '').slice(-1);
        const next = [...digits];
        next[index] = digit;
        setDigits(next);

        if (digit && index < OTP_LENGTH - 1) {
            inputRefs.current[index + 1]?.focus();
        }

        if (digit && next.every((d) => d !== '')) {
            submitOtp(next.join(''));
        }
    };

    const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Backspace' && !digits[index] && index > 0) {
            inputRefs.current[index - 1]?.focus();
        }
    };

    const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
        const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, OTP_LENGTH);
        if (!pasted) return;
        e.preventDefault();
        const next = Array(OTP_LENGTH).fill('');
        pasted.split('').forEach((d, i) => {
            next[i] = d;
        });
        setDigits(next);
        inputRefs.current[Math.min(pasted.length, OTP_LENGTH) - 1]?.focus();
        if (pasted.length === OTP_LENGTH) submitOtp(pasted);
    };

    const handleResend = async () => {
        if (cooldown > 0 || isResending) return;
        setIsResending(true);
        setError(null);
        const result = await resendOtp(email);
        setIsResending(false);
        if (result.ok) {
            setCooldown(RESEND_COOLDOWN_SECONDS);
        } else {
            setError(result.error === 'PLEASE_WAIT_BEFORE_RESEND' ? t.auth.resendCooldownError : result.error ?? t.auth.resendFailed);
        }
    };

    return (
        <div className="max-w-md w-full space-y-6">
            <div className="text-center space-y-2">
                <span className="inline-grid place-items-center h-12 w-12 rounded-2xl bg-primary/15 border border-primary/30 text-primary">
                    <ShieldCheck className="h-6 w-6" />
                </span>
                <h1 className="text-xl font-bold text-ink pt-1">{t.auth.enterVerificationCode}</h1>
                <p className="text-sm text-muted">
                    {t.auth.otpSentTo} <span className="font-semibold text-ink">{email}</span>
                </p>
            </div>

            <div className="bg-surface-alt border border-line rounded-2xl p-6 sm:p-8 space-y-5 shadow-xl">
                {error && (
                    <div role="alert" className="flex items-center gap-2 p-3 rounded-xl bg-danger/10 border border-danger/30 text-danger text-xs">
                        <AlertCircle className="h-4 w-4 shrink-0" />
                        <span>{error}</span>
                    </div>
                )}

                <div className="flex items-center justify-center gap-2 sm:gap-3" onPaste={handlePaste}>
                    {digits.map((digit, i) => (
                        <input
                            key={i}
                            ref={(el) => {
                                inputRefs.current[i] = el;
                            }}
                            type="text"
                            inputMode="numeric"
                            autoComplete="one-time-code"
                            maxLength={1}
                            value={digit}
                            autoFocus={i === 0}
                            disabled={isSubmitting}
                            onChange={(e) => handleChange(i, e.target.value)}
                            onKeyDown={(e) => handleKeyDown(i, e)}
                            aria-label={`${t.auth.enterVerificationCode} ${i + 1}`}
                            className="w-11 h-14 sm:w-12 sm:h-14 rounded-xl border border-line bg-surface text-center text-xl font-bold text-ink focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary disabled:opacity-50"
                        />
                    ))}
                </div>

                {isSubmitting && (
                    <div className="flex items-center justify-center gap-2 text-xs text-muted">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>{t.auth.verifying}</span>
                    </div>
                )}

                <button
                    type="button"
                    onClick={handleResend}
                    disabled={cooldown > 0 || isResending}
                    className="w-full flex items-center justify-center gap-2 text-center text-xs font-semibold text-primary hover:text-primary-dark disabled:text-muted disabled:cursor-not-allowed transition"
                >
                    {isResending ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : cooldown > 0 ? (
                        t.auth.resendCodeIn.replace('{n}', String(cooldown))
                    ) : (
                        t.auth.resendCode
                    )}
                </button>
            </div>
        </div>
    );
}
