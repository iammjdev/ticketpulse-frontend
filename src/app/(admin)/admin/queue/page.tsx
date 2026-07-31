'use client';

import React, { useState } from 'react';
import {
    Sliders,
    Pause,
    Play,
    ShieldAlert,
    Activity,
    CheckCircle2
} from 'lucide-react';

export default function AdminQueueControllerPage() {
    const [releaseRate, setReleaseRate] = useState(500);
    const [isPaused, setIsPaused] = useState(false);
    const [noticeMessage, setNoticeMessage] = useState<string | null>(null);

    const handleApplyRateLimit = async () => {
        // Simulate API call to Go Backend to update Redis Rate Limiter Bucket
        setNoticeMessage(`Successfully updated queue release rate to ${releaseRate} req/s`);
        setTimeout(() => setNoticeMessage(null), 3000);
    };

    const toggleQueuePause = () => {
        setIsPaused(!isPaused);
        setNoticeMessage(!isPaused ? 'EMERGENCY PAUSE: Queue dispatch halted!' : 'Queue line dispatch resumed.');
        setTimeout(() => setNoticeMessage(null), 3000);
    };

    return (
        <div className="space-y-8 max-w-4xl mx-auto">
            <div>
                <h1 className="text-2xl font-black text-ink tracking-tight">Virtual Waiting Room Traffic Valve</h1>
                <p className="text-xs text-muted">Dynamically adjust user dispatch rate from Redis ZSET queue to checkout</p>
            </div>

            {/* Notice Alert Banner */}
            {noticeMessage && (
                <div className="p-4 bg-primary/10 border border-primary/40 rounded-2xl text-xs font-semibold text-primary flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{noticeMessage}</span>
                </div>
            )}

            {/* Queue Controller Dashboard Card */}
            <div className="bg-surface-alt border border-line p-6 sm:p-8 rounded-3xl space-y-8 shadow-2xl">

                {/* Status Header */}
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
                        <strong className="text-ink text-sm">12,450 users</strong>
                    </div>
                </div>

                {/* Rate Limiter Interactive Slider */}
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
                        onChange={(e) => setReleaseRate(Number(e.target.value))}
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
                            className="w-full py-3 bg-danger hover:opacity-90 text-white text-xs font-extrabold rounded-xl transition shadow-lg shadow-danger/20"
                        >
                            APPLY NEW DISPATCH RATE TO REDIS
                        </button>
                    </div>
                </div>

                {/* Emergency Action Control Buttons */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <button
                        onClick={toggleQueuePause}
                        className={`p-4 rounded-2xl text-xs font-bold flex items-center justify-center space-x-2 border transition ${
                            isPaused
                                ? 'bg-success hover:opacity-90 text-white border-success'
                                : 'bg-warning/15 hover:bg-warning/25 text-warning border-warning/40'
                        }`}
                    >
                        {isPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
                        <span>{isPaused ? 'RESUME QUEUE DISPATCH' : 'EMERGENCY PAUSE QUEUE'}</span>
                    </button>

                    <button
                        onClick={() => setNoticeMessage('Redis ZSET queue cleared successfully.')}
                        className="p-4 bg-danger/10 hover:bg-danger/20 border border-danger/40 text-danger rounded-2xl text-xs font-bold flex items-center justify-center space-x-2 transition"
                    >
                        <ShieldAlert className="w-4 h-4" />
                        <span>EMERGENCY FLUSH ALL QUEUES</span>
                    </button>
                </div>

            </div>
        </div>
    );
}
