import HeroCarousel from "@/components/home/HeroCarousel";
import CategoryNav from "@/components/home/CategoryNav";
import EventSection from "@/components/home/EventSection";
import Newsletter from "@/components/home/Newsletter";
import { EVENTS, ON_SALE, COMING_SOON } from "@/lib/events";

export default function HomePage() {
  return (
      <>
        <HeroCarousel events={EVENTS} />

        {/* Ticket-stub perforation — signature divider between hero and the rest of the page */}
        <div className="tp-perforation" aria-hidden="true" />

        <CategoryNav />

        <EventSection
            title="On sale now"
            description="Grab tickets before they're gone — queueing is fair, first come first served."
            events={ON_SALE}
        />

        {COMING_SOON.length > 0 && (
            <EventSection
                title="Coming soon"
                description="Set a reminder and we'll notify you the moment tickets go live."
                events={COMING_SOON}
                viewAllHref="/events?status=coming-soon"
            />
        )}

        <Newsletter />
      </>
  );
}
