'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Upload, Link as LinkIcon, ImageOff, X, Eye } from 'lucide-react';
import { cn } from '@/lib/utils';

type Mode = 'file' | 'url';

interface ImagePreviewUploaderProps {
    /** Current image value — either a remote URL or a base64 data URI from a file upload. */
    value: string;
    onChange: (value: string) => void;
    label?: string;
    className?: string;
    /** Guards against bloating the DB row (no object storage wired up — files persist as a
     *  base64 data URI). Default 3MB, generous for a compressed poster/cover image. */
    maxFileSizeMB?: number;
    /** Renders live Hero Slide / Event Feed Card mockups below the picker — event-context only,
     *  opt in so News' cover-image usage is unaffected. */
    showLivePreview?: boolean;
    previewContext?: {
        title?: string;
        category?: string;
        venueName?: string;
        dateLabel?: string;
        price?: number;
    };
}

/** Dual-input image picker: drag & drop / browse file (persisted as a base64 data URI, since
 *  this project has no object storage), or paste a remote URL — both with instant preview and
 *  graceful broken-image handling. Shared by every Event/News create & edit form. */
export default function ImagePreviewUploader({
    value,
    onChange,
    label,
    className,
    maxFileSizeMB = 3,
    showLivePreview = false,
    previewContext,
}: ImagePreviewUploaderProps) {
    const [mode, setMode] = useState<Mode>(value.startsWith('data:') ? 'file' : 'url');
    const [dragActive, setDragActive] = useState(false);
    const [urlBroken, setUrlBroken] = useState(false);
    const [fileError, setFileError] = useState<string | null>(null);
    const [objectPreview, setObjectPreview] = useState<string | null>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    // Instant preview via a blob URL while the (slightly slower) base64 conversion for the
    // real persisted value runs in the background; revoked once no longer needed.
    useEffect(() => {
        return () => {
            if (objectPreview) URL.revokeObjectURL(objectPreview);
        };
    }, [objectPreview]);

    const handleFile = (file: File) => {
        setFileError(null);
        if (!file.type.startsWith('image/')) {
            setFileError('Please choose an image file.');
            return;
        }
        if (file.size > maxFileSizeMB * 1024 * 1024) {
            setFileError(`Image must be ${maxFileSizeMB}MB or smaller.`);
            return;
        }

        const blobUrl = URL.createObjectURL(file);
        setObjectPreview(blobUrl);

        const reader = new FileReader();
        reader.onload = () => {
            if (typeof reader.result === 'string') onChange(reader.result);
        };
        reader.onerror = () => setFileError('Failed to read the selected file.');
        reader.readAsDataURL(file);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setDragActive(false);
        const file = e.dataTransfer.files?.[0];
        if (file) handleFile(file);
    };

    const clear = () => {
        onChange('');
        setObjectPreview(null);
        setFileError(null);
        setUrlBroken(false);
        if (inputRef.current) inputRef.current.value = '';
    };

    const previewSrc = mode === 'file' ? objectPreview ?? value : value;
    const showPreview = mode === 'file' ? !!previewSrc : !!value && !urlBroken;

    return (
        <div className={cn('space-y-2', className)}>
            {label && <span className="text-xs font-semibold text-ink block">{label}</span>}

            <div className="flex gap-1.5">
                {(['file', 'url'] as Mode[]).map((m) => (
                    <button
                        key={m}
                        type="button"
                        onClick={() => setMode(m)}
                        className={cn(
                            'flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-semibold border transition',
                            mode === m ? 'bg-primary text-white border-primary' : 'border-line bg-surface text-muted hover:text-ink'
                        )}
                    >
                        {m === 'file' ? <Upload className="h-3 w-3" /> : <LinkIcon className="h-3 w-3" />}
                        {m === 'file' ? 'Upload File' : 'Image URL'}
                    </button>
                ))}
            </div>

            {mode === 'file' ? (
                <div
                    onDragOver={(e) => {
                        e.preventDefault();
                        setDragActive(true);
                    }}
                    onDragLeave={() => setDragActive(false)}
                    onDrop={handleDrop}
                    onClick={() => inputRef.current?.click()}
                    className={cn(
                        'relative rounded-xl border-2 border-dashed cursor-pointer transition overflow-hidden',
                        dragActive ? 'border-primary bg-primary/5' : 'border-line bg-surface hover:border-primary/50'
                    )}
                >
                    <input
                        ref={inputRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) handleFile(file);
                        }}
                    />
                    {showPreview ? (
                        <div className="relative h-40 w-full">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={previewSrc ?? ''} alt="" className="h-full w-full object-cover" />
                            <button
                                type="button"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    clear();
                                }}
                                aria-label="Remove image"
                                className="absolute top-2 right-2 grid place-items-center h-7 w-7 rounded-full bg-ink/70 text-white hover:bg-danger transition"
                            >
                                <X className="h-3.5 w-3.5" />
                            </button>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center gap-1.5 h-40 text-center px-4">
                            <Upload className="h-6 w-6 text-muted" />
                            <p className="text-xs font-semibold text-ink">Drag & drop an image, or click to browse</p>
                            <p className="text-[10px] text-muted">PNG, JPG, WEBP up to {maxFileSizeMB}MB</p>
                        </div>
                    )}
                </div>
            ) : (
                <div className="space-y-2">
                    <input
                        type="text"
                        value={value}
                        onChange={(e) => {
                            setUrlBroken(false);
                            onChange(e.target.value);
                        }}
                        placeholder="https://…"
                        className="w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/30"
                    />
                    <div className="relative h-40 w-full rounded-xl border border-line bg-surface overflow-hidden">
                        {showPreview ? (
                            <>
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={value} alt="" onError={() => setUrlBroken(true)} className="h-full w-full object-cover" />
                                <button
                                    type="button"
                                    onClick={clear}
                                    aria-label="Remove image"
                                    className="absolute top-2 right-2 grid place-items-center h-7 w-7 rounded-full bg-ink/70 text-white hover:bg-danger transition"
                                >
                                    <X className="h-3.5 w-3.5" />
                                </button>
                            </>
                        ) : (
                            <div className="flex flex-col items-center justify-center gap-1.5 h-full text-center px-4">
                                <ImageOff className="h-6 w-6 text-muted" />
                                <p className="text-[10px] text-muted">
                                    {urlBroken ? 'Image failed to load — check the URL' : 'No image set'}
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {showLivePreview && value && (
                <div className="space-y-2 pt-1">
                    <span className="flex items-center gap-1.5 text-[11px] font-semibold text-muted">
                        <Eye className="h-3.5 w-3.5" />
                        Real Live Preview
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-3 items-start">
                        {/* Hero Slide Preview — 16:9 */}
                        <div className="relative w-full aspect-video rounded-xl overflow-hidden border border-line bg-surface">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={value} alt="" className="absolute inset-0 h-full w-full object-cover" />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                            <div className="absolute bottom-0 left-0 right-0 p-3 flex items-end justify-between gap-2">
                                <span className="text-xs font-black text-white truncate drop-shadow-sm">
                                    {previewContext?.title || 'Sample Event Title'}
                                </span>
                                <span className="shrink-0 rounded-full bg-white/15 border border-white/25 backdrop-blur-sm px-2 py-0.5 text-[9px] font-bold text-white">
                                    {previewContext?.dateLabel || 'TBA'}
                                </span>
                            </div>
                        </div>

                        {/* Event Feed Card Preview — 3:4 */}
                        <div className="w-32 aspect-[3/4] rounded-xl overflow-hidden border border-line bg-surface flex flex-col shrink-0">
                            <div className="relative flex-1">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={value} alt="" className="absolute inset-0 h-full w-full object-cover" />
                                <span className="absolute top-1.5 left-1.5 rounded-full bg-primary text-white px-1.5 py-0.5 text-[8px] font-bold">
                                    {previewContext?.category || 'Concert'}
                                </span>
                            </div>
                            <div className="p-1.5 space-y-0.5">
                                <p className="text-[9px] font-bold text-ink truncate">{previewContext?.venueName || 'Venue TBA'}</p>
                                <p className="text-[9px] font-mono text-gold">
                                    {previewContext?.price != null ? `฿${previewContext.price.toLocaleString('en-US')}` : '฿—'}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {fileError && <p className="text-[10px] text-danger font-semibold">{fileError}</p>}
        </div>
    );
}
