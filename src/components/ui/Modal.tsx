import React from 'react';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ModalProps {
    open: boolean;
    onClose: () => void;
    title: React.ReactNode;
    description?: React.ReactNode;
    icon?: React.ReactNode;
    /** Overrides the icon badge's color classes (default: gold). */
    iconClassName?: string;
    /** 'center' for a dialog card, 'drawer' for a right-side sliding panel. */
    variant?: 'center' | 'drawer';
    children: React.ReactNode;
    labelledBy: string;
}

export default function Modal({ open, onClose, title, description, icon, iconClassName, variant = 'center', children, labelledBy }: ModalProps) {
    if (!open) return null;

    if (variant === 'drawer') {
        return (
            <div className="fixed inset-0 z-50 flex justify-end">
                <button type="button" aria-label="Close" onClick={onClose} className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby={labelledBy}
                    className="relative w-full max-w-lg h-full bg-surface border-l border-line shadow-2xl flex flex-col"
                >
                    <div className="flex items-center justify-between px-6 py-4 border-b border-line">
                        <h2 id={labelledBy} className="text-sm font-bold text-ink">{title}</h2>
                        <button type="button" onClick={onClose} aria-label="Close" className="p-1.5 rounded-lg text-muted hover:text-ink hover:bg-surface-alt transition">
                            <X className="w-4 h-4" />
                        </button>
                    </div>
                    {children}
                </div>
            </div>
        );
    }

    return (
        <div className="fixed inset-0 z-[60] grid place-items-center p-4">
            <button type="button" aria-label="Close" onClick={onClose} className="absolute inset-0 bg-ink/60 backdrop-blur-sm" />

            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby={labelledBy}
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

                <div className={cn('flex items-center gap-3', !icon && 'pr-8')}>
                    {icon && (
                        <span className={cn('grid place-items-center h-11 w-11 rounded-2xl border shrink-0', iconClassName ?? 'bg-gold/15 border-gold/30 text-gold')}>
                            {icon}
                        </span>
                    )}
                    <div>
                        <h2 id={labelledBy} className="text-base font-bold text-ink">{title}</h2>
                        {description && <p className="text-xs text-muted">{description}</p>}
                    </div>
                </div>

                {children}
            </div>
        </div>
    );
}
