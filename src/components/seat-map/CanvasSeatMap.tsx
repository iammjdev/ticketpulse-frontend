'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { formatTHB } from '@/lib/events';
import { SEAT_MAP_WORLD_HEIGHT, SEAT_MAP_WORLD_WIDTH, type Seat } from '@/types/seatMap';

const SEAT_RADIUS = 9;
const HIT_RADIUS = SEAT_RADIUS + 4;
const DRAG_THRESHOLD_PX = 4;
const MIN_ZOOM = 0.5;
const MAX_ZOOM = 3;

interface PanOffset {
    x: number;
    y: number;
}

interface CanvasSeatMapProps {
    seats: Seat[];
    /** zone_id -> ticket price, used for the hover tooltip. */
    zonePriceById: Record<string, number>;
    selectedSeatIds: ReadonlySet<string>;
    /** Only called for seats a click may legally act on (AVAILABLE or already-selected). */
    onSeatClick: (seat: Seat) => void;
    onHoverChange?: (seat: Seat | null) => void;
    /** Reports the committed zoom/pan once a gesture ends — wire to a store if you need it
     * to persist or drive external controls. Not required for the canvas to function. */
    onViewChange?: (view: { zoom: number; pan: PanOffset }) => void;
    stageLabel?: string;
    /** World-space position of the stage indicator. Defaults to top-center — pass the
     * AI-detected stage anchor when previewing a generated layout so seats visibly fan out
     * from where the vision model actually found the stage. */
    stageAnchor?: { x: number; y: number };
    /** Per-zone fill color (zone_id -> hex), used for AVAILABLE seats only — HELD/SOLD/SELECTED
     * always use the fixed status colors. Falls back to the theme's default available color
     * when a seat's zone isn't in the map (the normal case for real, non-preview seat maps). */
    zoneColorById?: Record<string, string>;
    height?: number;
    className?: string;
}

interface ResolvedColors {
    available: string;
    selected: string;
    held: string;
    sold: string;
    ink: string;
    muted: string;
    surface: string;
}

function readThemeColors(): ResolvedColors {
    if (typeof window === 'undefined') {
        return { available: '#7c3aed', selected: '#f2a93b', held: '#f59e0b', sold: '#27272a', ink: '#f4f4f5', muted: '#a1a1aa', surface: '#121215' };
    }
    const style = getComputedStyle(document.documentElement);
    const read = (name: string, fallback: string) => style.getPropertyValue(name).trim() || fallback;
    return {
        available: read('--tp-accent-purple', '#7c3aed'),
        selected: read('--tp-gold', '#f2a93b'),
        held: read('--tp-warning', '#f59e0b'),
        sold: read('--tp-border', '#27272a'),
        ink: read('--tp-text-primary', '#f4f4f5'),
        muted: read('--tp-text-secondary', '#a1a1aa'),
        surface: read('--tp-surface', '#121215'),
    };
}

function seatColor(status: Seat['status'], colors: ResolvedColors): string {
    switch (status) {
        case 'SELECTED':
            return colors.selected;
        case 'HELD':
            return colors.held;
        case 'SOLD':
            return colors.sold;
        default:
            return colors.available;
    }
}

/** GPU-composited HTML5 Canvas seat map: drag to pan, wheel to zoom, click to select. Pan/zoom
 * live in refs and redraw imperatively (no React state in the hot path) so dragging stays at
 * display refresh rate regardless of seat count. */
