"use client";

import { useEffect, useState } from "react";
import HeroCarousel from "@/components/client/HeroCarousel";
import CategoryNav from "@/components/client/CategoryNav";
import EventSection from "@/components/client/EventSection";
import NewsSection from "@/components/client/NewsSection";
import Newsletter from "@/components/client/Newsletter";
import { fetchEvents } from "@/lib/api";
import { toDisplayEvent, type DisplayEvent } from "@/lib/events";
import { useDictionary } from "@/store/useLanguageStore";

function HomeSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="h-[420px] bg-surface-alt" />
      <div className="tp-perforation" aria-hidden="true" />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="h-7 w-56 bg-surface-alt rounded-lg mb-6" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="aspect-[3/4] rounded-2xl bg-surface-alt border border-line" />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function HomePage() {
  const { t } = useDictionary();
  const [events, setEvents] = useState<DisplayEvent[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetchEvents();
        if (!cancelled) setEvents(res.events.map(toDisplayEvent));
      } catch {
        if (!cancelled) setLoadError("Failed to load events. Please try again shortly.");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  if (loadError) {
    return (
      <div className="min-h-[60vh] grid place-items-center text-center px-6">
        <p className="text-sm text-danger">{loadError}</p>
      </div>
    );
  }

  if (!events) {
    return <HomeSkeleton />;
  }

  const onSale = events.filter((e) => e.queueState !== "coming-soon");
  const comingSoon = events.filter((e) => e.queueState === "coming-soon");

  return (
    <>
      <HeroCarousel events={events} />

      {/* Ticket-stub perforation — signature divider between hero and the rest of the page */}
      <div className="tp-perforation" aria-hidden="true" />

      <CategoryNav />

      <EventSection
        title={t.home.onSaleNow}
        description={t.home.onSaleNowDesc}
        events={onSale}
      />

      {comingSoon.length > 0 && (
        <EventSection
          title={t.home.comingSoon}
          description={t.home.comingSoonDesc}
          events={comingSoon}
          viewAllHref="/events?status=coming-soon"
        />
      )}

      <NewsSection />

      <Newsletter />
    </>
  );
}
