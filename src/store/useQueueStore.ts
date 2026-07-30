import { create } from 'zustand';

export type QueueStatus = 'IDLE' | 'WAITING' | 'READY' | 'RESERVED' | 'SOLD_OUT' | 'ERROR';

interface QueueState {
    eventId: string;
    zoneId: string;
    userId: string;
    queuePosition: number | null;
    status: QueueStatus;
    orderId: string | null;
    errorMessage: string | null;

    // Actions
    setIdentity: (eventId: string, zoneId: string, userId: string) => void;
    setQueuePosition: (position: number) => void;
    setStatus: (status: QueueStatus) => void;
    setReservationSuccess: (orderId: string) => void;
    setError: (message: string) => void;
    reset: () => void;
}

export const useQueueStore = create<QueueState>((set) => ({
    eventId: '11111111-1111-1111-1111-111111111111',
    zoneId: '22222222-2222-2222-2222-222222222222',
    userId: '',
    queuePosition: null,
    status: 'IDLE',
    orderId: null,
    errorMessage: null,

    setIdentity: (eventId, zoneId, userId) => set({ eventId, zoneId, userId }),
    setQueuePosition: (position) =>
        set(() => {
            // Guard Check: Reset queue status to IDLE if position is invalid or <= 0
            if (position <= 0) {
                return { queuePosition: null, status: 'IDLE' };
            }
            return {
                queuePosition: position,
                status: position === 1 ? 'READY' : 'WAITING',
            };
        }),
    setStatus: (status) => set({ status }),
    setReservationSuccess: (orderId) =>
        set({ orderId, status: 'RESERVED', queuePosition: null }),
    setError: (message) => set({ errorMessage: message, status: 'ERROR' }),
    reset: () =>
        set({
            queuePosition: null,
            status: 'IDLE',
            orderId: null,
            errorMessage: null,
        }),
}));