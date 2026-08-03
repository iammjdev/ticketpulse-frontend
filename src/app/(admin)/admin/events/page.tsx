'use client';

import React, { useCallback, useEffect, useState, useTransition } from 'react';
import Link from 'next/link';
import { Plus } from 'lucide-react';
import {
    fetchAdminEvents,
    updateAdminEvent,
    transitionEventStatus,
    deleteAdminEvent,
    ApiError,
    type AdminEventSummary,
    type EventStatus,
} from '@/lib/api';
import { useDictionary } from '@/store/useLanguageStore';
import { toast } from '@/store/useToastStore';
import type { AdminEventRow } from '@/types/adminEvents';
import Button from '@/components/ui/Button';
import EventTable, { type EditEventInput } from '@/components/admin/events/EventTable';

function fromAdminEventSummary(e: AdminEventSummary): AdminEventRow {
    return {
        id: e.id,
        title: e.title,
        description: '',
        bannerUrl: e.banner_url,
        category: e.category,
        venue: { id: '', name: e.venue_name, location: e.venue_location, capacity: 0, city: '', map_url: '' },
        eventDate: e.event_date,
        status: e.status,
        zones: [],
        ticketsSold: e.tickets_sold,
        totalCapacity: e.total_capacity,
        revenue: e.revenue,
        createdAt: e.event_date,
    };
}

function errorMessage(err: unknown, fallback: string): string {
    return err instanceof ApiError ? err.message : fallback;
}

export default function AdminEventsPage() {
    const { t } = useDictionary();
    const [events, setEvents] = useState<AdminEventRow[] | null>(null);
    const [error, setError] = useState<string | null>(null);

    const [, startTransition] = useTransition();

    // `startTransition` — not a state setter React tracks — owns the async fetch; the actual
    // setState calls only ever run after the await settles, so no setState happens
    // synchronously during the effect body itself.
    const loadEvents = useCallback(() => {
        startTransition(async () => {
            try {
                const res = await fetchAdminEvents({ limit: 100 });
                setEvents(res.events.map(fromAdminEventSummary));
                setError(null);
            } catch {
                setEvents([]);
                setError('Failed to load events. Check that the backend API is running.');
            }
        });
    }, []);

    useEffect(() => {
        loadEvents();
    }, [loadEvents]);

    // Status/metadata changes are re-aggregated server-side (sold/revenue/capacity), so a
    // full reload keeps the table's computed columns accurate rather than patching them locally.
    const handleStatusChange = async (eventId: string, status: EventStatus) => {
        try {
            await transitionEventStatus(eventId, status);
            await loadEvents();
            toast.success(`Event status changed to ${status.replace('_', ' ')}.`);
            return null;
        } catch (err) {
            const message = errorMessage(err, 'Failed to update event status.');
            toast.error(message);
            return message;
        }
    };

    const handleEditEvent = async (eventId: string, input: EditEventInput) => {
        try {
            await updateAdminEvent(eventId, {
                venue_id: input.venueId,
                category_id: input.categoryId,
                title: input.title,
                description: input.description,
                banner_url: input.bannerUrl,
                description_rich: input.descriptionRich,
                event_date: input.eventDate,
                requires_id_verification: input.requiresIdVerification,
            });
            await loadEvents();
            toast.success('Event updated.');
            return null;
        } catch (err) {
            const message = errorMessage(err, 'Failed to update event.');
            toast.error(message);
            return message;
        }
    };

    const handleDeleteEvent = async (eventId: string) => {
        try {
            await deleteAdminEvent(eventId);
            setEvents((prev) => prev?.filter((e) => e.id !== eventId) ?? prev);
            toast.success('Event deleted.');
            return null;
        } catch (err) {
            const message = errorMessage(err, 'Failed to delete event.');
            toast.error(message);
            return message;
        }
    };

    return (
        <div className="space-y-8 max-w-6xl mx-auto">
            <div className="flex items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-black text-ink tracking-tight">{t.admin.events.title}</h1>
                    <p className="text-xs text-muted">{t.admin.events.subtitle}</p>
                </div>
                <Link href="/admin/events/create">
                    <Button className="text-xs shrink-0">
                        <Plus className="w-4 h-4" />
                        {t.admin.common.createEvent}
                    </Button>
                </Link>
            </div>

            {error && (
                <div role="alert" className="p-4 rounded-2xl bg-danger/10 border border-danger/30 text-danger text-sm font-semibold">
                    {error}
                </div>
            )}

            <EventTable events={events} onStatusChange={handleStatusChange} onEditEvent={handleEditEvent} onDeleteEvent={handleDeleteEvent} />
        </div>
    );
}
