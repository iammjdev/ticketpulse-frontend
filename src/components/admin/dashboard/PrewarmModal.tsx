'use client';

import React, { useEffect, useState } from 'react';
import { Zap, AlertTriangle, Check } from 'lucide-react';
import { fetchEvents, fetchEventById, warmupTicketStock, ApiError } from '@/lib/api';
import type { EventSummary, Zone } from '@/lib/api';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';

const selectClass =
    'w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary disabled:opacity-50';
const labelClass = 'block text-xs font-semibold text-ink mb-1.5';

export default function PrewarmModal({ open, onClose }: { open: boolean; onClose: () => void }) {
    const [events, setEvents] = useState<EventSummary[] | null>(null);
    const [eventId, setEventId] = useState('');
    const [zones, setZones] = useState<Zone[] | null>(null);
    const [zoneId, setZoneId] = useState('');
    const [stock, setStock] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);

    // Opening the modal always follows a handleClose() reset (see below), so error/success/
    // events are already clean — this effect only needs to kick off the fetch.
    useEffect(() => {
        if (!open) return;
        let cancelled = false;
        fetchEvents()
            .then((res) => {
                if (!cancelled) setEvents(res.events);
            })
            .catch(() => {
                if (!cancelled) setEvents([]);
            });
        return () => {
            cancelled = true;
        };
    }, [open]);

    // Reset the stale zone list the moment the event selection changes, during render rather
    // than a synchronous effect setState — https://react.dev/learn/you-might-not-need-an-effect
    const [syncedEventId, setSyncedEventId] = useState(eventId);
    if (eventId !== syncedEventId) {
        setSyncedEventId(eventId);
        setZones(null);
        setZoneId('');
    }

    useEffect(() => {
        if (!eventId) return;
        let cancelled = false;
        fetchEventById(eventId)
            .then((res) => {
                if (!cancelled) setZones(res.event.zones);
            })
            .catch(() => {
                if (!cancelled) setZones([]);
            });
        return () => {
            cancelled = true;
        };
    }, [eventId]);

    const selectedZone = zones?.find((z) => z.id === zoneId) ?? null;

    const handleSubmit = async () => {
        if (!eventId || !zoneId || !stock) return;
        setSubmitting(true);
        setError(null);
        setSuccess(null);
        try {
            const res = await warmupTicketStock({ event_id: eventId, zone_id: zoneId, stock: Number(stock) });
            setSuccess(res.message);
        } catch (err) {
            setError(err instanceof ApiError ? err.message : 'Failed to reach the warmup endpoint.');
        } finally {
            setSubmitting(false);
        }
    };

    const handleClose = () => {
        setEventId('');
        setZoneId('');
        setStock('');
        setSuccess(null);
        setError(null);
        onClose();
    };

    return (
        <Modal
            open={open}
            onClose={handleClose}
            title="Pre-warm Redis Stock"
            description="Push a zone's ticket stock counter directly into Redis"
            icon={<Zap className="w-5 h-5" />}
            labelledBy="prewarm-modal-title"
        >
            <div className="space-y-4">
                <div>
                    <label className={labelClass}>Event</label>
                    <select value={eventId} onChange={(e) => setEventId(e.target.value)} className={selectClass} disabled={!events}>
                        <option value="">{events ? 'Select an event…' : 'Loading events…'}</option>
                        {events?.map((e) => (
                            <option key={e.id} value={e.id}>
                                {e.title}
                            </option>
                        ))}
                    </select>
                </div>

                <div>
                    <label className={labelClass}>Zone</label>
                    <select value={zoneId} onChange={(e) => setZoneId(e.target.value)} className={selectClass} disabled={!eventId || !zones}>
                        <option value="">{!eventId ? 'Select an event first' : zones ? 'Select a zone…' : 'Loading zones…'}</option>
                        {zones?.map((z) => (
                            <option key={z.id} value={z.id}>
                                {z.name} ({z.type})
                            </option>
                        ))}
                    </select>
                </div>

                <div>
                    <label className={labelClass}>Stock Quantity</label>
                    <Input
                        type="number"
                        min={0}
                        value={stock}
                        onChange={(e) => setStock(e.target.value)}
                        placeholder={selectedZone ? `Total capacity: ${selectedZone.total_capacity}` : '0'}
                    />
                </div>

                {error && (
                    <div className="flex items-start gap-2 rounded-xl border border-danger/30 bg-danger/10 p-3 text-xs text-danger">
                        <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                        <span>{error}</span>
                    </div>
                )}
                {success && (
                    <div className="flex items-start gap-2 rounded-xl border border-success/30 bg-success/10 p-3 text-xs text-success">
                        <Check className="w-4 h-4 shrink-0 mt-0.5" />
                        <span>{success}</span>
                    </div>
                )}

                <div className="flex gap-3 pt-1">
                    <Button variant="secondary" className="flex-1 text-xs" onClick={handleClose}>
                        Close
                    </Button>
                    <Button className="flex-1 text-xs" disabled={!eventId || !zoneId || !stock} isLoading={submitting} onClick={handleSubmit}>
                        <Zap className="w-3.5 h-3.5" />
                        Pre-warm Stock
                    </Button>
                </div>
            </div>
        </Modal>
    );
}
