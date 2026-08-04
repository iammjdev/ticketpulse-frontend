'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { fetchAdminVenues, deleteAdminVenue, ApiError } from '@/lib/api';
import type { Venue } from '@/lib/api';
import { useDictionary } from '@/store/useLanguageStore';
import { toast } from '@/store/useToastStore';
import VenueTable from '@/components/admin/catalog/VenueTable';

const PAGE_LIMIT = 20;

function errorMessage(err: unknown, fallback: string): string {
    return err instanceof ApiError ? err.message : fallback;
}

export default function AdminVenuesPage() {
    const { t } = useDictionary();
    const [venues, setVenues] = useState<Venue[] | null>(null);
    const [total, setTotal] = useState(0);
    const [totalPages, setTotalPages] = useState(1);
    const [search, setSearch] = useState('');
    // Single source of truth for the actual fetch params (search + page), updated atomically
    // so a search change and its page-1 reset always land in the same state update — never as
    // two separate effects that could fetch with a stale page number before the reset lands.
    const [query, setQuery] = useState({ search: '', page: 1 });
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const id = setTimeout(() => {
            setQuery((prev) => (prev.search === search ? prev : { search, page: 1 }));
        }, 300);
        return () => clearTimeout(id);
    }, [search]);

    const loadVenues = useCallback(() => {
        (async () => {
            try {
                const res = await fetchAdminVenues({ search: query.search, page: query.page, limit: PAGE_LIMIT });
                const pages = Math.max(1, res.total_pages);
                if (query.page > pages) {
                    setQuery((prev) => ({ ...prev, page: pages }));
                    return;
                }
                setVenues(res.venues);
                setTotal(res.total);
                setTotalPages(pages);
                setError(null);
            } catch {
                setVenues([]);
                setError('Failed to load venues. Check that the backend API is running.');
            }
        })();
    }, [query]);

    useEffect(() => {
        loadVenues();
    }, [loadVenues]);

    const handleDeleteVenue = async (id: string) => {
        try {
            await deleteAdminVenue(id);
            toast.success('Venue deleted.');
            loadVenues();
            return null;
        } catch (err) {
            const message = errorMessage(err, 'Failed to delete venue.');
            toast.error(message);
            return message;
        }
    };

    return (
        <div className="space-y-8 max-w-6xl mx-auto">
            <div>
                <h1 className="text-2xl font-black text-ink tracking-tight">{t.admin.venues.title}</h1>
                <p className="text-xs text-muted">{t.admin.venues.subtitle}</p>
            </div>

            {error && (
                <div role="alert" className="p-4 rounded-2xl bg-danger/10 border border-danger/30 text-danger text-sm font-semibold">
                    {error}
                </div>
            )}

            <VenueTable
                venues={venues}
                total={total}
                page={query.page}
                totalPages={totalPages}
                search={search}
                onSearchChange={setSearch}
                onPageChange={(p) => setQuery((prev) => ({ ...prev, page: p }))}
                onDeleteVenue={handleDeleteVenue}
                onSaved={loadVenues}
            />
        </div>
    );
}
