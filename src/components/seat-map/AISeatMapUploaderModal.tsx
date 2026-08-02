'use client';

import React, { useCallback, useMemo, useRef, useState } from 'react';
import { Sparkles, UploadCloud, AlertTriangle, CheckCircle2, Image as ImageIcon } from 'lucide-react';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';
import CanvasSeatMap from '@/components/seat-map/CanvasSeatMap';
import { generateSeatsWithAI, ApiError, type Zone } from '@/lib/api';
import type { Seat } from '@/types/seatMap';

const ACCEPTED_TYPES = ['image/png', 'image/jpeg'];

type Stage = 'upload' | 'processing' | 'success' | 'error';

interface AISeatMapUploaderModalProps {
    eventId: string;
    open: boolean;
    onClose: () => void;
    /** Called once generation succeeds — the seats and zones are already persisted server-side. */
    onGenerated: (seats: Seat[], zones: Zone[]) => void;
}

export default function AISeatMapUploaderModal({ eventId, open, onClose, onGenerated }: AISeatMapUploaderModalProps) {
    const [stage, setStage] = useState<Stage>('upload');
    const [file, setFile] = useState<File | null>(null);
    const [isDragOver, setIsDragOver] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [result, setResult] = useState<{ seats: Seat[]; zones: Zone[] } | null>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    const reset = useCallback(() => {
        setStage('upload');
        setFile(null);
        setError(null);
        setResult(null);
        setIsDragOver(false);
    }, []);

    const handleClose = () => {
        if (stage === 'processing') return; // don't let the upload get abandoned mid-flight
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

    const handleGenerate = async () => {
        if (!file) return;
        setStage('processing');
        setError(null);
        try {
            const res = await generateSeatsWithAI(eventId, file);
            setResult({ seats: res.seats, zones: res.zones });
            setStage('success');
            onGenerated(res.seats, res.zones);
        } catch (err) {
            setError(err instanceof ApiError ? err.message : 'Failed to analyze the poster image.');
            setStage('error');
        }
    };

    const zonePriceById = useMemo(() => {
        const map: Record<string, number> = {};
        result?.zones.forEach((z) => {
            map[z.id] = z.price;
        });
        return map;
    }, [result]);
    const emptySelection = useMemo(() => new Set<string>(), []);

    return (
        <Modal
            open={open}
            onClose={handleClose}
            labelledBy="ai-seatmap-title"
            title="AI Auto-Build Map"
            description="Upload a poster or seat map and let AI infer the zones, rows, and seats."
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

                        <Button className="w-full" onClick={handleGenerate} disabled={!file}>
                            <Sparkles className="w-3.5 h-3.5" />
                            Generate Seat Map
                        </Button>
                    </>
                )}

                {stage === 'processing' && (
                    <div className="tp-shimmer rounded-2xl border border-line bg-surface-alt p-10 flex flex-col items-center gap-3 text-center">
                        <Sparkles className="h-6 w-6 text-primary animate-pulse" />
                        <p className="text-xs font-semibold text-ink">AI is scanning seat zones &amp; rows...</p>
                        <p className="text-[10px] text-muted">This can take a few seconds.</p>
                    </div>
                )}

                {stage === 'error' && (
                    <>
                        <div className="flex items-center gap-2 rounded-xl bg-danger/10 border border-danger/30 text-danger text-xs px-3 py-2">
                            <AlertTriangle className="h-4 w-4 shrink-0" />
                            <span>{error}</span>
                        </div>
                        <Button className="w-full" onClick={handleGenerate}>Try Again</Button>
                    </>
                )}

                {stage === 'success' && result && (
                    <>
                        <div className="flex items-center gap-2 rounded-xl bg-success/10 border border-success/30 text-success text-xs px-3 py-2">
                            <CheckCircle2 className="h-4 w-4 shrink-0" />
                            <span>
                                Generated {result.zones.length} zone{result.zones.length === 1 ? '' : 's'} — seats and zones have been saved to this event.
                            </span>
                        </div>
                        <CanvasSeatMap
                            seats={result.seats}
                            zonePriceById={zonePriceById}
                            selectedSeatIds={emptySelection}
                            onSeatClick={() => {}}
                            stageLabel="Preview"
                            height={260}
                        />
                        <Button className="w-full" onClick={handleClose}>Done</Button>
                    </>
                )}
            </div>
        </Modal>
    );
}
