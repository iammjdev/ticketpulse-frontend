"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight, Users } from "lucide-react";
import { TicketEvent, formatTHB } from "@/lib/events";
import { cn } from "@/lib/utils";
import { useDictionary } from "@/store/useLanguageStore";

export default function HeroCarousel({ events }: { events: TicketEvent[] }) {
  const { t } = useDictionary();
  const [index, setIndex] = useState(0);
  const slides = events.slice(0, 3);

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((i) => (i + 1) % slides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [slides.length]);

  const active = slides[index];

  return (
    <section className="relative overflow-hidden" style={{ background: active.poster }}>
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/10" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
        <div className="max-w-xl">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white/15 text-white border border-white/25 backdrop-blur-sm">
            {t.home.featured} {active.category} · {active.dateRange}
          </span>

          <h1 className="mt-5 font-display text-3xl sm:text-5xl font-bold text-white leading-[1.1] tracking-tight">
            {active.artist}
          </h1>
          <p className="mt-2 text-lg sm:text-xl text-white/85 font-medium">{active.title}</p>

          <p className="mt-4 text-sm text-white/70 max-w-md leading-relaxed">
            {active.venue}, {active.city} · {t.home.startsFrom}{" "}
            <span className="font-mono text-white">{formatTHB(active.priceFrom)}</span>
          </p>

          <div className="mt-7 flex items-center gap-4">
            <Link
              href={`/queue/${active.id}`}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-accent to-primary text-white text-sm font-bold shadow-lg shadow-accent/30 hover:shadow-accent/50 hover:scale-[1.02] transition-all"
            >
              {t.home.bookTickets}
              <ArrowRight className="h-4 w-4" />
            </Link>

            {active.viewers && (
              <span className="inline-flex items-center gap-1.5 text-xs text-white/80">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
                </span>
                <Users className="h-3.5 w-3.5" />
                {active.viewers.toLocaleString()} {t.home.inQueueNow}
              </span>
            )}
          </div>
        </div>

        {/* Controls */}
        <div className="mt-10 flex items-center gap-3">
          <button
            type="button"
            aria-label="Previous slide"
            onClick={() => setIndex((i) => (i - 1 + slides.length) % slides.length)}
            className="grid place-items-center h-9 w-9 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            aria-label="Next slide"
            onClick={() => setIndex((i) => (i + 1) % slides.length)}
            className="grid place-items-center h-9 w-9 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
          >
            <ChevronRight className="h-4 w-4" />
          </button>

          <div className="flex items-center gap-1.5 ml-2">
            {slides.map((s, i) => (
              <button
                key={s.id}
                aria-label={`Go to slide ${i + 1}`}
                onClick={() => setIndex(i)}
                className={cn(
                  "h-1.5 rounded-full transition-all",
                  i === index ? "w-6 bg-white" : "w-1.5 bg-white/40"
                )}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
