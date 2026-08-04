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
    /** 'md' is the classic compact card. 'lg' clamps to the viewport with a sticky header/footer and a scrollable body — use for long forms. */
    size?: 'md' | 'lg';
    /** Sticky footer content, only rendered when size="lg". */
    footer?: React.ReactNode;
    children: React.ReactNode;
    labelledBy: string;
}

export default function Modal({ open, onClose, title, description, icon, iconClassName, variant = 'center', size = 'md', footer, children, labelledBy }: ModalProps) {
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

    if (size === 'lg') {
        return (
            <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 backdrop-blur-sm p-0 md:p-4">
                <button type="button" aria-label="Close" onClick={onClose} className="absolute inset-0" />

                <div
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby={labelledBy}
                    className="relative flex h-[100dvh] w-full flex-col overflow-hidden border border-line bg-surface/95 backdrop-blur-md shadow-2xl md:h-auto md:max-h-[90dvh] md:w-[95vw] md:max-w-4xl md:rounded-3xl"
                >
                    <div className="flex flex-none items-center justify-between gap-3 border-b border-line px-4 py-4 md:px-6">
                        <div className={cn('flex items-center gap-3 min-w-0', !icon && 'pr-8')}>
                            {icon && (
                                <span className={cn('grid place-items-center h-11 w-11 rounded-2xl border shrink-0', iconClassName ?? 'bg-gold/15 border-gold/30 text-gold')}>
                                    {icon}
                                </span>
                            )}
                            <div className="min-w-0">
                                <h2 id={labelledBy} className="truncate text-base font-bold text-ink">{title}</h2>
                                {description && <p className="text-xs text-muted">{description}</p>}
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={onClose}
                            aria-label="Close"
                            className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-muted hover:text-ink hover:bg-surface-alt transition-colors"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    </div>

                    <div className="flex-1 overflow-y-auto p-4 md:p-6">{children}</div>

                    {footer && (
                        <div className="flex flex-none items-center justify-end gap-2 border-t border-line px-4 py-4 md:px-6">
                            {footer}
                        </div>
                    )}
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
