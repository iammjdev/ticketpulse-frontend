'use client';

import React, { useEffect, useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';

interface DangerConfirmationModalProps {
    open: boolean;
    onClose: () => void;
    onConfirm: () => Promise<void> | void;
    title: string;
    impact: string;
    /** Exact string the admin must type to enable the confirm button, e.g. "FLUSH-CACHE". */
    confirmCode: string;
    /** Label template containing a literal `{code}` placeholder, e.g. "Type {code} to confirm". */
    typeToConfirmTemplate: string;
    placeholder: string;
    confirmLabel: string;
    cancelLabel: string;
    isLoading?: boolean;
}

/** Generic 2-step confirmation gate for irreversible admin actions — the confirm button stays
 *  disabled until the admin types an exact, action-specific code, so a stray click can never
 *  trigger something destructive. Reused by every Danger Zone action. */
export default function DangerConfirmationModal({
    open,
    onClose,
    onConfirm,
    title,
    impact,
    confirmCode,
    typeToConfirmTemplate,
    placeholder,
    confirmLabel,
    cancelLabel,
    isLoading = false,
}: DangerConfirmationModalProps) {
    const [input, setInput] = useState('');

    useEffect(() => {
        if (!open) setInput('');
    }, [open]);

    const matches = input === confirmCode;

    const handleClose = () => {
        if (isLoading) return;
        onClose();
    };

    if (!open) return null;

    return (
        <Modal
            open={open}
            onClose={handleClose}
            labelledBy="danger-confirm-title"
            title={title}
            icon={<AlertTriangle className="h-5 w-5" />}
            iconClassName="bg-danger/15 border-danger/30 text-danger"
        >
            <div className="space-y-4">
                <div className="rounded-xl border border-danger/30 bg-danger/10 p-3 text-xs text-danger leading-relaxed">{impact}</div>

                <div>
                    <label htmlFor="danger-confirm-input" className="block text-[11px] font-semibold text-ink mb-1.5">
                        {typeToConfirmTemplate.replace('{code}', confirmCode)}
                    </label>
                    <input
                        id="danger-confirm-input"
                        autoFocus
                        autoComplete="off"
                        spellCheck={false}
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder={placeholder}
                        disabled={isLoading}
                        className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-sm font-mono text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-danger/30 focus:border-danger disabled:opacity-50"
                    />
                </div>

                <div className="flex items-center justify-end gap-2 pt-1">
                    <Button variant="secondary" onClick={handleClose} disabled={isLoading}>
                        {cancelLabel}
                    </Button>
                    <Button variant="danger" onClick={() => onConfirm()} disabled={!matches || isLoading} isLoading={isLoading}>
                        {confirmLabel}
                    </Button>
                </div>
            </div>
        </Modal>
    );
}
