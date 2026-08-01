'use client';

import React, { useState } from 'react';
import { IdCard, ShieldAlert, AlertCircle } from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';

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
        <Modal
            open={open}
            onClose={onClose}
            labelledBy="id-verification-title"
            title="Identity Verification Required"
            description="This event requires an ID on file before booking."
            icon={<ShieldAlert className="h-5 w-5" />}
        >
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
                    <Input
                        id="modal-national-id"
                        type="text"
                        required
                        autoFocus
                        value={nationalId}
                        onChange={(e) => setNationalId(e.target.value)}
                        placeholder="1-2345-67890-12-3"
                        icon={<IdCard />}
                    />
                    <p className="text-[10px] text-muted">Used for gate check-in only. You can update this later in Settings.</p>
                </div>

                <div className="flex items-center gap-3 pt-1">
                    <Button type="button" variant="secondary" onClick={onClose} className="flex-1">
                        Cancel
                    </Button>
                    <Button type="submit" isLoading={isSubmitting} className="flex-1">
                        {isSubmitting ? null : 'Verify & Continue'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}