export default function CanvasSeatMap({
    seats,
    zonePriceById,
    selectedSeatIds,
    onSeatClick,
    onHoverChange,
    onViewChange,
    stageLabel = 'Main Stage',
    stageAnchor,
    zoneColorById,
    height = 480,
    className,
}: CanvasSeatMapProps) {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const containerRef = useRef<HTMLDivElement | null>(null);

    const zoomRef = useRef(1);
    const panRef = useRef<PanOffset>({ x: 0, y: 0 });
    const baseScaleRef = useRef(1);
    const cssSizeRef = useRef({ width: 0, height });
    const colorsRef = useRef<ResolvedColors>(readThemeColors());

    const isDraggingRef = useRef(false);
    const dragMovedRef = useRef(false);
    const dragStartRef = useRef({ x: 0, y: 0 });
    const panStartRef = useRef<PanOffset>({ x: 0, y: 0 });

    const [hoverState, setHoverState] = useState<{ seat: Seat; x: number; y: number } | null>(null);

    // Status/selection resolved once per render so the draw loop doesn't need React state.
    const resolvedSeats = useMemo(
        () => seats.map((seat) => (selectedSeatIds.has(seat.id) ? { ...seat, status: 'SELECTED' as const } : seat)),
        [seats, selectedSeatIds]
    );

    const toScreen = useCallback((worldX: number, worldY: number) => {
        const scale = baseScaleRef.current * zoomRef.current;
        const { width, height: cssHeight } = cssSizeRef.current;
        const centerX = width / 2;
        const centerY = cssHeight / 2;
        return {
            x: centerX + (worldX - SEAT_MAP_WORLD_WIDTH / 2 + panRef.current.x) * scale,
            y: centerY + (worldY - SEAT_MAP_WORLD_HEIGHT / 2 + panRef.current.y) * scale,
        };
    }, []);

    const toWorld = useCallback((screenX: number, screenY: number) => {
        const scale = baseScaleRef.current * zoomRef.current;
        const { width, height: cssHeight } = cssSizeRef.current;
        const centerX = width / 2;
        const centerY = cssHeight / 2;
        return {
            x: (screenX - centerX) / scale + SEAT_MAP_WORLD_WIDTH / 2 - panRef.current.x,
            y: (screenY - centerY) / scale + SEAT_MAP_WORLD_HEIGHT / 2 - panRef.current.y,
        };
    }, []);

    const draw = useCallback(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const dpr = window.devicePixelRatio || 1;
        const { width, height: cssHeight } = cssSizeRef.current;
        const colors = colorsRef.current;

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, width, cssHeight);

        // Stage indicator — defaults to fixed top-center world space, or the AI-detected anchor.
        const stage = toScreen(stageAnchor?.x ?? SEAT_MAP_WORLD_WIDTH / 2, stageAnchor?.y ?? 24);
        const scale = baseScaleRef.current * zoomRef.current;
        const stageW = 260 * scale;
        const stageH = 30 * scale;
        ctx.fillStyle = colors.available;
        ctx.globalAlpha = 0.85;
        const radius = Math.min(14, stageH / 2);
        ctx.beginPath();
        ctx.roundRect(stage.x - stageW / 2, stage.y - stageH / 2, stageW, stageH, radius);
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#fff';
        ctx.font = `700 ${Math.max(9, 11 * scale)}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`★ ${stageLabel.toUpperCase()} ★`, stage.x, stage.y + 1);

        const seatScreenRadius = Math.max(2, SEAT_RADIUS * scale);
        for (const seat of resolvedSeats) {
            const p = toScreen(seat.position_x, seat.position_y);
            if (p.x < -20 || p.x > width + 20 || p.y < -20 || p.y > cssHeight + 20) continue;

            const zoneColor = seat.status === 'AVAILABLE' ? zoneColorById?.[seat.zone_id] : undefined;
            ctx.beginPath();
            ctx.arc(p.x, p.y, seatScreenRadius, 0, Math.PI * 2);
            ctx.fillStyle = zoneColor ?? seatColor(seat.status, colors);
            ctx.fill();

            if (seat.status === 'SELECTED') {
                ctx.lineWidth = Math.max(1, 1.5 * scale);
                ctx.strokeStyle = colors.ink;
                ctx.stroke();
            }

            if (scale > 1.1) {
                ctx.fillStyle = seat.status === 'AVAILABLE' || seat.status === 'SELECTED' ? '#fff' : colors.ink;
                ctx.font = `600 ${Math.max(6, 7 * scale)}px monospace`;
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(String(seat.seat_number), p.x, p.y + 0.5);
            }
        }
    }, [resolvedSeats, stageLabel, stageAnchor, zoneColorById, toScreen]);

    // Resize + DPR-aware canvas sizing.
    useEffect(() => {
        const container = containerRef.current;
        const canvas = canvasRef.current;
        if (!container || !canvas) return;

        const resize = () => {
            const rect = container.getBoundingClientRect();
            const dpr = window.devicePixelRatio || 1;
            cssSizeRef.current = { width: rect.width, height };
            canvas.width = rect.width * dpr;
            canvas.height = height * dpr;
            canvas.style.width = `${rect.width}px`;
            canvas.style.height = `${height}px`;
            baseScaleRef.current = Math.min(rect.width / SEAT_MAP_WORLD_WIDTH, height / SEAT_MAP_WORLD_HEIGHT) * 0.92;
            draw();
        };

        resize();
        const observer = new ResizeObserver(resize);
        observer.observe(container);
        return () => observer.disconnect();
    }, [draw, height]);

    // Redraw whenever seat/selection data changes.
    useEffect(() => {
        draw();
    }, [draw]);

    // Recolor + redraw on theme toggle (data-theme attribute flip).
    useEffect(() => {
        const observer = new MutationObserver(() => {
            colorsRef.current = readThemeColors();
            draw();
        });
        observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
        return () => observer.disconnect();
    }, [draw]);

    const seatAtScreenPoint = useCallback(
        (screenX: number, screenY: number): Seat | null => {
            const world = toWorld(screenX, screenY);
            const scale = baseScaleRef.current * zoomRef.current;
            const hitRadiusWorld = HIT_RADIUS / scale;
            let closest: Seat | null = null;
            let closestDist = hitRadiusWorld;
            for (const seat of resolvedSeats) {
                const dx = seat.position_x - world.x;
                const dy = seat.position_y - world.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist <= closestDist) {
                    closest = seat;
                    closestDist = dist;
                }
            }
            return closest;
        },
        [resolvedSeats, toWorld]
    );

    const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
        (e.target as HTMLCanvasElement).setPointerCapture(e.pointerId);
        isDraggingRef.current = true;
        dragMovedRef.current = false;
        dragStartRef.current = { x: e.clientX, y: e.clientY };
        panStartRef.current = { ...panRef.current };
    };

    const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
        const rect = canvasRef.current?.getBoundingClientRect();
        if (!rect) return;
        const localX = e.clientX - rect.left;
        const localY = e.clientY - rect.top;

        if (isDraggingRef.current) {
            const dx = e.clientX - dragStartRef.current.x;
            const dy = e.clientY - dragStartRef.current.y;
            if (Math.abs(dx) > DRAG_THRESHOLD_PX || Math.abs(dy) > DRAG_THRESHOLD_PX) {
                dragMovedRef.current = true;
                const scale = baseScaleRef.current * zoomRef.current;
                panRef.current = { x: panStartRef.current.x + dx / scale, y: panStartRef.current.y + dy / scale };
                draw();
                if (hoverState) setHoverState(null);
            }
            return;
        }

        const seat = seatAtScreenPoint(localX, localY);
        if (seat) {
            setHoverState({ seat, x: localX, y: localY });
            onHoverChange?.(seat);
        } else if (hoverState) {
            setHoverState(null);
            onHoverChange?.(null);
        }
    };

    const endDrag = () => {
        if (isDraggingRef.current && dragMovedRef.current) {
            onViewChange?.({ zoom: zoomRef.current, pan: { ...panRef.current } });
        }
        isDraggingRef.current = false;
    };

    const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
        const rect = canvasRef.current?.getBoundingClientRect();
        const wasDrag = dragMovedRef.current;
        endDrag();

        if (!wasDrag && rect) {
            const seat = seatAtScreenPoint(e.clientX - rect.left, e.clientY - rect.top);
            if (seat && (seat.status === 'AVAILABLE' || seat.status === 'SELECTED')) {
                onSeatClick(seat);
            }
        }
    };

    const handlePointerLeave = () => {
        endDrag();
        if (hoverState) {
            setHoverState(null);
            onHoverChange?.(null);
        }
    };

    const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
        e.preventDefault();
        const next = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, zoomRef.current * (e.deltaY < 0 ? 1.1 : 0.9)));
        zoomRef.current = next;
        draw();
        onViewChange?.({ zoom: next, pan: { ...panRef.current } });
    };

    const hoverPrice = hoverState ? zonePriceById[hoverState.seat.zone_id] : undefined;

    return (
        <div ref={containerRef} className={className} style={{ position: 'relative', height }}>
            <canvas
                ref={canvasRef}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerLeave={handlePointerLeave}
                onWheel={handleWheel}
                className="rounded-2xl border border-line bg-surface cursor-grab active:cursor-grabbing touch-none"
            />
            {hoverState && (
                <div
                    className="pointer-events-none absolute z-10 rounded-lg border border-line bg-surface-alt px-3 py-1.5 text-[11px] font-semibold text-ink shadow-xl"
                    style={{ left: hoverState.x + 14, top: hoverState.y + 14 }}
                >
                    Row {hoverState.seat.row_label} - Seat {hoverState.seat.seat_number}
                    {hoverPrice !== undefined && <span className="text-gold"> | {formatTHB(hoverPrice)}</span>}
                </div>
            )}
        </div>
    );
}
