"use client";

import { useState } from "react";
import Link from "next/link";
import { Ticket, Search, Menu, X, User } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { label: "Concerts", href: "/events?category=concert" },
  { label: "Sports", href: "/events?category=sports" },
  { label: "Theatre & Arts", href: "/events?category=theatre" },
  { label: "Festivals", href: "/events?category=festival" },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-surface/95 backdrop-blur border-b border-line">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="h-16 flex items-center gap-4 sm:gap-8">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 shrink-0" onClick={() => setMenuOpen(false)}>
            <span className="grid place-items-center h-9 w-9 rounded-xl bg-gradient-to-tr from-primary to-accent shadow-sm shadow-primary/30">
              <Ticket className="h-4.5 w-4.5 text-white" />
            </span>
            <span className="font-display font-bold text-lg tracking-tight text-ink">
              TicketPulse
            </span>
          </Link>

          {/* Primary nav (desktop) */}
          <nav className="hidden lg:flex items-center gap-1">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="px-3 py-2 rounded-lg text-sm font-medium text-ink/70 hover:text-ink hover:bg-surface-alt transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Search (desktop) */}
          <div className="hidden md:flex flex-1 max-w-sm ml-auto">
            <label className="relative w-full">
              <Search className="h-4 w-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                placeholder="Search artists, venues, events"
                className="w-full rounded-xl border border-line bg-surface-alt/60 pl-9 pr-3 py-2 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
              />
            </label>
          </div>

          {/* Auth actions (desktop) */}
          <div className="hidden md:flex items-center gap-2 ml-auto md:ml-0 shrink-0">
            <Link
              href="/my-tickets"
              className="px-3.5 py-2 rounded-xl text-sm font-semibold text-ink/80 hover:text-ink hover:bg-surface-alt transition-colors"
            >
              My tickets
            </Link>
            <Link
              href="/login"
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-white bg-ink hover:bg-primary transition-colors"
            >
              <User className="h-4 w-4" />
              Sign in
            </Link>
          </div>

          {/* Mobile toggle */}
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            className="ml-auto md:hidden grid place-items-center h-10 w-10 rounded-lg hover:bg-surface-alt"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      <div
        className={cn(
          "md:hidden overflow-hidden border-t border-line bg-surface transition-[max-height] duration-300 ease-in-out",
          menuOpen ? "max-h-[26rem]" : "max-h-0 border-t-0"
        )}
      >
        <div className="px-4 py-4 space-y-4">
          <label className="relative block">
            <Search className="h-4 w-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              placeholder="Search artists, venues, events"
              className="w-full rounded-xl border border-line bg-surface-alt/60 pl-9 pr-3 py-2.5 text-sm placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
          </label>

          <nav className="flex flex-col">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="px-2 py-2.5 rounded-lg text-sm font-medium text-ink/80 hover:bg-surface-alt"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2 pt-2 border-t border-line">
            <Link
              href="/my-tickets"
              onClick={() => setMenuOpen(false)}
              className="flex-1 text-center px-4 py-2.5 rounded-xl text-sm font-semibold text-ink bg-surface-alt"
            >
              My tickets
            </Link>
            <Link
              href="/login"
              onClick={() => setMenuOpen(false)}
              className="flex-1 text-center px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-ink"
            >
              Sign in
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
