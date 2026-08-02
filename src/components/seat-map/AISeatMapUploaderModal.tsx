'use client';

import React, { useCallback, useMemo, useRef, useState } from 'react';
import { Sparkles, UploadCloud, AlertTriangle, CheckCircle2, Image as ImageIcon, Trash2, Save } from 'lucide-react';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';
import CanvasSeatMap from '@/components/seat-map/CanvasSeatMap';
import {
    previewAISeatLayout,
    confirmAISeatLayout,
    ApiError,
    type AISeatLayoutPreview,
    type AISeatZone,
    type Zone,
} from '@/lib/api';
import type { Seat } from '@/types/seatMap';

const ACCEPTED_TYPES = ['image/png', 'image/jpeg'];
// Mirrors the backend's aiSeatColSpacing (seat_handler.go) so the local preview lines up
// with the seats that actually get persisted on confirm.
const SEAT_COL_SPACING = 26;

type Stage = 'upload' | 'processing' | 'review' | 'confirming' | 'success' | 'error';

interface AISeatMapUploaderModalProps {
    eventId: string;
    open: boolean;
    onClose: () => void;
    /** Called once the admin confirms — the seats and zones are now persisted server-side. */
    onGenerated: (seats: Seat[], zones: Zone[]) => void;
}

function zoneKey(index: number): string {
    return `preview-zone-${index}`;
}

/** Builds the synthetic (unpersisted) seat list the canvas renders during review — same
 * row/spacing math the backend uses when it actually creates the seats on confirm. */
function buildPreviewSeats(eventId: string, zones: AISeatZone[]): Seat[] {
    const seats: Seat[] = [];
    zones.forEach((zone, zi) => {
        const zid = zoneKey(zi);
        zone.rows.forEach((row) => {
            const rowLabel = row.row_label.trim();
            if (!rowLabel || row.seat_count <= 0) return;
            for (let n = 1; n <= row.seat_count; n++) {
                seats.push({
                    id: `${zid}-${rowLabel}-${n}`,
                    zone_id: zid,
                    event_id: eventId,
                    row_label: rowLabel,
                    seat_number: n,
                    position_x: row.start_x + (n - 1) * SEAT_COL_SPACING,
                    position_y: row.start_y,
                    status: 'AVAILABLE',
                });
            }
        });
    });
    return seats;
}

function zoneCapacity(zone: AISeatZone): number {
    return zone.rows.reduce((sum, r) => sum + r.seat_count, 0);
}

