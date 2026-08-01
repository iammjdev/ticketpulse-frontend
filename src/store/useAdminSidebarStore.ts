import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AdminSidebarState {
    collapsed: boolean;
    toggle: () => void;
    setCollapsed: (collapsed: boolean) => void;
}

export const useAdminSidebarStore = create<AdminSidebarState>()(
    persist(
        (set) => ({
            collapsed: false,
            toggle: () => set((s) => ({ collapsed: !s.collapsed })),
            setCollapsed: (collapsed) => set({ collapsed }),
        }),
        { name: 'tp-admin-sidebar' }
    )
);
