'use client';

import React, { useEffect, useRef, useState } from 'react';
import type { Html5Qrcode as Html5QrcodeType } from 'html5-qrcode';
import { Camera, CameraOff } from 'lucide-react';
import Button from '@/components/ui/Button';

const SCANNER_ELEMENT_ID = 'gate-scanner-camera';

/** Owns the html5-qrcode camera lifecycle for the gate scanner's viewfinder.
 * Calls onDecode with the raw decoded text for every successful frame read;
 * the caller is responsible for parsing/validating the payload. */
export default function ScannerCamera({ onDecode }: { onDecode: (decodedText: string) => void }) {
    const [cameraActive, setCameraActive] = useState(false);
    const [cameraError, setCameraError] = useState<string | null>(null);
    const scannerRef = useRef<Html5QrcodeType | null>(null);

    useEffect(() => {
        if (!cameraActive) return;

        let cancelled = false;
        let scanner: Html5QrcodeType | null = null;

        import('html5-qrcode').then(({ Html5Qrcode }) => {
            if (cancelled) return;
            scanner = new Html5Qrcode(SCANNER_ELEMENT_ID);
            scannerRef.current = scanner;

            scanner
                .start(
                    { facingMode: 'environment' },
                    { fps: 10, qrbox: { width: 240, height: 240 } },
                    (decodedText) => onDecode(decodedText),
                    () => { /* per-frame decode miss — expected while aiming, ignore */ },
                )
                .catch((err: unknown) => {
                    if (cancelled) return;
                    setCameraError(err instanceof Error ? err.message : 'Unable to access camera.');
                    setCameraActive(false);
                });
        });

        return () => {
            cancelled = true;
            scannerRef.current?.stop().then(() => scannerRef.current?.clear()).catch(() => {});
            scannerRef.current = null;
        };
    }, [cameraActive, onDecode]);

    const toggleCamera = () => {
        setCameraError(null);
        setCameraActive((v) => !v);
    };

    return (
        <>
            <div className="w-full rounded-2xl border-2 border-dashed border-primary/40 overflow-hidden relative bg-surface">
                {cameraActive ? (
                    <div id={SCANNER_ELEMENT_ID} className="w-full [&_video]:rounded-2xl" />
                ) : (
                    <div className="h-56 flex flex-col items-center justify-center space-y-3">
                        <div className="w-36 h-36 border-2 border-primary rounded-xl relative flex items-center justify-center">
                            <div className="w-full h-0.5 bg-primary animate-pulse shadow-lg shadow-primary" />
                        </div>
                        <span className="text-[10px] font-mono text-primary">CAMERA OFF</span>
                    </div>
                )}
            </div>

            <Button variant="secondary" onClick={toggleCamera} className="w-full text-xs">
                {cameraActive ? <CameraOff className="w-4 h-4" /> : <Camera className="w-4 h-4" />}
                <span>{cameraActive ? 'Stop Camera' : 'Start Camera'}</span>
            </Button>
            {cameraError && (
                <p className="text-[11px] text-danger text-center">{cameraError}</p>
            )}
        </>
    );
}
