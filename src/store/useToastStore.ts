import { create } from 'zustand';

export type ToastVariant = 'success' | 'error' | 'info';

export interface ToastItem {
    id: string;
    variant: ToastVariant;
    message: string;
}

interface ToastState {
    toasts: ToastItem[];
    show: (variant: ToastVariant, message: string) => void;
    dismiss: (id: string) => void;
}

const AUTO_DISMISS_MS = 4000;

export const useToastStore = create<ToastState>()((set, get) => ({
    toasts: [],
    show: (variant, message) => {
        const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
        set((s) => ({ toasts: [...s.toasts, { id, variant, message }] }));
        setTimeout(() => get().dismiss(id), AUTO_DISMISS_MS);
    },
    dismiss: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));

/** Fire-and-forget toast helpers, callable from anywhere (event handlers, non-component code) —
 *  no hook subscription needed at the call site. Mirrors the common `toast.success(...)` API. */
export const toast = {
    success: (message: string) => useToastStore.getState().show('success', message),
    error: (message: string) => useToastStore.getState().show('error', message),
    info: (message: string) => useToastStore.getState().show('info', message),
};
