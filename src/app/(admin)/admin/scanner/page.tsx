'use client';

import React, { useState } from 'react';
import {
    QrCode,
    CheckCircle2,
    XCircle,
    RefreshCw,
    ShieldCheck,
    UserCheck
} from 'lucide-react';

export default function AdminScannerPage() {
    const [ticketInput, setTicketInput] = useState('');
    const [scanResult, setScanResult] = useState<'IDLE' | 'SUCCESS' | 'INVALID'>('IDLE');
    const [isVerifying, setIsVerifying] = useState(false);

    const handleSimulateScan = (e: React.FormEvent) => {
        e.preventDefault();
        if (!ticketInput.trim()) return;

        setIsVerifying(true);
        setTimeout(() => {
            setIsVerifying(false);
            if (ticketInput.includes('fe63a13c') || ticketInput.length > 8) {
                setScanResult('SUCCESS');
            } else {
                setScanResult('INVALID');
            }
        }, 800);
    };

    return (
        <div className="space-y-8 max-w-xl mx-auto">
            <div>
                <h1 className="text-2xl font-black text-white tracking-tight">Gate Entry Scanner App</h1>
                <p className="text-xs text-slate-400">Cryptographic HMAC-SHA256 verification & instant check-in status update</p>
            </div>

            <div className="bg-slate-900 border border-slate-800 p-6 sm:p-8 rounded-3xl space-y-6 shadow-2xl text-center">

                {/* Camera Viewfinder Screen Simulation */}
                <div className="w-full h-56 bg-slate-950 rounded-2xl border-2 border-dashed border-indigo-500/40 flex flex-col items-center justify-center space-y-3 relative overflow-hidden">
                    <div className="w-36 h-36 border-2 border-indigo-400 rounded-xl relative flex items-center justify-center">
                        <div className="w-full h-0.5 bg-indigo-500 animate-pulse shadow-lg shadow-indigo-500"></div>
                    </div>
                    <span className="text-[10px] font-mono text-indigo-300">POINT CAMERA AT E-TICKET QR CODE</span>
                </div>

                {/* Manual Hash Input Simulation */}
                <form onSubmit={handleSimulateScan} className="space-y-3">
                    <input
                        type="text"
                        value={ticketInput}
                        onChange={(e) => setTicketInput(e.target.value)}
                        placeholder="Scan or enter Order Reference Hash..."
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono text-center"
                    />
                    <button
                        type="submit"
                        disabled={isVerifying}
                        className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl transition shadow-lg shadow-indigo-600/20 flex items-center justify-center space-x-2"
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
                {scanResult === 'SUCCESS' && (
                    <div className="p-4 rounded-2xl bg-emerald-950/80 border border-emerald-500/50 text-emerald-300 text-xs text-left flex items-start space-x-3">
                        <CheckCircle2 className="w-6 h-6 text-emerald-400 flex-shrink-0 mt-0.5" />
                        <div>
                            <strong className="block font-bold text-sm text-emerald-300">VALID TICKET - ENTRY GRANTED</strong>
                            <p className="text-[11px] opacity-90 mt-0.5">BLACKPINK World Tour | Zone: VIP-A Standing | Status: CHECKED_IN</p>
                        </div>
                    </div>
                )}

                {scanResult === 'INVALID' && (
                    <div className="p-4 rounded-2xl bg-rose-950/80 border border-rose-500/50 text-rose-300 text-xs text-left flex items-start space-x-3">
                        <XCircle className="w-6 h-6 text-rose-400 flex-shrink-0 mt-0.5" />
                        <div>
                            <strong className="block font-bold text-sm text-rose-300">INVALID OR REUSED PASS!</strong>
                            <p className="text-[11px] opacity-90 mt-0.5">Ticket hash signature does not match database or already checked in.</p>
                        </div>
                    </div>
                )}

            </div>
        </div>
    );
}