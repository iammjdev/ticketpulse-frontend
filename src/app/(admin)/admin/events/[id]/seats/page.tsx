'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ChevronLeft, AlertTriangle } from 'lucide-react';
import { getAdminEventById } from '@/lib/admin/eventsData';
import { fetchEventById } from '@/lib/api';
import type { EventDetail } from '@/lib/api';
import type { AdminEventRow, AdminZoneRow } from '@/types/adminEvents';
import Spinner from '@/components/ui/Spinner';
import ZoneConfigurator from '@/components/admin/events/ZoneConfigurator';

/** Adapts the real backend's EventDetail (GET /api/v1/events/:id) into the AdminEventRow
 * shape ZoneConfigurator expects — used as a fallback for events not present in the mock
 * events-list generator (e.g. one just created through the wizard). */
function fromEventDetail(detail: EventDetail): AdminEventRow {
    const zones: AdminZoneRow[] = detail.zones.map((z) => ({
        id: z.id,
        name: z.name,
        type: z.type,
        price: z.price,
        totalCapacity: z.total_capacity,
        sold: Math.max(0, z.total_capacity - z.available_seats),
    }));

    return {
        id: detail.id,
        title: detail.title,
        description: detail.description,
        bannerUrl: detail.banner_url,
        category: 'Concert',
        venue: detail.venue,
        eventDate: detail.event_date,
        status: detail.status,
        zones,
        ticketsSold: zones.reduce((sum, z) => sum + z.sold, 0),
        totalCapacity: zones.reduce((sum, z) => sum + z.totalCapacity, 0),
        revenue: zones.reduce((sum, z) => sum + z.sold * z.price, 0),
        createdAt: detail.event_date,
    };
}

export default function EventSeatsPage() {
    const params = useParams<{ id: string }>();
    const eventId = params.id;
    const [event, setEvent] = useState<AdminEventRow | null>(null);
    const [status, setStatus] = useState<'loading' | 'ready' | 'not-found'>('loading');

    const loadEvent = useCallback(async () => {
        const mock = await getAdminEventById(eventId);
        if (mock) {
            setEvent(mock);
            setStatus('ready');
            return;
        }
        try {
            const res = await fetchEventById(eventId);
            setEvent(fromEventDetail(res.event));
            setStatus('ready');
        } catch {
            setStatus('not-found');
        }
    }, [eventId]);

    useEffect(() => {
        let cancelled = false;
        (async () => {
            const mock = await getAdminEventById(eventId);
            if (cancelled) return;
            if (mock) {
                setEvent(mock);
                setStatus('ready');
                return;
            }
            try {
                const res = await fetchEventById(eventId);
                if (cancelled) return;
                setEvent(fromEventDetail(res.event));
                setStatus('ready');
            } catch {
                if (!cancelled) setStatus('not-found');
            }
        })();
        return () => {
            cancelled = true;
        };
    }, [eventId]);

    return (
        <div className="space-y-8 max-w-6xl mx-auto">
            <div>
                <Link href="/admin/events" className="inline-flex items-center gap-1 text-[11px] font-semibold text-muted hover:text-ink transition mb-3">
                    <ChevronLeft className="w-3.5 h-3.5" />
                    Back to Events
                </Link>
                <h1 className="text-2xl font-black text-ink tracking-tight">Zone &amp; Seat Configurator</h1>
                <p className="text-xs text-muted">Edit capacity and pricing per zone, then push stock counters into Redis</p>
            </div>

            {status === 'loading' && (
                <div className="p-16 grid place-items-center">
                    <Spinner />
                </div>
            )}

            {status === 'not-found' && (
                <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-line py-16 text-center">
                    <AlertTriangle className="w-6 h-6 text-muted" />
                    <p className="text-xs text-muted">Event not found.</p>
                </div>
            )}

            {status === 'ready' && event && <ZoneConfigurator event={event} onZonesChanged={loadEvent} />}
        </div>
    );
}
