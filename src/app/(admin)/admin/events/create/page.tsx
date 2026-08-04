'use client';

import React from 'react';
import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';
import CreateEventWizard from '@/components/admin/events/CreateEventWizard';

export default function CreateEventPage() {
    return (
        <div className="space-y-8">
            <div className="hidden md:block">
                <Link href="/admin/events" className="inline-flex items-center gap-1 text-[11px] font-semibold text-muted hover:text-ink transition mb-3">
                    <ChevronLeft className="w-3.5 h-3.5" />
                    Back to Events
                </Link>
                <h1 className="text-2xl font-black text-ink tracking-tight">Create New Event</h1>
                <p className="text-xs text-muted">Publish an event with venue, schedule, and zone pricing in three steps</p>
            </div>

            <CreateEventWizard />
        </div>
    );
}
