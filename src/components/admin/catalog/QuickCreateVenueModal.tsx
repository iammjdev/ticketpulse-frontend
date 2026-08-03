'use client';

import React, { useEffect, useState } from 'react';
import { MapPin, AlertCircle } from 'lucide-react';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { createAdminVenue, ApiError } from '@/lib/api';
import type { AsyncComboboxOption } from '@/components/ui/AsyncCombobox';

interface QuickCreateVenueModalProps {
    open: boolean;
    initialName?: string;
    onClose: () => void;
    onCreated: (option: AsyncComboboxOption) => void;
}

export default function QuickCreateVenueModal({ open, initialName = '', onClose, onCreated }: QuickCreateVenueModalProps) {
    const [name, setName] = useState(initialName);
    const [address, setAddress] = useState('');
    const [city, setCity] = useState('');
    const [capacity, setCapacity] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (open) {
            setName(initialName);
            setAddress('');
            setCity('');
            setCapacity('');
            setError(null);
        }
    }, [open, initialName]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const trimmedName = name.trim();
        const trimmedAddress = address.trim();
        const parsedCapacity = parseInt(capacity, 10);
        if (!trimmedName || !trimmedAddress || !Number.isFinite(parsedCapacity) || parsedCapacity <= 0) {
            setError('Name, address, and a positive capacity are required.');
            return;
        }
        setSubmitting(true);
        setError(null);
        try {
            const res = await createAdminVenue({ name: trimmedName, address: trimmedAddress, city, capacity: parsedCapacity });
            onCreated({ id: res.venue.id, label: res.venue.name, sublabel: res.venue.city || res.venue.location });
            onClose();
        } catch (err) {
            setError(err instanceof ApiError ? err.message : 'Failed to create venue.');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <Modal open={open} onClose={onClose} labelledBy="quick-create-venue-title" title="New Venue" icon={<MapPin className="h-5 w-5" />}>
            <form onSubmit={handleSubmit} className="space-y-3">
                {error && (
                    <div role="alert" className="flex items-center gap-2 rounded-xl bg-danger/10 border border-danger/30 text-danger text-xs px-3 py-2">
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                        <span>{error}</span>
                    </div>
                )}
                <label className="block space-y-1">
                    <span className="text-xs font-semibold text-ink">Name</span>
                    <Input autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Union Hall" />
                </label>
                <label className="block space-y-1">
                    <span className="text-xs font-semibold text-ink">Address</span>
                    <Input value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Street address" />
                </label>
                <div className="grid grid-cols-2 gap-3">
                    <label className="block space-y-1">
                        <span className="text-xs font-semibold text-ink">City</span>
                        <Input value={city} onChange={(e) => setCity(e.target.value)} placeholder="Optional" />
                    </label>
                    <label className="block space-y-1">
                        <span className="text-xs font-semibold text-ink">Capacity</span>
                        <Input type="number" min={1} value={capacity} onChange={(e) => setCapacity(e.target.value)} placeholder="e.g. 5000" />
                    </label>
                </div>
                <Button type="submit" className="w-full" isLoading={submitting}>
                    Create Venue
                </Button>
            </form>
        </Modal>
    );
}
