'use client';

import React, { useState } from 'react';
import { IdCard, ShieldAlert, AlertCircle, Loader2, X } from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';

interface IdentityVerificationModalProps {
    open: boolean;
    onClose: () => void;
    /** Called after the national ID is saved — retry the reservation without losing seat selection. */
    onVerified: () => void;
}

/** Progressive identity verification: shown when a reservation is blocked because the
 * event requires a national ID / passport on file and the user hasn't provided one yet. */
export default function IdentityVerificationModal({ open, onClose, onVerified }: IdentityVerificationModalProps) {
    const updateProfile = useAuthStore((s) => s.updateProfile);

    const [nationalId, setNationalId] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    if (!open) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);

        const digits = nationalId.replace(/\D/g, '');
        if (digits.length !== 13) {
            setError('National ID must be exactly 13 numeric digits.');
            return;
        }

        setIsSubmitting(true);
        const result = await updateProfile({ nationalId: digits });
        setIsSubmitting(false);

        if (result.ok) {
            setNationalId('');
            onVerified();
        } else {
            setError(result.error ?? 'Failed to save your ID. Please try again.');
        }
    };

    return (
        <div className="fixed inset-0 z-[60] grid place-items-center p-4">
            <button
                type="button"
                aria-label="Close"
                onClick={onClose}
                className="absolute inset-0 bg-ink/60 backdrop-blur-sm"
            />

            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="id-verification-title"
                className="relative w-full max-w-md rounded-3xl border border-line bg-surface/90 backdrop-blur-md shadow-2xl p-6 sm:p-8 space-y-5"
            >
                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close"
                    className="absolute right-4 top-4 grid place-items-center h-8 w-8 rounded-full text-muted hover:text-ink hover:bg-surface-alt transition-colors"
                >
                    <X className="h-4 w-4" />
                </button>

                <div className="flex items-center gap-3">
                    <span className="grid place-items-center h-11 w-11 rounded-2xl bg-gold/15 border border-gold/30 text-gold shrink-0">
                        <ShieldAlert className="h-5 w-5" />
                    </span>
                    <div>
                        <h2 id="id-verification-title" className="text-base font-bold text-ink">
                            Identity Verification Required
                        </h2>
                        <p className="text-xs text-muted">This event requires an ID on file before booking.</p>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    {error && (
                        <div role="alert" className="flex items-center gap-2 p-3 rounded-xl bg-danger/10 border border-danger/30 text-danger text-xs">
                            <AlertCircle className="h-4 w-4 shrink-0" />
                            <span>{error}</span>
                        </div>
                    )}

                    <div className="space-y-1.5">
                        <label htmlFor="modal-national-id" className="block text-xs font-semibold text-ink">
                            Thai National ID / Passport Number
                        </label>
                        <div className="relative">
                            <IdCard className="h-4 w-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
                            <input
                                id="modal-national-id"
                                type="text"
                                required
                                autoFocus
                                value={nationalId}
                                onChange={(e) => setNationalId(e.target.value)}
                                className="w-full rounded-xl border border-line bg-surface pl-9 pr-3 py-2.5 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                                placeholder="1-2345-67890-12-3"
                            />
                        </div>
                        <p className="text-[10px] text-muted">Used for gate check-in only. You can update this later in Settings.</p>
                    </div>

                    <div className="flex items-center gap-3 pt-1">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 py-3 rounded-xl border border-line text-sm font-semibold text-ink hover:bg-surface-alt transition"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-accent to-primary text-white text-sm font-bold shadow-lg shadow-accent/30 hover:opacity-90 transition"
                        >
                            {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Verify & Continue'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
