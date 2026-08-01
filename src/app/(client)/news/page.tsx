"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { fetchNewsList } from "@/lib/api";
import { estimateReadingMinutes } from "@/lib/markdown";
import { NEWS_CATEGORIES, NEWS_CATEGORY_LABELS, type NewsArticle, type NewsCategory } from "@/types/news";
import { cn } from "@/lib/utils";
import NewsCard, { NewsCardSkeleton } from "@/components/client/NewsCard";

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
              ? articles.map((article) => (
                  <NewsCard
                    key={article.id}
                    article={article}
                    meta={
                      <>
                        <span>·</span>
                        <span>{estimateReadingMinutes(article.content)} min read</span>
                      </>
                    }
                  />
                ))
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
