'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Plus } from 'lucide-react';
import { getAdminEvents } from '@/lib/admin/eventsData';
import type { AdminEventRow } from '@/types/adminEvents';
import Button from '@/components/ui/Button';
import EventTable from '@/components/admin/events/EventTable';

export default function AdminEventsPage() {
    const [events, setEvents] = useState<AdminEventRow[] | null>(null);

    useEffect(() => {
        getAdminEvents().then(setEvents);
    }, []);

    return (
        <div className="space-y-8 max-w-6xl mx-auto">
            <div className="flex items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-black text-ink tracking-tight">Events Management</h1>
                    <p className="text-xs text-muted">Track ticket sales, revenue, and zone capacity across every event</p>
                </div>
                <Link href="/admin/events/create">
                    <Button className="text-xs shrink-0">
                        <Plus className="w-4 h-4" />
                        Create Event
                    </Button>
                </Link>
            </div>

            <EventTable events={events} />
        </div>
    );
}
