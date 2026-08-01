"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight, Eye, Newspaper, Search } from "lucide-react";
import { fetchNewsList } from "@/lib/api";
import { estimateReadingMinutes } from "@/lib/markdown";
import {
  NEWS_CATEGORIES,
  NEWS_CATEGORY_LABELS,
  type NewsArticle,
  type NewsCategory,
} from "@/types/news";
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

function NewsCardSkeleton() {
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

function NewsCard({ article }: { article: NewsArticle }) {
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
            className="h-full w-full object-cover group-hover:scale-110 transition-transform duration-500"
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
          <span>·</span>
          <span>{estimateReadingMinutes(article.content)} min read</span>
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

const ALL_TAB = "ALL" as const;

export default function NewsCatalogPage() {
  const [activeCategory, setActiveCategory] = useState<NewsCategory | typeof ALL_TAB>(ALL_TAB);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const [articles, setArticles] = useState<NewsArticle[] | null>(null);
  const [totalPages, setTotalPages] = useState(1);
  const [loadError, setLoadError] = useState(false);

  // Debounce the search box so it doesn't refetch on every keystroke.
  useEffect(() => {
    const id = setTimeout(() => {
      setSearch(searchInput);
      setPage(1);
    }, 350);
    return () => clearTimeout(id);
  }, [searchInput]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setArticles(null);
      setLoadError(false);
      try {
        const res = await fetchNewsList({
          category: activeCategory === ALL_TAB ? undefined : activeCategory,
          search: search || undefined,
          page,
          limit: 9,
        });
        if (!cancelled) {
          setArticles(res.articles);
          setTotalPages(Math.max(1, res.total_pages));
        }
      } catch {
        if (!cancelled) setLoadError(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [activeCategory, search, page]);

  return (
    <main className="min-h-screen bg-surface text-ink">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div>
          <h1 className="font-display text-3xl font-black tracking-tight text-ink">News & Announcements</h1>
          <p className="text-sm text-muted mt-1">Tour updates, extra ticket releases, and platform notices</p>
        </div>

        {/* Search + Category Tabs */}
        <div className="flex flex-col sm:flex-row gap-4 sm:items-center sm:justify-between">
          <div className="flex gap-2 overflow-x-auto tp-scroll-rail pb-1">
            {[ALL_TAB, ...NEWS_CATEGORIES].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setActiveCategory(cat);
                  setPage(1);
                }}
                className={cn(
                  "shrink-0 px-4 py-2 rounded-full border text-xs font-bold transition-colors",
                  activeCategory === cat
                    ? "bg-primary text-white border-primary"
                    : "bg-surface-alt text-muted border-line hover:text-ink"
                )}
              >
                {cat === ALL_TAB ? "All" : NEWS_CATEGORY_LABELS[cat]}
              </button>
            ))}
          </div>

          <div className="relative sm:w-72 shrink-0">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search news..."
              className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-surface-alt border border-line text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
          </div>
        </div>

        {/* Grid */}
        {loadError ? (
          <div className="min-h-[30vh] grid place-items-center text-center">
            <p className="text-sm text-danger">Failed to load news. Please try again shortly.</p>
          </div>
        ) : articles?.length === 0 ? (
          <div className="min-h-[30vh] grid place-items-center text-center">
            <p className="text-sm text-muted">No articles match your search.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {articles
              ? articles.map((article) => <NewsCard key={article.id} article={article} />)
              : Array.from({ length: 9 }).map((_, i) => <NewsCardSkeleton key={i} />)}
          </div>
        )}

        {/* Pagination */}
        {articles && articles.length > 0 && totalPages > 1 && (
          <div className="flex items-center justify-center gap-3 pt-4">
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="grid place-items-center h-9 w-9 rounded-lg border border-line text-ink hover:bg-surface-alt disabled:opacity-40 disabled:cursor-not-allowed transition"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="text-xs font-mono text-muted">
              Page {page} of {totalPages}
            </span>
            <button
              type="button"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              className="grid place-items-center h-9 w-9 rounded-lg border border-line text-ink hover:bg-surface-alt disabled:opacity-40 disabled:cursor-not-allowed transition"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
