"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, notFound } from "next/navigation";
import { ArrowLeft, CalendarDays, Clock, Eye, Newspaper } from "lucide-react";
import { fetchNewsBySlug, fetchNewsList } from "@/lib/api";
import { estimateReadingMinutes, renderMarkdownLite } from "@/lib/markdown";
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
  if (Number.isNaN(d.getTime())) return "TBA";
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "long", year: "numeric" });
}

function ReaderSkeleton() {
  return (
    <main className="min-h-screen bg-surface text-ink p-4 sm:p-8 flex flex-col items-center">
      <div className="max-w-3xl w-full space-y-6 animate-pulse">
        <div className="h-80 rounded-3xl bg-surface-alt border border-line" />
        <div className="space-y-3">
          <div className="h-4 w-40 bg-surface-alt rounded" />
          <div className="h-8 w-full bg-surface-alt rounded" />
          <div className="h-4 w-2/3 bg-surface-alt rounded" />
        </div>
      </div>
    </main>
  );
}

function RelatedCard({ article }: { article: NewsArticle }) {
  return (
    <Link
      href={`/news/${article.slug}`}
      className="group rounded-xl border border-line bg-surface-alt overflow-hidden hover:border-accent/50 transition-colors flex flex-col"
    >
      <div className="relative aspect-[16/9] overflow-hidden bg-surface">
        {article.cover_image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={article.cover_image} alt="" className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500" />
        ) : (
          <div className="h-full w-full grid place-items-center">
            <Newspaper className="h-6 w-6 text-muted" />
          </div>
        )}
      </div>
      <div className="p-3 space-y-1">
        <span className="text-[10px] font-mono text-muted">{formatNewsDate(article.published_at)}</span>
        <h4 className="text-xs font-bold text-ink leading-snug line-clamp-2 group-hover:text-accent transition-colors">
          {article.title}
        </h4>
      </div>
    </Link>
  );
}

export default function NewsArticlePage() {
  const params = useParams();
  const slug = params?.slug as string;

  const [article, setArticle] = useState<NewsArticle | null>(null);
  const [related, setRelated] = useState<NewsArticle[]>([]);
  const [notFoundFlag, setNotFoundFlag] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setArticle(null);
      try {
        const res = await fetchNewsBySlug(slug);
        if (!cancelled) setArticle(res.article);
      } catch {
        if (!cancelled) setNotFoundFlag(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [slug]);

  useEffect(() => {
    if (!article) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetchNewsList({ category: article.category, limit: 4 });
        if (!cancelled) {
          setRelated(res.articles.filter((a) => a.slug !== article.slug).slice(0, 3));
        }
      } catch {
        // Related news is a soft-fail extra — silently skip on error.
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [article]);

  if (notFoundFlag) {
    notFound();
  }

  if (!article) {
    return <ReaderSkeleton />;
  }

  return (
    <main className="min-h-screen bg-surface text-ink p-4 sm:p-8 flex flex-col items-center">
      <div className="max-w-3xl w-full space-y-8">
        <Link
          href="/news"
          className="inline-flex items-center gap-2 text-xs font-semibold text-muted hover:text-ink transition"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to News
        </Link>

        {/* Hero Banner */}
        <div className="relative rounded-3xl overflow-hidden border border-line aspect-[16/7] bg-surface-alt">
          {article.cover_image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={article.cover_image} alt="" className="h-full w-full object-cover" />
          ) : (
            <div className="h-full w-full grid place-items-center bg-gradient-to-br from-primary/20 to-accent/20">
              <Newspaper className="h-10 w-10 text-muted" />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
          <span
            className={cn(
              "absolute top-4 left-4 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wide border backdrop-blur-sm",
              CATEGORY_BADGE[article.category]
            )}
          >
            {NEWS_CATEGORY_LABELS[article.category]}
          </span>
        </div>

        {/* Title & Meta */}
        <div className="space-y-4">
          <h1 className="font-display text-2xl sm:text-3xl font-black text-ink leading-tight">{article.title}</h1>
          <div className="flex flex-wrap items-center gap-4 text-xs text-muted border-b border-line pb-4">
            <span className="font-semibold text-ink">TicketPulse Editorial Team</span>
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="h-3.5 w-3.5 text-primary" />
              {formatNewsDate(article.published_at)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-accent" />
              {estimateReadingMinutes(article.content)} min read
            </span>
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-surface-alt border border-line">
              <Eye className="h-3.5 w-3.5" />
              {article.views_count.toLocaleString()} views
            </span>
          </div>
        </div>

        {/* Content */}
        <article className="prose-tp">{renderMarkdownLite(article.content)}</article>

        {/* Related News */}
        {related.length > 0 && (
          <div className="pt-8 border-t border-line space-y-4">
            <h3 className="text-sm font-bold text-ink">Related News</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {related.map((a) => (
                <RelatedCard key={a.id} article={a} />
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
