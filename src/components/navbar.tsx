"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Ticket, Search, Menu, X, ShieldAlert, ChevronDown, Check, Sun, Moon } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuthStore, type UserProfile } from "@/store/useAuthStore";
import { useThemeStore } from "@/store/useThemeStore";
import { useDictionary, useLanguageStore } from "@/store/useLanguageStore";
import type { Lang } from "@/lib/i18n/dictionary";

const TIER_BADGE_CLASS: Record<UserProfile["memberTier"], string> = {
  REGULAR: "bg-surface-alt text-muted border-line",
  VIP: "bg-gold/15 text-gold border-gold/30",
  VVIP: "bg-accent/15 text-accent border-accent/30",
};

function UserAvatar({ user, className }: { user: UserProfile; className?: string }) {
  return (
    <Image
      src={user.avatar}
      alt={user.name}
      width={32}
      height={32}
      className={cn("rounded-full object-cover ring-2 ring-surface", className)}
      unoptimized
    />
  );
}

function LanguageSwitch({ className }: { className?: string }) {
  const { lang } = useDictionary();
  const setLanguage = useLanguageStore((s) => s.setLanguage);

  return (
    <div className={cn("flex items-center rounded-full border border-line bg-surface-alt/60 p-0.5 text-[11px] font-bold", className)}>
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
  );
}

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const { currentUser, availableUsers, switchUser } = useAuthStore();
  const { theme, toggleTheme } = useThemeStore();
  const { t } = useDictionary();

  const navLinks = [
    { label: t.navbar.concerts, href: "/events?category=concert" },
    { label: t.navbar.festivals, href: "/events?category=festival" },
    { label: t.navbar.myPasses, href: "/my-tickets" },
  ];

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
            <LanguageSwitch />

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="grid place-items-center h-9 w-9 rounded-full text-muted hover:text-ink hover:bg-surface-alt transition-colors"
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <Link
              href="/admin/dashboard"
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium text-muted hover:text-ink hover:bg-surface-alt transition-colors"
              title={t.navbar.adminBackstage}
            >
              <ShieldAlert className="h-4 w-4" />
              <span className="hidden xl:inline">{t.navbar.adminBackstage}</span>
            </Link>

            {/* Active-user switcher */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setUserMenuOpen((v) => !v)}
                className="flex items-center gap-2 pl-1.5 pr-3 py-1.5 rounded-full border border-line bg-surface-alt/60 hover:bg-surface-alt transition-colors"
                aria-haspopup="true"
                aria-expanded={userMenuOpen}
              >
                <UserAvatar user={currentUser} />
                <span className="flex flex-col items-start leading-tight">
                  <span className="text-xs font-semibold text-ink max-w-[9rem] truncate">
                    {currentUser.name}
                  </span>
                  <span
                    className={cn(
                      "text-[10px] font-bold px-1.5 rounded-full border leading-4",
                      TIER_BADGE_CLASS[currentUser.memberTier]
                    )}
                  >
                    {currentUser.memberTier}
                  </span>
                </span>
                <ChevronDown className={cn("h-3.5 w-3.5 text-muted transition-transform", userMenuOpen && "rotate-180")} />
              </button>

              {userMenuOpen && (
                <>
                  <button
                    type="button"
                    aria-label="Close account switcher"
                    className="fixed inset-0 z-40 cursor-default"
                    onClick={() => setUserMenuOpen(false)}
                  />
                  <div className="absolute right-0 top-[calc(100%+0.5rem)] z-50 w-72 rounded-2xl border border-line bg-surface shadow-xl shadow-ink/10 p-2">
                    <span className="block px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-muted">
                      {t.navbar.switchAccount}
                    </span>
                    {availableUsers.map((user) => {
                      const isActive = user.id === currentUser.id;
                      return (
                        <button
                          key={user.id}
                          type="button"
                          onClick={() => {
                            switchUser(user.id);
                            setUserMenuOpen(false);
                          }}
                          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left hover:bg-surface-alt transition-colors"
                        >
                          <UserAvatar user={user} />
                          <span className="flex-1 min-w-0">
                            <span className="block text-sm font-semibold text-ink truncate">{user.name}</span>
                            <span className="block text-[11px] text-muted truncate">{user.email}</span>
                          </span>
                          <span
                            className={cn(
                              "text-[10px] font-bold px-1.5 py-0.5 rounded-full border shrink-0",
                              TIER_BADGE_CLASS[user.memberTier]
                            )}
                          >
                            {user.memberTier}
                          </span>
                          {isActive && <Check className="h-4 w-4 text-primary shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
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
          menuOpen ? "max-h-[40rem] overflow-y-auto" : "max-h-0 border-t-0"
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

          <div className="pt-2 border-t border-line">
            <Link
              href="/admin/dashboard"
              onClick={() => setMenuOpen(false)}
              className="flex items-center justify-center gap-1.5 w-full text-center px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-primary"
            >
              <ShieldAlert className="h-4 w-4" />
              {t.navbar.adminBackstage}
            </Link>
          </div>

          <div className="pt-2 flex justify-center gap-2">
            <LanguageSwitch />
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="grid place-items-center h-9 w-9 rounded-full border border-line text-muted hover:text-ink hover:bg-surface-alt transition-colors"
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>

          <div className="pt-3 border-t border-line space-y-1">
            <span className="block px-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-muted">
              {t.navbar.switchAccount}
            </span>
            {availableUsers.map((user) => {
              const isActive = user.id === currentUser.id;
              return (
                <button
                  key={user.id}
                  type="button"
                  onClick={() => switchUser(user.id)}
                  className={cn(
                    "w-full flex items-center gap-3 px-2 py-2.5 rounded-xl text-left transition-colors",
                    isActive ? "bg-surface-alt" : "hover:bg-surface-alt"
                  )}
                >
                  <UserAvatar user={user} />
                  <span className="flex-1 min-w-0">
                    <span className="block text-sm font-semibold text-ink truncate">{user.name}</span>
                  </span>
                  <span
                    className={cn(
                      "text-[10px] font-bold px-1.5 py-0.5 rounded-full border shrink-0",
                      TIER_BADGE_CLASS[user.memberTier]
                    )}
                  >
                    {user.memberTier}
                  </span>
                  {isActive && <Check className="h-4 w-4 text-primary shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </header>
  );
}