export default function AISeatMapUploaderModal({ eventId, open, onClose, onGenerated }: AISeatMapUploaderModalProps) {
    const [stage, setStage] = useState<Stage>('upload');
    const [file, setFile] = useState<File | null>(null);
    const [isDragOver, setIsDragOver] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [preview, setPreview] = useState<AISeatLayoutPreview | null>(null);
    const [editedZones, setEditedZones] = useState<AISeatZone[]>([]);
    const [savedResult, setSavedResult] = useState<{ seats: Seat[]; zones: Zone[] } | null>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    const reset = useCallback(() => {
        setStage('upload');
        setFile(null);
        setError(null);
        setPreview(null);
        setEditedZones([]);
        setSavedResult(null);
        setIsDragOver(false);
    }, []);

    const handleClose = () => {
        if (stage === 'processing' || stage === 'confirming') return; // don't abandon a request mid-flight
        reset();
        onClose();
    };

    const validateAndSetFile = (candidate: File | undefined) => {
        if (!candidate) return;
        if (!ACCEPTED_TYPES.includes(candidate.type)) {
            setError('Please upload a PNG or JPEG image.');
            return;
        }
        setError(null);
        setFile(candidate);
    };

    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragOver(false);
        validateAndSetFile(e.dataTransfer.files[0]);
    };

    const handleAnalyze = async () => {
        if (!file) return;
        setStage('processing');
        setError(null);
        try {
            const res = await previewAISeatLayout(eventId, file);
            setPreview(res);
            setEditedZones(res.zones);
            setStage('review');
        } catch (err) {
            setError(err instanceof ApiError ? err.message : 'Failed to analyze the poster image.');
            setStage('error');
        }
    };

    const handleConfirm = async () => {
        setStage('confirming');
        setError(null);
        try {
            const res = await confirmAISeatLayout(eventId, editedZones);
            setSavedResult({ seats: res.seats, zones: res.zones });
            setStage('success');
            onGenerated(res.seats, res.zones);
        } catch (err) {
            setError(err instanceof ApiError ? err.message : 'Failed to save the seat map.');
            setStage('review');
        }
    };

    const updateZone = (index: number, patch: Partial<AISeatZone>) => {
        setEditedZones((prev) => prev.map((z, i) => (i === index ? { ...z, ...patch } : z)));
    };

    const removeZone = (index: number) => {
        setEditedZones((prev) => prev.filter((_, i) => i !== index));
    };

    const previewSeats = useMemo(() => buildPreviewSeats(eventId, editedZones), [eventId, editedZones]);
    const zoneColorById = useMemo(() => {
        const map: Record<string, string> = {};
        editedZones.forEach((z, i) => {
            map[zoneKey(i)] = z.color_hex || '#7c3aed';
        });
        return map;
    }, [editedZones]);
    const zonePriceById = useMemo(() => {
        const map: Record<string, number> = {};
        editedZones.forEach((z, i) => {
            map[zoneKey(i)] = z.price;
        });
        return map;
    }, [editedZones]);
    const totalSeatCount = useMemo(() => editedZones.reduce((sum, z) => sum + zoneCapacity(z), 0), [editedZones]);
    const emptySelection = useMemo(() => new Set<string>(), []);

    const savedZonePriceById = useMemo(() => {
        const map: Record<string, number> = {};
        savedResult?.zones.forEach((z) => {
            map[z.id] = z.price;
        });
        return map;
    }, [savedResult]);

    return (
        <Modal
            open={open}
            onClose={handleClose}
            labelledBy="ai-seatmap-title"
            title="AI Auto-Build Map"
            description="Upload a poster or seat map — review and edit before anything is saved."
            icon={<Sparkles className="h-5 w-5" />}
        >
            <div className="space-y-4">
                {stage === 'upload' && (
                    <>
                        <div
                            onDragOver={(e) => {
                                e.preventDefault();
                                setIsDragOver(true);
                            }}
                            onDragLeave={() => setIsDragOver(false)}
                            onDrop={handleDrop}
                            onClick={() => inputRef.current?.click()}
                            className={`flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed p-8 text-center cursor-pointer transition ${
                                isDragOver ? 'border-primary bg-primary/10' : 'border-line hover:border-primary/50'
                            }`}
                        >
                            {file ? (
                                <>
                                    <ImageIcon className="h-6 w-6 text-primary" />
                                    <p className="text-xs font-semibold text-ink">{file.name}</p>
                                    <p className="text-[10px] text-muted">{(file.size / 1024).toFixed(0)} KB — click or drop to replace</p>
                                </>
                            ) : (
                                <>
                                    <UploadCloud className="h-6 w-6 text-muted" />
                                    <p className="text-xs font-semibold text-ink">Drag & drop a poster image</p>
                                    <p className="text-[10px] text-muted">or click to browse — PNG or JPEG, up to 8MB</p>
                                </>
                            )}
                            <input
                                ref={inputRef}
                                type="file"
                                accept="image/png,image/jpeg"
                                className="hidden"
                                onChange={(e) => validateAndSetFile(e.target.files?.[0])}
                            />
                        </div>

                        {error && (
                            <div className="flex items-center gap-2 rounded-xl bg-danger/10 border border-danger/30 text-danger text-xs px-3 py-2">
                                <AlertTriangle className="h-4 w-4 shrink-0" />
                                <span>{error}</span>
                            </div>
                        )}

                        <Button className="w-full" onClick={handleAnalyze} disabled={!file}>
                            <Sparkles className="w-3.5 h-3.5" />
                            Analyze Poster
                        </Button>
                    </>
                )}

                {stage === 'processing' && (
                    <div className="tp-shimmer rounded-2xl border border-line bg-surface-alt p-10 flex flex-col items-center gap-3 text-center">
                        <Sparkles className="h-6 w-6 text-primary animate-pulse" />
                        <p className="text-xs font-semibold text-ink">AI is reading the legend, stage, and zones...</p>
                        <p className="text-[10px] text-muted">This can take a few seconds. Nothing is saved yet.</p>
                    </div>
                )}

                {stage === 'error' && (
                    <>
                        <div className="flex items-center gap-2 rounded-xl bg-danger/10 border border-danger/30 text-danger text-xs px-3 py-2">
                            <AlertTriangle className="h-4 w-4 shrink-0" />
                            <span>{error}</span>
                        </div>
                        <Button className="w-full" onClick={handleAnalyze}>Try Again</Button>
                    </>
                )}

                {(stage === 'review' || stage === 'confirming') && preview && (
                    <>
                        <div className="flex items-center gap-2 rounded-xl bg-primary/10 border border-primary/30 text-primary text-xs px-3 py-2">
                            <Sparkles className="h-4 w-4 shrink-0" />
                            <span>
                                Review &amp; edit below — {editedZones.length} zone{editedZones.length === 1 ? '' : 's'}, {totalSeatCount} seats.
                                Nothing is saved until you confirm.
                            </span>
                        </div>

                        <CanvasSeatMap
                            seats={previewSeats}
                            zonePriceById={zonePriceById}
                            zoneColorById={zoneColorById}
                            stageAnchor={preview.stage}
                            selectedSeatIds={emptySelection}
                            onSeatClick={() => {}}
                            stageLabel="Stage"
                            height={240}
                        />

                        {error && (
                            <div className="flex items-center gap-2 rounded-xl bg-danger/10 border border-danger/30 text-danger text-xs px-3 py-2">
                                <AlertTriangle className="h-4 w-4 shrink-0" />
                                <span>{error}</span>
                            </div>
                        )}

                        <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
                            {editedZones.map((zone, i) => (
                                <div key={i} className="rounded-xl border border-line bg-surface p-3 space-y-2">
                                    <div className="flex items-center gap-2">
                                        <input
                                            type="color"
                                            value={zone.color_hex || '#7c3aed'}
                                            onChange={(e) => updateZone(i, { color_hex: e.target.value })}
                                            className="h-7 w-7 shrink-0 cursor-pointer rounded border border-line bg-transparent p-0.5"
                                            aria-label={`${zone.zone_name} color`}
                                        />
                                        <input
                                            type="text"
                                            value={zone.zone_name}
                                            onChange={(e) => updateZone(i, { zone_name: e.target.value })}
                                            placeholder="Zone name"
                                            className="min-w-0 flex-1 rounded-lg border border-line bg-surface-alt px-2 py-1.5 text-xs font-semibold text-ink focus:outline-none focus:ring-2 focus:ring-primary/30"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => removeZone(i)}
                                            className="shrink-0 rounded-lg p-1.5 text-muted transition hover:bg-danger/10 hover:text-danger"
                                            aria-label={`Remove ${zone.zone_name}`}
                                        >
                                            <Trash2 className="h-3.5 w-3.5" />
                                        </button>
                                    </div>
                                    <div className="grid grid-cols-2 gap-2">
                                        <label className="space-y-1">
                                            <span className="block text-[10px] font-semibold text-muted">Price (฿)</span>
                                            <input
                                                type="number"
                                                min={0}
                                                value={zone.price}
                                                onChange={(e) => updateZone(i, { price: Number(e.target.value) })}
                                                className="w-full rounded-lg border border-line bg-surface-alt px-2 py-1.5 text-xs text-ink focus:outline-none focus:ring-2 focus:ring-primary/30"
                                            />
                                        </label>
                                        <label className="space-y-1">
                                            <span className="block text-[10px] font-semibold text-muted">Seat type</span>
                                            <select
                                                value={zone.seat_type}
                                                onChange={(e) => updateZone(i, { seat_type: e.target.value as 'SEATED' | 'STANDING' })}
                                                className="w-full rounded-lg border border-line bg-surface-alt px-2 py-1.5 text-xs text-ink focus:outline-none focus:ring-2 focus:ring-primary/30"
                                            >
                                                <option value="SEATED">Seated</option>
                                                <option value="STANDING">Standing</option>
                                            </select>
                                        </label>
                                    </div>
                                    <p className="text-[10px] font-mono text-muted">
                                        {zone.rows.length} row{zone.rows.length === 1 ? '' : 's'} · {zoneCapacity(zone)} seats
                                    </p>
                                </div>
                            ))}
                            {editedZones.length === 0 && (
                                <p className="rounded-xl border border-dashed border-line py-6 text-center text-xs text-muted">
                                    No zones left — remove fewer, or start over.
                                </p>
                            )}
                        </div>

                        <Button className="w-full" onClick={handleConfirm} isLoading={stage === 'confirming'} disabled={editedZones.length === 0}>
                            {stage !== 'confirming' && <Save className="w-3.5 h-3.5" />}
                            Confirm &amp; Save Map to Database
                        </Button>
                    </>
                )}

                {stage === 'success' && savedResult && (
                    <>
                        <div className="flex items-center gap-2 rounded-xl bg-success/10 border border-success/30 text-success text-xs px-3 py-2">
                            <CheckCircle2 className="h-4 w-4 shrink-0" />
                            <span>
                                Saved {savedResult.zones.length} zone{savedResult.zones.length === 1 ? '' : 's'} — seats and zones are now live on this event.
                            </span>
                        </div>
                        <CanvasSeatMap
                            seats={savedResult.seats}
                            zonePriceById={savedZonePriceById}
                            selectedSeatIds={emptySelection}
                            onSeatClick={() => {}}
                            stageLabel="Stage"
                            height={240}
                        />
                        <Button className="w-full" onClick={handleClose}>Done</Button>
                    </>
                )}
            </div>
        </Modal>
    );
}
