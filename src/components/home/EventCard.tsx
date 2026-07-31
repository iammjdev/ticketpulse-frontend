"use client";

import Link from "next/link";
import { MapPin, CalendarDays, ArrowRight, Bell } from "lucide-react";
import { TicketEvent, formatTHB } from "@/lib/events";
import { cn } from "@/lib/utils";
import { useDictionary } from "@/store/useLanguageStore";
import type { Dictionary } from "@/lib/i18n/dictionary";

const QUEUE_BADGE_STYLE: Record<TicketEvent["queueState"], { className: string; pulse?: boolean }> = {
  "on-sale": { className: "bg-success/15 text-success border-success/30" },
  "high-traffic": { className: "bg-danger/15 text-danger border-danger/30", pulse: true },
  "coming-soon": { className: "bg-gold/15 text-gold border-gold/30" },
  "sold-out": { className: "bg-surface-alt text-muted border-line" },
};

function badgeLabel(state: TicketEvent["queueState"], t: Dictionary) {
  switch (state) {
    case "on-sale":
      return t.home.statusAvailable;
    case "high-traffic":
      return t.home.statusHighTraffic;
    case "coming-soon":
      return t.home.statusComingSoon;
    case "sold-out":
      return t.home.statusSoldOut;
  }
}

export default function EventCard({ event }: { event: TicketEvent }) {
  const { t } = useDictionary();
  const badge = QUEUE_BADGE_STYLE[event.queueState];
  const isComingSoon = event.queueState === "coming-soon";

  return (
    <article className="group rounded-2xl border border-line bg-surface overflow-hidden hover:border-accent/50 hover:shadow-2xl hover:shadow-accent/10 hover:-translate-y-0.5 transition-all duration-300">
      {/* Poster */}
      <Link
        href={`/events/${event.id}`}
        className="relative block aspect-[3/4] p-5 flex flex-col justify-between"
        style={{ background: event.poster }}
      >
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />

        <div className="relative flex items-start justify-between">
          <span
            className={cn(
              "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wide border backdrop-blur-sm",
              badge.className
            )}
          >
            {badge.pulse && (
              <span className="relative flex h-1.5 w-1.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-danger opacity-75" />
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-danger" />
              </span>
            )}
            {badgeLabel(event.queueState, t)}
          </span>
          <span className="font-mono text-[11px] font-semibold text-white/90 bg-black/30 backdrop-blur-sm rounded-md px-2 py-1">
            {event.category}
          </span>
        </div>

        <div className="relative">
          <p className="font-display text-white/70 text-xs font-semibold tracking-widest uppercase">
            {event.artist}
          </p>
          <h3 className="font-display text-white text-xl font-bold leading-tight mt-1">
            {event.title}
          </h3>
        </div>
      </Link>

      {/* Details */}
      <div className="p-4 space-y-3">
        <div className="space-y-1.5 text-xs text-muted">
          <div className="flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-primary shrink-0" />
            <span className="truncate">{event.venue}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <CalendarDays className="h-3.5 w-3.5 text-accent shrink-0" />
            <span>{event.dateRange}</span>
          </div>
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-line">
          <div>
            <p className="text-[11px] text-muted">{t.home.startsFrom}</p>
            <p className="font-mono text-sm font-bold text-success">{formatTHB(event.priceFrom)}</p>
          </div>
          <Link
            href={isComingSoon ? `/events/${event.id}` : `/queue/${event.id}`}
            className={cn(
              "inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-colors",
              isComingSoon
                ? "bg-surface-alt text-ink hover:bg-line"
                : "bg-gradient-to-r from-accent to-primary text-white hover:opacity-90"
            )}
          >
            {isComingSoon ? (
              <>
                <Bell className="h-3.5 w-3.5" />
                {t.home.notifyMe}
              </>
            ) : (
              <>
                {t.home.getTickets}
                <ArrowRight className="h-3.5 w-3.5" />
              </>
            )}
          </Link>
        </div>
      </div>
    </article>
  );
}
