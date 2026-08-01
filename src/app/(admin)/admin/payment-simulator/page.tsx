'use client';

import React, { useState } from 'react';
import { Zap, CheckCircle2, AlertCircle, Loader2, Webhook } from 'lucide-react';
import { simulatePaymentWebhook, ApiError } from '@/lib/api';

export default function AdminPaymentSimulatorPage() {
    const [orderId, setOrderId] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [result, setResult] = useState<{ status: string } | null>(null);
    const [error, setError] = useState<string | null>(null);

    const handleSimulate = async (e: React.FormEvent) => {
        e.preventDefault();
        const trimmed = orderId.trim();
        if (!trimmed) return;

        setIsSubmitting(true);
        setError(null);
        setResult(null);
        try {
            const res = await simulatePaymentWebhook(trimmed);
            setResult({ status: res.status });
        } catch (err) {
            setError(err instanceof ApiError ? err.message : 'Failed to simulate payment');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="space-y-8 max-w-2xl mx-auto">
            <div>
                <h1 className="text-2xl font-black text-ink tracking-tight">Payment Webhook Simulator</h1>
                <p className="text-xs text-muted">
                    Applies the exact success side effects of a real gateway webhook (marks the order PAID and
                    disarms its Redis expiry) without needing a live PromptPay/card gateway.
                </p>
            </div>

            <div className="bg-surface-alt border border-line rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl">
                <div className="flex items-center gap-3 text-xs text-muted bg-surface border border-line rounded-xl p-4">
                    <Webhook className="w-5 h-5 text-primary flex-shrink-0" />
                    <span>
                        Grab an order id from a pending checkout page (or the Redis <code className="text-primary">order:expire:*</code>{' '}
                        keys) and confirm it here as if the gateway had called{' '}
                        <code className="text-primary">POST /api/v1/payments/webhook</code>.
                    </span>
                </div>

                <form onSubmit={handleSimulate} className="space-y-4">
                    <div className="space-y-1.5">
                        <label className="text-[11px] font-semibold text-muted uppercase tracking-wide">Order ID</label>
                        <input
                            value={orderId}
                            onChange={(e) => setOrderId(e.target.value)}
                            placeholder="e.g. 8f14e45f-ceea-4f...  "
                            className="w-full px-3 py-2.5 rounded-xl bg-surface border border-line text-sm text-ink font-mono focus:outline-none focus:ring-2 focus:ring-primary/40"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={isSubmitting || !orderId.trim()}
                        className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-success hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-black transition"
                    >
                        {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
                        Simulate Successful Payment
                    </button>
                </form>

                {result && (
                    <div className="p-4 rounded-xl bg-success/10 border border-success/30 text-success text-xs flex items-center gap-3">
                        <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
                        <span>
                            Order <strong className="font-mono">{orderId}</strong> is now{' '}
                            <strong>{result.status}</strong>. Its checkout page (if open) will pick this up on its
                            next poll.
                        </span>
                    </div>
                )}

                {error && (
                    <div className="p-4 rounded-xl bg-danger/10 border border-danger/30 text-danger text-xs flex items-center gap-3">
                        <AlertCircle className="w-5 h-5 flex-shrink-0" />
                        <span>{error}</span>
                    </div>
                )}
            </div>
        </div>
    );
}
