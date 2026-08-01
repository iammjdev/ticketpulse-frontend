import Link from "next/link";
import { Ticket, MessageCircle, Camera, Video } from "lucide-react";

const COLUMNS: { title: string; links: { label: string; href: string }[] }[] = [
  {
    title: "Categories",
    links: [
      { label: "Concerts", href: "/events?category=concert" },
      { label: "Sports", href: "/events?category=sports" },
      { label: "Theatre & Arts", href: "/events?category=theatre" },
      { label: "Festivals", href: "/events?category=festival" },
    ],
  },
  {
    title: "Support",
    links: [
      { label: "Help centre", href: "/help" },
      { label: "How queueing works", href: "/help/queueing" },
      { label: "Refunds & exchanges", href: "/help/refunds" },
      { label: "Contact us", href: "/contact" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About TicketPulse", href: "/about" },
      { label: "Sell tickets with us", href: "/organizers" },
      { label: "Careers", href: "/careers" },
      { label: "Press", href: "/press" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Terms of service", href: "/terms" },
      { label: "Privacy policy", href: "/privacy" },
      { label: "Ticket guarantee", href: "/guarantee" },
    ],
  },
];

export default function ClientFooter() {
  return (
    <footer className="bg-surface border-t border-line text-muted">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-2 md:grid-cols-6 gap-8">
          <div className="col-span-2">
            <Link href="/" className="flex items-center gap-2.5">
              <span className="grid place-items-center h-9 w-9 rounded-xl bg-gradient-to-tr from-accent to-primary">
                <Ticket className="h-4.5 w-4.5 text-white" />
              </span>
              <span className="font-display font-bold text-lg text-ink">TicketPulse</span>
            </Link>
            <p className="mt-3 text-sm leading-relaxed max-w-xs">
              Thailand&apos;s real-time ticketing platform for concerts, sport and live
              entertainment — built for fair access during high-demand on-sales.
            </p>
            <div className="flex items-center gap-3 mt-5">
              {[MessageCircle, Camera, Video].map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  aria-label="Social link"
                  className="grid place-items-center h-9 w-9 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          {COLUMNS.map((col) => (
            <div key={col.title}>
              <h3 className="text-ink text-sm font-semibold mb-3">{col.title}</h3>
              <ul className="space-y-2.5">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link href={link.href} className="text-sm hover:text-ink transition-colors">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <p>© {new Date().getFullYear()} TicketPulse. All rights reserved.</p>
          <div className="flex items-center gap-2 text-white/50">
            <span className="px-2.5 py-1 rounded-md bg-white/5">VISA</span>
            <span className="px-2.5 py-1 rounded-md bg-white/5">Mastercard</span>
            <span className="px-2.5 py-1 rounded-md bg-white/5">PromptPay</span>
            <span className="px-2.5 py-1 rounded-md bg-white/5">TrueMoney</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
