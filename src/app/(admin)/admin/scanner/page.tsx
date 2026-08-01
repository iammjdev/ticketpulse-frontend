'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
    CheckCircle2,
    XCircle,
    KeyRound,
    User as UserIcon,
    Ticket,
    MapPin,
    Clock,
} from 'lucide-react';
import { verifyTicketScan, ApiError, type VerifyTicketResult } from '@/lib/api';
import ScannerCamera from '@/components/admin/ScannerCamera';
import Button from '@/components/ui/Button';

const RESET_DELAY_MS = 3000;

const VERIFY_ERROR_MESSAGES: Record<string, string> = {
    TICKET_NOT_FOUND: 'Ticket not found.',
    TICKET_ALREADY_USED: 'This ticket has already been checked in.',
    TICKET_CANCELLED: 'This ticket has been cancelled.',
    TICKET_NOT_ELIGIBLE: 'This ticket is not eligible for check-in.',
    INVALID_SIGNATURE: 'Invalid signature — this QR code may be forged.',
};

interface ParsedPayload {
    ticket_id: string;
    sig: string;
}

function parsePayload(raw: string): ParsedPayload | null {
    try {
        const data = JSON.parse(raw);
        if (data && typeof data.ticket_id === 'string' && typeof data.sig === 'string') {
            return { ticket_id: data.ticket_id, sig: data.sig };
        }
    } catch {
        // not valid JSON — treated as unreadable below
    }
    return null;
}

type ScanState = 'IDLE' | 'SUCCESS' | 'ERROR';

export default function AdminScannerPage() {
    const [manualInput, setManualInput] = useState('');
    const [isVerifying, setIsVerifying] = useState(false);
    const [scanState, setScanState] = useState<ScanState>('IDLE');
    const [result, setResult] = useState<VerifyTicketResult | null>(null);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    // Blocks re-triggering while a request is in flight AND while the result banner is showing.
    const busyRef = useRef(false);

    const scheduleReset = useCallback(() => {
        if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
        resetTimerRef.current = setTimeout(() => {
            setScanState('IDLE');
            setResult(null);
            setErrorMessage(null);
            busyRef.current = false;
        }, RESET_DELAY_MS);
    }, []);

    const runVerification = useCallback(async (payload: ParsedPayload) => {
        if (busyRef.current) return;
        busyRef.current = true;
        setIsVerifying(true);

        try {
            const data = await verifyTicketScan(payload.ticket_id, payload.sig);
            setResult(data);
            setErrorMessage(null);
            setScanState('SUCCESS');
        } catch (err) {
            setResult(null);
            const code = err instanceof ApiError ? err.message : null;
            setErrorMessage(code ? VERIFY_ERROR_MESSAGES[code] ?? code : 'Failed to reach the verification service.');
            setScanState('ERROR');
        } finally {
            setIsVerifying(false);
        }

        scheduleReset();
    }, [scheduleReset]);

    const handleManualSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (busyRef.current || !manualInput.trim()) return;

        const parsed = parsePayload(manualInput.trim());
        if (!parsed) {
            setResult(null);
            setErrorMessage('Could not read that code — paste the full QR payload JSON.');
            setScanState('ERROR');
            scheduleReset();
            return;
        }
        setManualInput('');
        runVerification(parsed);
    };

    const handleDecode = useCallback((decodedText: string) => {
        const parsed = parsePayload(decodedText);
        if (parsed) runVerification(parsed);
    }, [runVerification]);

    useEffect(() => () => {
        if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
    }, []);

    return (
        <div className="space-y-8 max-w-xl mx-auto">
            <div>
                <h1 className="text-2xl font-black text-ink tracking-tight">Gate Entry Scanner App</h1>
                <p className="text-xs text-muted">Cryptographic HMAC-SHA256 verification & instant check-in status update</p>
            </div>

            <div className="bg-surface-alt border border-line p-6 sm:p-8 rounded-3xl space-y-6 shadow-2xl">

                <ScannerCamera onDecode={handleDecode} />

                {/* Manual fallback: paste the QR payload JSON when the camera can't be used */}
                <form onSubmit={handleManualSubmit} className="space-y-3 pt-2 border-t border-line">
                    <label htmlFor="manual-ticket-code" className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-muted">
                        <KeyRound className="w-3.5 h-3.5" />
                        Manual entry (paste QR payload)
                    </label>
                    <textarea
                        id="manual-ticket-code"
                        value={manualInput}
                        onChange={(e) => setManualInput(e.target.value)}
                        placeholder='{"ticket_id":"...","sig":"...","ts":...}'
                        rows={2}
                        className="w-full bg-surface border border-line rounded-xl px-4 py-3 text-xs text-ink placeholder-muted focus:outline-none focus:ring-2 focus:ring-primary font-mono resize-none"
                    />
                    <Button
                        type="submit"
                        disabled={!manualInput.trim()}
                        isLoading={isVerifying}
                        className="w-full text-xs"
                    >
                        {isVerifying ? null : 'VERIFY TICKET SIGNATURE'}
                    </Button>
                </form>

                {/* Scan Result Feedback */}
                {scanState === 'SUCCESS' && result && (
                    <div className="p-4 rounded-2xl bg-success/10 border border-success/50 text-success text-xs text-left flex items-start gap-3">
                        <CheckCircle2 className="w-6 h-6 flex-shrink-0 mt-0.5" />
                        <div className="space-y-1.5 flex-1">
                            <strong className="block font-bold text-sm">VALID TICKET — ENTRY GRANTED</strong>
                            <div className="flex items-center gap-1.5 opacity-90">
                                <UserIcon className="w-3.5 h-3.5 shrink-0" />
                                <span>{result.user_name || 'Unknown guest'}</span>
                            </div>
                            <div className="flex items-center gap-1.5 opacity-90">
                                <Ticket className="w-3.5 h-3.5 shrink-0" />
                                <span>{result.event_title}</span>
                            </div>
                            {result.zone_name && (
                                <div className="flex items-center gap-1.5 opacity-90">
                                    <MapPin className="w-3.5 h-3.5 shrink-0" />
                                    <span>{result.zone_name}</span>
                                </div>
                            )}
                            {result.checked_in_at && (
                                <div className="flex items-center gap-1.5 opacity-90">
                                    <Clock className="w-3.5 h-3.5 shrink-0" />
                                    <span>{new Date(result.checked_in_at).toLocaleTimeString()}</span>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {scanState === 'ERROR' && (
                    <div className="p-4 rounded-2xl bg-danger/10 border border-danger/50 text-danger text-xs text-left flex items-start gap-3">
                        <XCircle className="w-6 h-6 flex-shrink-0 mt-0.5" />
                        <div>
                            <strong className="block font-bold text-sm">ENTRY DENIED</strong>
                            <p className="text-[11px] opacity-90 mt-0.5">{errorMessage}</p>
                        </div>
                    </div>
                )}

                {(scanState === 'SUCCESS' || scanState === 'ERROR') && (
                    <p className="text-[10px] text-muted text-center font-mono">Ready for next scan in a few seconds...</p>
                )}
            </div>
        </div>
    );
}
