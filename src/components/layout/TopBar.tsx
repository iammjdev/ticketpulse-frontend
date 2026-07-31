import Link from "next/link";
import { HelpCircle, Globe } from "lucide-react";

export default function TopBar() {
  return (
    <div className="hidden sm:block bg-surface border-b border-line text-muted text-xs">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-9 flex items-center justify-between">
        <p className="flex items-center gap-1.5">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-success" />
          Fair queueing is on for every high-demand event — no bots, no browser refreshing.
        </p>
        <div className="flex items-center gap-5">
          <Link href="/help" className="flex items-center gap-1.5 hover:text-ink transition-colors">
            <HelpCircle className="h-3.5 w-3.5" />
            Help centre
          </Link>
          <button
            type="button"
            className="flex items-center gap-1.5 hover:text-ink transition-colors"
            aria-label="Change language"
          >
            <Globe className="h-3.5 w-3.5" />
            EN / ไทย
          </button>
        </div>
      </div>
    </div>
  );
}
