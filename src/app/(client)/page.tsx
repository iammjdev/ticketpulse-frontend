"use client";

import HeroCarousel from "@/components/home/HeroCarousel";
import CategoryNav from "@/components/home/CategoryNav";
import EventSection from "@/components/home/EventSection";
import Newsletter from "@/components/home/Newsletter";
import { EVENTS, ON_SALE, COMING_SOON } from "@/lib/events";
import { useDictionary } from "@/store/useLanguageStore";

export default function HomePage() {
  const { t } = useDictionary();

  return (
      <>
        <HeroCarousel events={EVENTS} />

        {/* Ticket-stub perforation — signature divider between hero and the rest of the page */}
        <div className="tp-perforation" aria-hidden="true" />

        <CategoryNav />

        <EventSection
            title={t.home.onSaleNow}
            description={t.home.onSaleNowDesc}
            events={ON_SALE}
        />

        {COMING_SOON.length > 0 && (
            <EventSection
                title={t.home.comingSoon}
                description={t.home.comingSoonDesc}
                events={COMING_SOON}
                viewAllHref="/events?status=coming-soon"
            />
        )}

        <Newsletter />
      </>
  );
}
