'use client';

import React, { useState } from 'react';
import {
    CheckCircle2,
    XCircle,
    RefreshCw,
    UserCheck
} from 'lucide-react';
import { verifyTicketScan, ApiError, type OrderRecord } from '@/lib/api';

interface ScanSuccess {
    order: OrderRecord;
    holder?: { full_name: string; email: string };
}

const SCAN_ERROR_MESSAGES: Record<string, string> = {
    TICKET_ALREADY_USED: 'This ticket has already been checked in at the gate.',
};

function describeScanError(err: unknown): string {
    if (err instanceof ApiError) {
        return SCAN_ERROR_MESSAGES[err.message] ?? err.message;
    }
    return 'Failed to reach the verification service.';
}

export default function AdminScannerPage() {
    const [ticketInput, setTicketInput] = useState('');
    const [scanResult, setScanResult] = useState<'IDLE' | 'SUCCESS' | 'INVALID'>('IDLE');
    const [scanData, setScanData] = useState<ScanSuccess | null>(null);
    const [scanError, setScanError] = useState<string | null>(null);
    const [isVerifying, setIsVerifying] = useState(false);

    const handleScan = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!ticketInput.trim() || isVerifying) return;

        setIsVerifying(true);
        setScanError(null);
        try {
            const result = await verifyTicketScan(ticketInput.trim());
            setScanData(result);
            setScanResult('SUCCESS');
            setTicketInput('');
        } catch (err) {
            setScanData(null);
            setScanError(describeScanError(err));
            setScanResult('INVALID');
        } finally {
            setIsVerifying(false);
        }
    };

    return (
        <div className="space-y-8 max-w-xl mx-auto">
            <div>
                <h1 className="text-2xl font-black text-ink tracking-tight">Gate Entry Scanner App</h1>
                <p className="text-xs text-muted">Cryptographic HMAC-SHA256 verification & instant check-in status update</p>
            </div>

            <div className="bg-surface-alt border border-line p-6 sm:p-8 rounded-3xl space-y-6 shadow-2xl text-center">

                {/* Camera Viewfinder Screen Simulation */}
                <div className="w-full h-56 bg-surface rounded-2xl border-2 border-dashed border-primary/40 flex flex-col items-center justify-center space-y-3 relative overflow-hidden">
                    <div className="w-36 h-36 border-2 border-primary rounded-xl relative flex items-center justify-center">
                        <div className="w-full h-0.5 bg-primary animate-pulse shadow-lg shadow-primary"></div>
                    </div>
                    <span className="text-[10px] font-mono text-primary">POINT CAMERA AT E-TICKET QR CODE</span>
                </div>

                {/* Order ID Input — accepts the UUID from an order's QR payload */}
                <form onSubmit={handleScan} className="space-y-3">
                    <input
                        type="text"
                        value={ticketInput}
                        onChange={(e) => setTicketInput(e.target.value)}
                        placeholder="Scan or enter Order ID..."
                        className="w-full bg-surface border border-line rounded-xl px-4 py-3 text-xs text-ink placeholder-muted focus:outline-none focus:ring-2 focus:ring-primary font-mono text-center"
                    />
                    <button
                        type="submit"
                        disabled={isVerifying || !ticketInput.trim()}
                        className="w-full py-3 bg-primary hover:bg-primary-dark disabled:opacity-50 text-white font-bold text-xs rounded-xl transition shadow-lg shadow-primary/20 flex items-center justify-center space-x-2"
                    >
                        {isVerifying ? (
                            <RefreshCw className="w-4 h-4 animate-spin" />
                        ) : (
                            <>
                                <UserCheck className="w-4 h-4" />
                                <span>VERIFY TICKET SIGNATURE</span>
                            </>
                        )}
                    </button>
                </form>

                {/* Scan Result Feedback */}
                {scanResult === 'SUCCESS' && scanData && (
                    <div className="p-4 rounded-2xl bg-success/10 border border-success/50 text-success text-xs text-left flex items-start space-x-3">
                        <CheckCircle2 className="w-6 h-6 flex-shrink-0 mt-0.5" />
                        <div className="space-y-1">
                            <strong className="block font-bold text-sm">VALID TICKET - ENTRY GRANTED</strong>
                            <p className="text-[11px] opacity-90">Status: {scanData.order.status}</p>
                            <p className="text-[11px] opacity-90">{scanData.order.event_title}</p>
                            {scanData.holder && (
                                <p className="text-[11px] opacity-90">{scanData.holder.full_name} — {scanData.holder.email}</p>
                            )}
                        </div>
                    </div>
                )}

                {scanResult === 'INVALID' && (
                    <div className="p-4 rounded-2xl bg-danger/10 border border-danger/50 text-danger text-xs text-left flex items-start space-x-3">
                        <XCircle className="w-6 h-6 flex-shrink-0 mt-0.5" />
                        <div>
                            <strong className="block font-bold text-sm">INVALID OR REUSED PASS!</strong>
                            <p className="text-[11px] opacity-90 mt-0.5">{scanError}</p>
                        </div>
                    </div>
                )}

            </div>
        </div>
    );
}
