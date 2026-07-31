'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useAuthStore } from '@/store/useAuthStore';
import { useDictionary } from '@/store/useLanguageStore';
import { ArrowLeft, User, Phone, Mail, Lock, IdCard, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';

export default function SettingsPage() {
    const { user, updateProfile, changePassword } = useAuthStore();
    const { t } = useDictionary();

    const [fullName, setFullName] = useState(user?.name ?? '');
    const [phone, setPhone] = useState(user?.phone ?? '');
    const [nationalId, setNationalId] = useState(user?.nationalId ?? '');
    const [marketingEmails, setMarketingEmails] = useState(true);
    const [smsAlerts, setSmsAlerts] = useState(true);
    const [savedMessage, setSavedMessage] = useState<string | null>(null);
    const [saveError, setSaveError] = useState<string | null>(null);
    const [isSavingDetails, setIsSavingDetails] = useState(false);

    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [passwordError, setPasswordError] = useState<string | null>(null);
    const [passwordSaved, setPasswordSaved] = useState(false);
    const [isSavingPassword, setIsSavingPassword] = useState(false);

    if (!user) return null; // ProtectedRoute redirects before this renders

    const nationalIdDigits = nationalId.replace(/\D/g, '');
    const nationalIdValid = nationalIdDigits.length === 0 || nationalIdDigits.length === 13;

    const handleSaveDetails = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaveError(null);

        if (!nationalIdValid) {
            setSaveError(t.auth.nationalIdInvalid);
            return;
        }

        setIsSavingDetails(true);
        const result = await updateProfile({ name: fullName, phone, nationalId: nationalIdDigits });
        setIsSavingDetails(false);
        if (result.ok) {
            setSavedMessage(t.settings.savedMessage);
            setTimeout(() => setSavedMessage(null), 3000);
        } else {
            setSaveError(result.error ?? 'Failed to save your details.');
        }
    };

    const handleChangePassword = async (e: React.FormEvent) => {
        e.preventDefault();
        setPasswordError(null);
        setPasswordSaved(false);

        if (newPassword.length < 6) {
            setPasswordError(t.auth.passwordTooShort);
            return;
        }
        if (newPassword !== confirmPassword) {
            setPasswordError(t.auth.passwordMismatch);
            return;
        }

        setIsSavingPassword(true);
        const result = await changePassword(currentPassword, newPassword);
        setIsSavingPassword(false);
        if (result.ok) {
            setCurrentPassword('');
            setNewPassword('');
            setConfirmPassword('');
            setPasswordSaved(true);
            setTimeout(() => setPasswordSaved(false), 3000);
        } else {
            setPasswordError(result.error ?? t.settings.passwordChangeError);
        }
    };

    return (
        <main className="min-h-screen bg-surface text-ink p-4 sm:p-8 flex flex-col items-center">
            <div className="max-w-2xl w-full space-y-6">
                <div className="flex items-center gap-3 border-b border-line pb-4">
                    <Link
                        href="/profile"
                        className="flex items-center gap-1.5 text-xs font-semibold text-muted hover:text-ink transition"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        {t.profile.title}
                    </Link>
                    <span className="text-line">/</span>
                    <h1 className="text-sm font-bold text-ink">{t.settings.title}</h1>
                </div>

                {/* Account details */}
                <form onSubmit={handleSaveDetails} className="bg-surface-alt border border-line rounded-2xl p-6 space-y-4 shadow-xl">
                    <h2 className="text-sm font-bold text-ink">{t.settings.accountDetails}</h2>

                    {savedMessage && (
                        <div className="flex items-center gap-2 p-3 rounded-xl bg-success/10 border border-success/30 text-success text-xs">
                            <CheckCircle2 className="h-4 w-4 shrink-0" />
                            <span>{savedMessage}</span>
                        </div>
                    )}
                    {saveError && (
                        <div role="alert" className="flex items-center gap-2 p-3 rounded-xl bg-danger/10 border border-danger/30 text-danger text-xs">
                            <AlertCircle className="h-4 w-4 shrink-0" />
                            <span>{saveError}</span>
                        </div>
                    )}

                    <div className="space-y-1.5">
                        <label className="block text-xs font-semibold text-ink">{t.auth.email}</label>
                        <div className="relative">
                            <Mail className="h-4 w-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
                            <input
                                type="email"
                                value={user.email}
                                disabled
                                className="w-full rounded-xl border border-line bg-surface/60 pl-9 pr-3 py-2.5 text-sm text-muted cursor-not-allowed"
                            />
                        </div>
                        <p className="text-[10px] text-muted">{t.settings.emailLocked}</p>
                    </div>

                    <div className="space-y-1.5">
                        <label htmlFor="fullName" className="block text-xs font-semibold text-ink">{t.auth.fullName}</label>
                        <div className="relative">
                            <User className="h-4 w-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
                            <input
                                id="fullName"
                                type="text"
                                value={fullName}
                                onChange={(e) => setFullName(e.target.value)}
                                className="w-full rounded-xl border border-line bg-surface pl-9 pr-3 py-2.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                            />
                        </div>
                    </div>

                    <div className="space-y-1.5">
                        <label htmlFor="phone" className="block text-xs font-semibold text-ink">{t.auth.phone}</label>
                        <div className="relative">
                            <Phone className="h-4 w-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
                            <input
                                id="phone"
                                type="tel"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                className="w-full rounded-xl border border-line bg-surface pl-9 pr-3 py-2.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                            />
                        </div>
                    </div>

                    <div className="space-y-1.5">
                        <label htmlFor="nationalId" className="block text-xs font-semibold text-ink">{t.auth.nationalId}</label>
                        <div className="relative">
                            <IdCard className="h-4 w-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
                            <input
                                id="nationalId"
                                type="text"
                                inputMode="numeric"
                                value={nationalId}
                                onChange={(e) => setNationalId(e.target.value)}
                                aria-invalid={!nationalIdValid}
                                className={`w-full rounded-xl border bg-surface pl-9 pr-20 py-2.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-primary/30 ${
                                    nationalIdValid ? 'border-line focus:border-primary' : 'border-danger focus:border-danger'
                                }`}
                                placeholder="1-2345-67890-12-3"
                            />
                            <span
                                className={`absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-mono ${
                                    nationalIdValid ? 'text-muted' : 'text-danger'
                                }`}
                            >
                                {nationalIdDigits.length}/13
                            </span>
                        </div>
                        <p className={`text-[10px] ${nationalIdValid ? 'text-muted' : 'text-danger'}`}>
                            {nationalIdValid ? t.auth.nationalIdHint : t.auth.nationalIdInvalid}
                        </p>
                    </div>

                    <div className="space-y-2 pt-2 border-t border-line">
                        <span className="block text-xs font-semibold text-ink">{t.settings.emailPreferences}</span>
                        <label className="flex items-center justify-between text-xs text-muted">
                            {t.settings.marketingEmails}
                            <input
                                type="checkbox"
                                checked={marketingEmails}
                                onChange={(e) => setMarketingEmails(e.target.checked)}
                                className="h-4 w-4 rounded border-line accent-primary"
                            />
                        </label>
                        <label className="flex items-center justify-between text-xs text-muted">
                            {t.settings.smsAlerts}
                            <input
                                type="checkbox"
                                checked={smsAlerts}
                                onChange={(e) => setSmsAlerts(e.target.checked)}
                                className="h-4 w-4 rounded border-line accent-primary"
                            />
                        </label>
                    </div>

                    <button
                        type="submit"
                        disabled={isSavingDetails}
                        className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-primary hover:bg-primary-dark text-white text-sm font-bold transition"
                    >
                        {isSavingDetails ? <Loader2 className="h-4 w-4 animate-spin" /> : t.settings.saveChanges}
                    </button>
                </form>

                {/* Security */}
                <form onSubmit={handleChangePassword} className="bg-surface-alt border border-line rounded-2xl p-6 space-y-4 shadow-xl">
                    <h2 className="text-sm font-bold text-ink">{t.settings.security}</h2>

                    {passwordError && (
                        <div role="alert" className="flex items-center gap-2 p-3 rounded-xl bg-danger/10 border border-danger/30 text-danger text-xs">
                            <AlertCircle className="h-4 w-4 shrink-0" />
                            <span>{passwordError}</span>
                        </div>
                    )}
                    {passwordSaved && (
                        <div className="flex items-center gap-2 p-3 rounded-xl bg-success/10 border border-success/30 text-success text-xs">
                            <CheckCircle2 className="h-4 w-4 shrink-0" />
                            <span>{t.settings.passwordChanged}</span>
                        </div>
                    )}

                    <div className="space-y-1.5">
                        <label htmlFor="currentPassword" className="block text-xs font-semibold text-ink">{t.settings.currentPassword}</label>
                        <div className="relative">
                            <Lock className="h-4 w-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
                            <input
                                id="currentPassword"
                                type="password"
                                required
                                autoComplete="current-password"
                                value={currentPassword}
                                onChange={(e) => setCurrentPassword(e.target.value)}
                                className="w-full rounded-xl border border-line bg-surface pl-9 pr-3 py-2.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                                placeholder="••••••••"
                            />
                        </div>
                    </div>

                    <div className="space-y-1.5">
                        <label htmlFor="newPassword" className="block text-xs font-semibold text-ink">{t.settings.newPassword}</label>
                        <div className="relative">
                            <Lock className="h-4 w-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
                            <input
                                id="newPassword"
                                type="password"
                                minLength={6}
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                className="w-full rounded-xl border border-line bg-surface pl-9 pr-3 py-2.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                                placeholder="••••••••"
                            />
                        </div>
                    </div>

                    <div className="space-y-1.5">
                        <label htmlFor="confirmNewPassword" className="block text-xs font-semibold text-ink">{t.auth.confirmPassword}</label>
                        <div className="relative">
                            <Lock className="h-4 w-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
                            <input
                                id="confirmNewPassword"
                                type="password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                className="w-full rounded-xl border border-line bg-surface pl-9 pr-3 py-2.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                                placeholder="••••••••"
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={isSavingPassword}
                        className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-primary hover:bg-primary-dark text-white text-sm font-bold transition"
                    >
                        {isSavingPassword ? <Loader2 className="h-4 w-4 animate-spin" /> : t.settings.changePassword}
                    </button>
                </form>
            </div>
        </main>
    );
}
