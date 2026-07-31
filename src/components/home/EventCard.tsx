import Link from "next/link";
import { MapPin, CalendarDays, ArrowRight, Bell } from "lucide-react";
import { TicketEvent, formatTHB } from "@/lib/events";
import { cn } from "@/lib/utils";

const QUEUE_BADGE: Record<TicketEvent["queueState"], { label: string; className: string; pulse?: boolean }> = {
  "on-sale": { label: "On sale", className: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  "high-traffic": { label: "High demand", className: "bg-rose-50 text-rose-700 border-rose-200", pulse: true },
  "coming-soon": { label: "Coming soon", className: "bg-amber-50 text-amber-700 border-amber-200" },
  "sold-out": { label: "Sold out", className: "bg-slate-100 text-slate-500 border-slate-200" },
};

export default function EventCard({ event }: { event: TicketEvent }) {
  const badge = QUEUE_BADGE[event.queueState];
  const isComingSoon = event.queueState === "coming-soon";

  return (
    <article className="group rounded-2xl border border-line bg-surface overflow-hidden hover:shadow-lg hover:shadow-ink/5 hover:-translate-y-0.5 transition-all duration-200">
      {/* Poster */}
      <Link
        href={`/events/${event.id}`}
        className="relative block aspect-[4/3] p-5 flex flex-col justify-between"
        style={{ background: event.poster }}
      >
        <div className="flex items-start justify-between">
          <span
            className={cn(
              "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wide border backdrop-blur bg-white/90",
              badge.className
            )}
          >
            {badge.pulse && (
              <span className="relative flex h-1.5 w-1.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-500 opacity-75" />
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-rose-500" />
              </span>
            )}
            {badge.label}
          </span>
          <span className="font-mono text-[11px] font-semibold text-white/90 bg-black/20 rounded-md px-2 py-1">
            {event.category}
          </span>
        </div>

        <div>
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
            <p className="text-[11px] text-muted">Starts from</p>
            <p className="font-mono text-sm font-bold text-ink">{formatTHB(event.priceFrom)}</p>
          </div>
          <Link
            href={isComingSoon ? `/events/${event.id}` : `/queue/${event.id}`}
            className={cn(
              "inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-colors",
              isComingSoon
                ? "bg-surface-alt text-ink hover:bg-line"
                : "bg-primary text-white hover:bg-primary-dark"
            )}
          >
            {isComingSoon ? (
              <>
                <Bell className="h-3.5 w-3.5" />
                Notify me
              </>
            ) : (
              <>
                Get tickets
                <ArrowRight className="h-3.5 w-3.5" />
              </>
            )}
          </Link>
        </div>
      </div>
    </article>
  );
}
