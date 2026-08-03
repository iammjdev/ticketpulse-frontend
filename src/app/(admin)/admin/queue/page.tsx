'use client';

import React, { useCallback, useEffect, useRef, useState, useTransition } from 'react';
import {
    Sliders,
    Pause,
    Play,
    ShieldAlert,
    Activity,
    CheckCircle2,
    AlertCircle,
} from 'lucide-react';
import {
    fetchAdminQueueStatus,
    setAdminQueueRate,
    setAdminQueuePaused,
    flushAdminQueue,
    ApiError,
    type AdminQueueStatus,
} from '@/lib/api';
import Spinner from '@/components/ui/Spinner';
import ConfirmationModal from '@/components/ui/ConfirmationModal';

const POLL_INTERVAL_MS = 5000;

export default function AdminQueueControllerPage() {
    const [status, setStatus] = useState<AdminQueueStatus | null>(null);
    const [releaseRate, setReleaseRate] = useState(500);
    const [error, setError] = useState<string | null>(null);
    const [noticeMessage, setNoticeMessage] = useState<string | null>(null);
    const [isApplyingRate, setIsApplyingRate] = useState(false);
    const [isTogglingPause, setIsTogglingPause] = useState(false);
    const [isFlushing, setIsFlushing] = useState(false);
    const [pauseConfirmOpen, setPauseConfirmOpen] = useState(false);
    const [flushConfirmOpen, setFlushConfirmOpen] = useState(false);
    const [, startTransition] = useTransition();
    // True while the admin has an unsaved slider edit — guards the periodic poll below from
    // clobbering it with the last-applied server value before they click Apply.
    const rateDirtyRef = useRef(false);

    const notify = (message: string) => {
        setNoticeMessage(message);
        setTimeout(() => setNoticeMessage(null), 3000);
    };

    // `startTransition` — not a state setter React tracks — owns the async fetch; the actual
    // setState calls only ever run after the await settles, so no setState happens
    // synchronously during the effect body itself.
    const loadStatus = useCallback(() => {
        startTransition(async () => {
            try {
                const res = await fetchAdminQueueStatus();
                setStatus(res);
                if (!rateDirtyRef.current) setReleaseRate(res.release_rate);
                setError(null);
            } catch {
                setError('Failed to load queue status. Check that the backend API is running.');
            }
        });
    }, []);

    useEffect(() => {
        loadStatus();
        const interval = setInterval(loadStatus, POLL_INTERVAL_MS);
        return () => clearInterval(interval);
    }, [loadStatus]);

    const handleApplyRateLimit = async () => {
        setIsApplyingRate(true);
        try {
            const res = await setAdminQueueRate(releaseRate);
            setStatus(res);
            rateDirtyRef.current = false;
            notify(`Successfully updated queue release rate to ${releaseRate} users/sec`);
        } catch (err) {
            notify(err instanceof ApiError ? err.message : 'Failed to update release rate');
        } finally {
            setIsApplyingRate(false);
        }
    };

    const confirmToggleQueuePause = async () => {
        if (!status) return;
        setIsTogglingPause(true);
        try {
            const res = await setAdminQueuePaused(!status.paused);
            setStatus(res);
            notify(res.paused ? 'EMERGENCY PAUSE: Queue dispatch halted!' : 'Queue line dispatch resumed.');
        } catch (err) {
            notify(err instanceof ApiError ? err.message : 'Failed to update pause state');
        } finally {
            setIsTogglingPause(false);
            setPauseConfirmOpen(false);
        }
    };

    const confirmFlush = async () => {
        setIsFlushing(true);
        try {
            const res = await flushAdminQueue();
            loadStatus();
            notify(`Flushed ${res.flushed_count.toLocaleString('en-US')} queued users across all queues.`);
        } catch (err) {
            notify(err instanceof ApiError ? err.message : 'Failed to flush queues');
        } finally {
            setIsFlushing(false);
            setFlushConfirmOpen(false);
        }
    };

    const isPaused = status?.paused ?? false;

    return (
        <div className="space-y-8 max-w-4xl mx-auto">
            <div>
                <h1 className="text-2xl font-black text-ink tracking-tight">Virtual Waiting Room Traffic Valve</h1>
                <p className="text-xs text-muted">Dynamically adjust user dispatch rate from Redis ZSET queue to checkout</p>
            </div>

            {error && (
                <div role="alert" className="p-4 bg-danger/10 border border-danger/30 rounded-2xl text-xs font-semibold text-danger flex items-center space-x-2">
                    <AlertCircle className="w-4 h-4" />
                    <span>{error}</span>
                </div>
            )}

            {noticeMessage && (
                <div className="p-4 bg-primary/10 border border-primary/40 rounded-2xl text-xs font-semibold text-primary flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{noticeMessage}</span>
                </div>
            )}

            {!status && !error && (
                <div className="p-16 grid place-items-center">
                    <Spinner />
                </div>
            )}

            {status && (
                <div className="bg-surface-alt border border-line p-6 sm:p-8 rounded-3xl space-y-8 shadow-2xl">
                    <div className="flex items-center justify-between border-b border-line pb-4">
                        <div className="flex items-center space-x-3">
                            <div className={`p-3 rounded-xl ${isPaused ? 'bg-warning/15 text-warning' : 'bg-success/15 text-success'}`}>
                                <Activity className="w-6 h-6" />
                            </div>
                            <div>
                                <span className="text-xs text-muted block font-mono">VALVE STATUS</span>
                                <strong className={`text-base font-bold ${isPaused ? 'text-warning' : 'text-success'}`}>
                                    {isPaused ? 'DISPATCH PAUSED' : 'DISPATCHING LIVE'}
                                </strong>
                            </div>
                        </div>

                        <div className="text-right font-mono text-xs">
                            <span className="text-muted block">Queue Backlog:</span>
                            <strong className="text-ink text-sm">{status.backlog.toLocaleString('en-US')} users</strong>
                        </div>
                    </div>

                    <div className="space-y-4 bg-surface p-6 rounded-2xl border border-line">
                        <div className="flex justify-between items-center text-xs font-bold text-ink">
                            <span className="flex items-center space-x-2">
                                <Sliders className="w-4 h-4 text-primary" />
                                <span>Token Bucket Release Rate Controller</span>
                            </span>
                            <span className="text-primary font-mono text-base">{releaseRate} users / second</span>
                        </div>

                        <input
                            type="range"
                            min="100"
                            max="2000"
                            step="50"
                            value={releaseRate}
                            onChange={(e) => {
                                rateDirtyRef.current = true;
                                setReleaseRate(Number(e.target.value));
                            }}
                            className="w-full h-2 bg-line rounded-lg appearance-none cursor-pointer accent-primary"
                        />

                        <div className="flex justify-between text-[10px] text-muted font-mono">
                            <span>100 req/s (Database Safe Mode)</span>
                            <span>1,000 req/s (Standard Peak)</span>
                            <span>2,000 req/s (Max Spurt)</span>
                        </div>

                        <div className="pt-2">
                            <button
                                onClick={handleApplyRateLimit}
                                disabled={isApplyingRate}
                                className="w-full py-3 bg-danger hover:opacity-90 disabled:opacity-50 text-white text-xs font-extrabold rounded-xl transition shadow-lg shadow-danger/20"
                            >
                                {isApplyingRate ? 'APPLYING...' : 'APPLY NEW DISPATCH RATE TO REDIS'}
                            </button>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <button
                            onClick={() => setPauseConfirmOpen(true)}
                            disabled={isTogglingPause}
                            className={`p-4 rounded-2xl text-xs font-bold flex items-center justify-center space-x-2 border transition disabled:opacity-50 ${
                                isPaused
                                    ? 'bg-success hover:opacity-90 text-white border-success'
                                    : 'bg-warning/15 hover:bg-warning/25 text-warning border-warning/40'
                            }`}
                        >
                            {isPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
                            <span>{isPaused ? 'RESUME QUEUE DISPATCH' : 'EMERGENCY PAUSE QUEUE'}</span>
                        </button>

                        <button
                            onClick={() => setFlushConfirmOpen(true)}
                            disabled={isFlushing}
                            className="p-4 bg-danger/10 hover:bg-danger/20 border border-danger/40 text-danger rounded-2xl text-xs font-bold flex items-center justify-center space-x-2 transition disabled:opacity-50"
                        >
                            <ShieldAlert className="w-4 h-4" />
                            <span>{isFlushing ? 'FLUSHING...' : 'EMERGENCY FLUSH ALL QUEUES'}</span>
                        </button>
                    </div>
                </div>
            )}

            <ConfirmationModal
                isOpen={pauseConfirmOpen}
                onClose={() => setPauseConfirmOpen(false)}
                onConfirm={confirmToggleQueuePause}
                title={isPaused ? 'Resume queue dispatch?' : 'Emergency pause queue dispatch?'}
                description={
                    isPaused
                        ? 'Users will start being released from the virtual waiting room again immediately.'
                        : 'Every event\'s virtual queue stops dispatching users to checkout immediately.'
                }
                confirmText={isPaused ? 'Resume Dispatch' : 'Pause Dispatch'}
                variant={isPaused ? 'info' : 'danger'}
                isLoading={isTogglingPause}
            />

            <ConfirmationModal
                isOpen={flushConfirmOpen}
                onClose={() => setFlushConfirmOpen(false)}
                onConfirm={confirmFlush}
                title="Flush every event's virtual queue?"
                description="This drops all queued users across every event and cannot be undone."
                confirmText="Flush All Queues"
                variant="danger"
                isLoading={isFlushing}
            />
        </div>
    );
}
