"use client";

import Link from "next/link";
import { ArrowRight, Eye, Newspaper } from "lucide-react";
import { NEWS_CATEGORY_LABELS, type NewsArticle, type NewsCategory } from "@/types/news";
import { cn } from "@/lib/utils";

const CATEGORY_BADGE: Record<NewsCategory, string> = {
  ANNOUNCEMENT: "bg-primary/15 text-primary border-primary/30",
  CONCERT_NEWS: "bg-accent/15 text-accent border-accent/30",
  PROMOTION: "bg-gold/15 text-gold border-gold/30",
  TICKET_ALERT: "bg-danger/15 text-danger border-danger/30",
};

function formatNewsDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

export function NewsCardSkeleton() {
  return (
    <div className="rounded-2xl border border-line bg-surface overflow-hidden">
      <div className="tp-shimmer aspect-[16/9] bg-surface-alt" />
      <div className="p-5 space-y-3">
        <div className="tp-shimmer h-4 w-24 rounded-full bg-surface-alt" />
        <div className="tp-shimmer h-5 w-full rounded bg-surface-alt" />
        <div className="tp-shimmer h-3 w-3/4 rounded bg-surface-alt" />
      </div>
    </div>
  );
}

export default function NewsCard({
  article,
  meta,
}: {
  article: NewsArticle;
  /** Optional extra metadata shown next to the date (e.g. reading time on the catalog page). */
  meta?: React.ReactNode;
}) {
  return (
    <Link
      href={`/news/${article.slug}`}
      className="group rounded-2xl border border-line bg-surface overflow-hidden hover:border-accent/50 hover:shadow-2xl hover:shadow-accent/10 hover:-translate-y-0.5 transition-all duration-300 flex flex-col"
    >
      <div className="relative aspect-[16/9] overflow-hidden bg-surface-alt">
        {article.cover_image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={article.cover_image}
            alt=""
            className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="h-full w-full grid place-items-center bg-gradient-to-br from-primary/20 to-accent/20">
            <Newspaper className="h-8 w-8 text-muted" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        <span
          className={cn(
            "absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide border backdrop-blur-sm",
            CATEGORY_BADGE[article.category]
          )}
        >
          {NEWS_CATEGORY_LABELS[article.category]}
        </span>
      </div>

      <div className="p-5 space-y-2 flex-1 flex flex-col">
        <div className="flex items-center gap-2 text-[11px] font-mono text-muted">
          <span>{formatNewsDate(article.published_at)}</span>
          {meta}
        </div>
        <h3 className="font-display text-base font-bold text-ink leading-snug line-clamp-2 group-hover:text-accent transition-colors">
          {article.title}
        </h3>
        <p className="text-xs text-muted line-clamp-2 flex-1">{article.summary}</p>
        <div className="flex items-center justify-between pt-2 text-[11px] text-muted">
          <span className="inline-flex items-center gap-1">
            <Eye className="h-3 w-3" />
            {article.views_count.toLocaleString()}
          </span>
          <span className="inline-flex items-center gap-1 font-semibold text-primary group-hover:gap-1.5 transition-all">
            Read more
            <ArrowRight className="h-3 w-3" />
          </span>
        </div>
      </div>
    </Link>
  );
}
