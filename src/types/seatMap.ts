export type SeatStatus = 'AVAILABLE' | 'HELD' | 'SOLD' | 'SELECTED';

/** Mirrors the Go backend's domain.Seat — GET /api/v1/events/:id/seats. `status` is computed
 * server-side from Redis (AVAILABLE/HELD/SOLD); the client overlays SELECTED locally, it is
 * never sent or received over the wire. */
export interface Seat {
    id: string;
    zone_id: string;
    event_id: string;
    row_label: string;
    seat_number: number;
    position_x: number;
    position_y: number;
    status: SeatStatus;
}

/** World-space canvas the seat map is laid out in — both CanvasSeatMap (rendering) and the
 * admin layout generator (coordinate generation) share this so a saved layout renders where
 * it was designed. */
export const SEAT_MAP_WORLD_WIDTH = 1000;
export const SEAT_MAP_WORLD_HEIGHT = 620;
