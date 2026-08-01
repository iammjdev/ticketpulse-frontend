"use client";

import Link from "next/link";
import {
  Music,
  Trophy,
  Drama,
  PartyPopper,
  GraduationCap,
  Palette,
  type LucideIcon,
} from "lucide-react";
import { CATEGORIES } from "@/lib/events";
import { useDictionary } from "@/store/useLanguageStore";

const ICONS: Record<string, LucideIcon> = {
  Music,
  Trophy,
  Drama,
  PartyPopper,
  GraduationCap,
  Palette,
};

export default function CategoryNav() {
  const { t } = useDictionary();

  return (
    <nav aria-label="Browse by category" className="border-b border-line bg-surface">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex gap-2 py-4 overflow-x-auto tp-scroll-rail">
          <Link
            href="/events"
            className="flex items-center gap-2 shrink-0 px-4 py-2 rounded-full border border-primary/40 bg-primary/10 text-sm font-semibold text-primary hover:bg-primary/20 transition-colors"
          >
            {t.home.allEvents}
          </Link>
          {CATEGORIES.map(({ label, icon }) => {
            const Icon = ICONS[icon];
            return (
              <Link
                key={label}
                href={`/events?category=${encodeURIComponent(label.toLowerCase())}`}
                className="flex items-center gap-2 shrink-0 px-4 py-2 rounded-full border border-line bg-surface-alt/60 text-sm font-medium text-ink/80 hover:border-primary/40 hover:text-primary hover:bg-primary/5 transition-colors"
              >
                <Icon className="h-4 w-4" />
                {label}
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
