import { create } from 'zustand';

export interface Seat {
    id: string;          // e.g. "A-12"
    zoneId: string;      // e.g. "VIP-A"
    row: string;         // e.g. "A"
    number: number;      // e.g. 12
    price: number;       // e.g. 6500
    status: 'AVAILABLE' | 'HELD' | 'BOOKED' | 'SELECTED';
}

interface SeatState {
    selectedZoneId: string | null;
    selectedSeats: Seat[];
    maxSeatsAllowed: number;

    // Actions
    setSelectedZone: (zoneId: string) => void;
    toggleSeatSelection: (seat: Seat) => void;
    clearSelection: () => void;
}

export const useSeatStore = create<SeatState>((set) => ({
    selectedZoneId: 'VIP-A',
    selectedSeats: [],
    maxSeatsAllowed: 4,

    setSelectedZone: (zoneId) => set({ selectedZoneId: zoneId, selectedSeats: [] }),

    toggleSeatSelection: (seat) => set((state) => {
        const isAlreadySelected = state.selectedSeats.some((s) => s.id === seat.id);

        if (isAlreadySelected) {
            return {
                selectedSeats: state.selectedSeats.filter((s) => s.id !== seat.id),
            };
        }

        if (state.selectedSeats.length >= state.maxSeatsAllowed) {
            alert(`You can only select a maximum of ${state.maxSeatsAllowed} tickets per order.`);
            return state;
        }

        return {
            selectedSeats: [...state.selectedSeats, { ...seat, status: 'SELECTED' }],
        };
    }),

    clearSelection: () => set({ selectedSeats: [] }),
}));