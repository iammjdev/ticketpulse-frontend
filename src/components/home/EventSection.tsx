"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { DisplayEvent } from "@/lib/events";
import EventCard from "./EventCard";
import { useDictionary } from "@/store/useLanguageStore";

export default function EventSection({
  title,
  description,
  events,
  viewAllHref = "/events",
}: {
  title: string;
  description?: string;
  events: DisplayEvent[];
  viewAllHref?: string;
}) {
  const { t } = useDictionary();

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex items-end justify-between gap-4 mb-6">
        <div>
          <h2 className="font-display text-2xl font-bold text-ink tracking-tight">{title}</h2>
          {description && <p className="text-sm text-muted mt-1">{description}</p>}
        </div>
        <Link
          href={viewAllHref}
          className="hidden sm:inline-flex items-center gap-1 text-sm font-semibold text-primary hover:text-primary-dark shrink-0"
        >
          {t.home.viewAll}
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {events.map((event) => (
          <EventCard key={event.id} event={event} />
        ))}
      </div>

      <Link
        href={viewAllHref}
        className="sm:hidden mt-6 flex items-center justify-center gap-1 text-sm font-semibold text-primary"
      >
        {t.home.viewAll}
        <ArrowRight className="h-3.5 w-3.5" />
      </Link>
    </section>
  );
}
