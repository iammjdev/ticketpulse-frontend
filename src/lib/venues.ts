export interface SeatZone {
    id: string;
    name: string;
    type: 'STANDING' | 'SEATED';
    color: string;
    price: number;
    rows?: string[]; // e.g. ['A', 'B', 'C', 'D']
    seatsPerRow?: number; // e.g. 16
    capacity?: number;
}

export interface VenueLayout {
    id: string;
    name: string;
    type: 'STADIUM' | 'ARENA' | 'THEATER';
    stageLabel: string;
    zones: SeatZone[];
}

export const VENUES: Record<string, VenueLayout> = {
    'rajamangala-stadium': {
        id: 'rajamangala-stadium',
        name: 'Rajamangala National Stadium',
        type: 'STADIUM',
        stageLabel: 'Main Stage',
        zones: [
            { id: 'vip-standing', name: 'VIP Standing A/B', type: 'STANDING', color: '#7c3aed', price: 9800, capacity: 400 },
            { id: 'cat1-west', name: 'CAT 1 West Seated', type: 'SEATED', color: '#4f39f6', price: 6500, rows: ['A', 'B', 'C', 'D'], seatsPerRow: 16 },
            { id: 'cat1-east', name: 'CAT 1 East Seated', type: 'SEATED', color: '#4f39f6', price: 6500, rows: ['A', 'B', 'C', 'D'], seatsPerRow: 16 },
            { id: 'cat2-upper', name: 'CAT 2 Upper Balcony', type: 'SEATED', color: '#f2a93b', price: 3500, rows: ['A', 'B', 'C', 'D', 'E', 'F'], seatsPerRow: 20 },
        ],
    },
    'impact-arena': {
        id: 'impact-arena',
        name: 'Impact Arena, Muang Thong Thani',
        type: 'ARENA',
        stageLabel: 'Stage',
        zones: [
            { id: 'floor-vip', name: 'Stage Front VIP Floor', type: 'STANDING', color: '#ff2d78', price: 8500, capacity: 300 },
            { id: 'cat1-wings', name: 'CAT 1 Tiered Wings', type: 'SEATED', color: '#4f39f6', price: 5500, rows: ['A', 'B', 'C'], seatsPerRow: 14 },
            { id: 'cat2-upper', name: 'CAT 2 Upper Tier', type: 'SEATED', color: '#f2a93b', price: 2800, rows: ['A', 'B', 'C', 'D'], seatsPerRow: 18 },
        ],
    },
    'siam-pic-ganesha': {
        id: 'siam-pic-ganesha',
        name: 'Siam Pic-Ganesha Theater',
        type: 'THEATER',
        stageLabel: 'Stage',
        zones: [
            { id: 'grand-tier', name: 'Grand Tier Center', type: 'SEATED', color: '#7c3aed', price: 4500, rows: ['A', 'B', 'C', 'D', 'E'], seatsPerRow: 12 },
            {
                id: 'balcony',
                name: 'Balcony Rows A-M',
                type: 'SEATED',
                color: '#f2a93b',
                price: 2500,
                rows: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M'],
                seatsPerRow: 10,
            },
        ],
    },
};

export function getVenue(venueId: string): VenueLayout | undefined {
    return VENUES[venueId];
}
