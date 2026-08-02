import { create } from 'zustand';
import type { Seat } from '@/types/seatMap';

export const MAX_SEATS_PER_ORDER = 4;

interface PanOffset {
    x: number;
    y: number;
}

interface SeatMapState {
    selectedSeats: Seat[];
    hoveredSeat: Seat | null;
    zoomLevel: number;
    panOffset: PanOffset;

    toggleSeatSelection: (seat: Seat) => void;
    clearSelection: () => void;
    setHoveredSeat: (seat: Seat | null) => void;
    setZoom: (zoom: number) => void;
    setPanOffset: (offset: PanOffset) => void;
}

export const useSeatMapStore = create<SeatMapState>((set) => ({
    selectedSeats: [],
    hoveredSeat: null,
    zoomLevel: 1,
    panOffset: { x: 0, y: 0 },

    toggleSeatSelection: (seat) =>
        set((state) => {
            const alreadySelected = state.selectedSeats.some((s) => s.id === seat.id);
            if (alreadySelected) {
                return { selectedSeats: state.selectedSeats.filter((s) => s.id !== seat.id) };
            }
            if (seat.status !== 'AVAILABLE' || state.selectedSeats.length >= MAX_SEATS_PER_ORDER) {
                return state;
            }
            return { selectedSeats: [...state.selectedSeats, { ...seat, status: 'SELECTED' }] };
        }),

    clearSelection: () => set({ selectedSeats: [] }),
    setHoveredSeat: (seat) => set({ hoveredSeat: seat }),
    setZoom: (zoom) => set({ zoomLevel: Math.min(3, Math.max(0.5, zoom)) }),
    setPanOffset: (offset) => set({ panOffset: offset }),
}));
