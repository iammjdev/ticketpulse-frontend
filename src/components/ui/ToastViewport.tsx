'use client';

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToastStore, type ToastVariant } from '@/store/useToastStore';

const VARIANT_ICON: Record<ToastVariant, React.ReactNode> = {
    success: <CheckCircle2 className="h-4 w-4 text-success shrink-0" />,
    error: <AlertCircle className="h-4 w-4 text-danger shrink-0" />,
    info: <Info className="h-4 w-4 text-primary shrink-0" />,
};

const VARIANT_BORDER: Record<ToastVariant, string> = {
    success: 'border-success/30',
    error: 'border-danger/30',
    info: 'border-primary/30',
};

/** Portaled toast stack, top-right, for global CRUD feedback across admin pages. Mount once
 *  (e.g. in the admin layout) — every `toast.success/error/info(...)` call anywhere renders here. */
export default function ToastViewport() {
    const toasts = useToastStore((s) => s.toasts);
    const dismiss = useToastStore((s) => s.dismiss);
    const [mounted, setMounted] = useState(false);

    useEffect(() => setMounted(true), []);
    if (!mounted) return null;

    return createPortal(
        <div className="fixed bottom-6 right-6 z-[9999] flex flex-col-reverse gap-3 w-80 max-w-[calc(100vw-2rem)] pointer-events-none">
            {toasts.map((t) => (
                <div
                    key={t.id}
                    role="alert"
                    className={cn(
                        'flex items-start gap-2.5 rounded-xl border bg-surface/95 backdrop-blur-xl shadow-2xl shadow-ink/10 px-3.5 py-3 text-xs font-semibold text-ink pointer-events-auto tp-toast-enter',
                        VARIANT_BORDER[t.variant]
                    )}
                >
                    {VARIANT_ICON[t.variant]}
                    <span className="flex-1 leading-snug">{t.message}</span>
                    <button
                        type="button"
                        onClick={() => dismiss(t.id)}
                        aria-label="Dismiss"
                        className="shrink-0 text-muted hover:text-ink transition"
                    >
                        <X className="h-3.5 w-3.5" />
                    </button>
                </div>
            ))}
        </div>,
        document.body
    );
}
