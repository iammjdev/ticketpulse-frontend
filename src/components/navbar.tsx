"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Ticket, Search, Menu, X, Sun, Moon, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/useAuthStore";
import { useQueueStore } from "@/store/useQueueStore";
import { useSeatStore } from "@/store/useSeatStore";
import { useThemeStore } from "@/store/useThemeStore";
import { useDictionary, useLanguageStore } from "@/store/useLanguageStore";
import type { Lang } from "@/lib/i18n/dictionary";
import ProfileDropdown, { TIER_BADGE_CLASS } from "@/components/navbar/ProfileDropdown";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, logout, fetchMe } = useAuthStore();
  const resetQueue = useQueueStore((s) => s.reset);
  const clearSeats = useSeatStore((s) => s.clearSelection);
  const { theme, toggleTheme } = useThemeStore();
  const { t, lang } = useDictionary();
  const setLanguage = useLanguageStore((s) => s.setLanguage);

  // Refresh the session from the backend on first load (e.g. a hard refresh) so a
  // stale/expired token doesn't leave the UI stuck showing a locally-cached user.
  useEffect(() => {
    fetchMe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const navLinks = [
    { label: t.navbar.concerts, href: "/events?category=concert" },
    { label: t.navbar.festivals, href: "/events?category=festival" },
    { label: t.navbar.myPasses, href: "/my-tickets" },
  ];

  const handleMobileLogout = () => {
    logout();
    resetQueue();
    clearSeats();
    setMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-surface/80 backdrop-blur-md border-b border-line">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="h-16 flex items-center gap-4 sm:gap-8">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 shrink-0" onClick={() => setMenuOpen(false)}>
            <span className="grid place-items-center h-9 w-9 rounded-xl bg-gradient-to-tr from-accent to-primary shadow-lg shadow-accent/30">
              <Ticket className="h-4.5 w-4.5 text-white" />
            </span>
            <span className="font-display font-bold text-lg tracking-tight text-ink">
              TicketPulse
            </span>
          </Link>

          {/* Center: search + category links (desktop) */}
          <div className="hidden lg:flex flex-1 items-center justify-center gap-6">
            <nav className="flex items-center gap-1 shrink-0">
              {navLinks.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  className="px-3 py-2 rounded-lg text-sm font-medium text-muted hover:text-ink hover:bg-surface-alt transition-colors"
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            <label className="relative w-full max-w-sm">
              <Search className="h-4 w-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                placeholder={t.navbar.searchPlaceholder}
                className="w-full rounded-xl border border-line bg-surface-alt/60 pl-9 pr-3 py-2 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
              />
            </label>
          </div>

          {/* Auth actions (desktop) */}
          <div className="hidden md:flex items-center gap-2 ml-auto lg:ml-0 shrink-0">
            {user ? (
              <ProfileDropdown />
            ) : (
              <>
                <Link
                  href="/login"
                  className="px-3.5 py-2 rounded-xl text-sm font-semibold text-ink/80 hover:text-ink hover:bg-surface-alt transition-colors"
                >
                  {t.auth.login}
                </Link>
                <Link
                  href="/register"
                  className="px-4 py-2 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-accent to-primary shadow-lg shadow-accent/20 hover:opacity-90 transition"
                >
                  {t.auth.register}
                </Link>
              </>
            )}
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
          menuOpen ? "max-h-[42rem] overflow-y-auto" : "max-h-0 border-t-0"
        )}
      >
        <div className="px-4 py-4 space-y-4">
          <label className="relative block">
            <Search className="h-4 w-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              placeholder={t.navbar.searchPlaceholder}
              className="w-full rounded-xl border border-line bg-surface-alt/60 pl-9 pr-3 py-2.5 text-sm placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
          </label>

          <nav className="flex flex-col">
            {navLinks.map((link) => (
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

          {user ? (
            <div className="pt-3 border-t border-line space-y-3">
              <Link
                href="/profile"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-3 px-2 py-2.5 rounded-xl hover:bg-surface-alt transition-colors"
              >
                <Image
                  src={user.avatar}
                  alt={user.name}
                  width={36}
                  height={36}
                  className="rounded-full object-cover"
                  unoptimized
                />
                <span className="flex-1 min-w-0">
                  <span className="block text-sm font-semibold text-ink truncate">{user.name}</span>
                  <span className="block text-[11px] text-muted truncate">{user.email}</span>
                </span>
                <span className={cn("text-[10px] font-bold px-1.5 py-0.5 rounded-full border shrink-0", TIER_BADGE_CLASS[user.memberTier])}>
                  {user.memberTier}
                </span>
              </Link>

              <Link
                href="/my-tickets"
                onClick={() => setMenuOpen(false)}
                className="block px-2 py-2 rounded-lg text-sm font-medium text-ink/80 hover:bg-surface-alt"
              >
                {t.navbar.myPasses}
              </Link>
              <Link
                href="/settings"
                onClick={() => setMenuOpen(false)}
                className="block px-2 py-2 rounded-lg text-sm font-medium text-ink/80 hover:bg-surface-alt"
              >
                {t.settings.title}
              </Link>

              <div className="flex items-center justify-between px-2">
                <span className="text-xs text-muted font-medium">{t.navbar.theme}</span>
                <button
                  type="button"
                  onClick={toggleTheme}
                  aria-label="Toggle theme"
                  className="grid place-items-center h-9 w-9 rounded-full border border-line text-muted hover:text-ink hover:bg-surface-alt transition-colors"
                >
                  {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                </button>
              </div>
              <div className="flex items-center justify-between px-2">
                <span className="text-xs text-muted font-medium">{t.navbar.language}</span>
                <div className="flex items-center rounded-full border border-line bg-surface-alt/60 p-0.5 text-[11px] font-bold">
                  {(["en", "th"] as Lang[]).map((code) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => setLanguage(code)}
                      className={cn(
                        "px-2.5 py-1 rounded-full transition-colors uppercase",
                        lang === code ? "bg-primary text-white" : "text-muted hover:text-ink"
                      )}
                    >
                      {code}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={handleMobileLogout}
                className="w-full flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold text-danger bg-danger/10 hover:bg-danger/20 transition"
              >
                <LogOut className="h-4 w-4" />
                {t.auth.logout}
              </button>
            </div>
          ) : (
            <div className="pt-2 border-t border-line flex items-center gap-2">
              <Link
                href="/login"
                onClick={() => setMenuOpen(false)}
                className="flex-1 text-center px-4 py-2.5 rounded-xl text-sm font-semibold text-ink bg-surface-alt"
              >
                {t.auth.login}
              </Link>
              <Link
                href="/register"
                onClick={() => setMenuOpen(false)}
                className="flex-1 text-center px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-accent to-primary"
              >
                {t.auth.register}
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
