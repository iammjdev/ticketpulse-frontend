'use client';

import React, { useState } from 'react';
import { Search, MapPin, Inbox, Pencil, Trash2, Plus, ChevronLeft, ChevronRight, AlertCircle } from 'lucide-react';
import Button from '@/components/ui/Button';
import MoreActionsDropdown from '@/components/ui/MoreActionsDropdown';
import ConfirmationModal from '@/components/ui/ConfirmationModal';
import VenueModal from './VenueModal';
import type { Venue } from '@/lib/api';

interface VenueTableProps {
    venues: Venue[] | null;
    total: number;
    page: number;
    totalPages: number;
    search: string;
    onSearchChange: (value: string) => void;
    onPageChange: (page: number) => void;
    onDeleteVenue: (id: string) => Promise<string | null>;
    onSaved: () => void;
}

export default function VenueTable({
    venues,
    total,
    page,
    totalPages,
    search,
    onSearchChange,
    onPageChange,
    onDeleteVenue,
    onSaved,
}: VenueTableProps) {
    const [formTarget, setFormTarget] = useState<Venue | 'new' | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<Venue | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const [rowError, setRowError] = useState<string | null>(null);

    const confirmDelete = async () => {
        if (!deleteTarget) return;
        setIsDeleting(true);
        setRowError(null);
        const failure = await onDeleteVenue(deleteTarget.id);
        setIsDeleting(false);
        if (failure) setRowError(failure);
        setDeleteTarget(null);
    };

    return (
        <div className="rounded-3xl border border-line bg-surface-alt p-6 shadow-2xl space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="flex items-center gap-2 text-xs font-bold text-ink">
                    <MapPin className="h-4 w-4 text-primary" />
                    <span>All Venues</span>
                    <span className="font-mono font-normal text-muted">({total})</span>
                </h3>
                <div className="flex items-center gap-2">
                    <div className="relative">
                        <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
                        <input
                            type="search"
                            value={search}
                            onChange={(e) => onSearchChange(e.target.value)}
                            placeholder="Search venues or cities…"
                            className="w-56 rounded-lg border border-line bg-surface py-1.5 pl-8 pr-3 text-xs text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/40"
                        />
                    </div>
                    <Button className="text-xs shrink-0" onClick={() => setFormTarget('new')}>
                        <Plus className="w-4 h-4" />
                        New Venue
                    </Button>
                </div>
            </div>

            {rowError && (
                <div role="alert" className="flex items-center gap-2 rounded-xl bg-danger/10 border border-danger/30 text-danger text-xs px-3 py-2">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    <span>{rowError}</span>
                </div>
            )}

            {!venues ? (
                <div className="space-y-2">
                    {Array.from({ length: 5 }).map((_, i) => (
                        <div key={i} className="tp-shimmer h-14 rounded-lg border border-line bg-surface" />
                    ))}
                </div>
            ) : venues.length === 0 ? (
                <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-line py-10 text-center">
                    <Inbox className="h-6 w-6 text-muted" />
                    <p className="text-xs text-muted">No venues match your filters.</p>
                </div>
            ) : (
                <div className="overflow-x-auto rounded-xl border border-line">
                    <table className="w-full min-w-[640px] text-left text-xs">
                        <thead className="bg-surface text-[10px] uppercase tracking-wide text-muted">
                            <tr>
                                <th className="px-3 py-2 font-semibold">Name</th>
                                <th className="px-3 py-2 font-semibold">Address</th>
                                <th className="px-3 py-2 font-semibold">City</th>
                                <th className="px-3 py-2 font-semibold text-right">Capacity</th>
                                <th className="px-3 py-2 font-semibold text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {venues.map((venue) => (
                                <tr key={venue.id} className="border-t border-line transition hover:bg-surface">
                                    <td className="px-3 py-2.5 font-semibold text-ink">{venue.name}</td>
                                    <td className="px-3 py-2.5 text-muted max-w-[220px] truncate">{venue.location}</td>
                                    <td className="px-3 py-2.5 text-muted">{venue.city || '—'}</td>
                                    <td className="px-3 py-2.5 text-right font-mono text-ink">{venue.capacity.toLocaleString('en-US')}</td>
                                    <td className="px-3 py-2.5 text-right">
                                        <div className="flex justify-end">
                                            <MoreActionsDropdown
                                                ariaLabel={`Actions for ${venue.name}`}
                                                items={[
                                                    { label: 'Edit venue', icon: <Pencil />, onClick: () => setFormTarget(venue) },
                                                    { label: 'Delete venue', icon: <Trash2 />, tone: 'danger', onClick: () => setDeleteTarget(venue) },
                                                ]}
                                            />
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {venues && venues.length > 0 && (
                <div className="flex items-center justify-between gap-3 pt-1">
                    <span className="text-[10px] font-mono text-muted">
                        Page {page} of {totalPages}
                    </span>
                    <div className="flex items-center gap-1.5">
                        <button
                            type="button"
                            disabled={page <= 1}
                            onClick={() => onPageChange(page - 1)}
                            aria-label="Previous page"
                            className="grid place-items-center h-7 w-7 rounded-lg border border-line text-muted hover:text-ink hover:bg-surface disabled:opacity-40 disabled:cursor-not-allowed transition"
                        >
                            <ChevronLeft className="h-3.5 w-3.5" />
                        </button>
                        <button
                            type="button"
                            disabled={page >= totalPages}
                            onClick={() => onPageChange(page + 1)}
                            aria-label="Next page"
                            className="grid place-items-center h-7 w-7 rounded-lg border border-line text-muted hover:text-ink hover:bg-surface disabled:opacity-40 disabled:cursor-not-allowed transition"
                        >
                            <ChevronRight className="h-3.5 w-3.5" />
                        </button>
                    </div>
                </div>
            )}

            <VenueModal
                open={formTarget !== null}
                venue={formTarget === 'new' ? null : formTarget}
                onClose={() => setFormTarget(null)}
                onCreated={() => {
                    setFormTarget(null);
                    onSaved();
                }}
            />

            <ConfirmationModal
                isOpen={!!deleteTarget}
                onClose={() => setDeleteTarget(null)}
                onConfirm={confirmDelete}
                title={`Delete "${deleteTarget?.name ?? ''}"?`}
                description="This cannot be undone, and only succeeds if the venue has no events."
                confirmText="Delete Venue"
                variant="danger"
                isLoading={isDeleting}
            />
        </div>
    );
}
