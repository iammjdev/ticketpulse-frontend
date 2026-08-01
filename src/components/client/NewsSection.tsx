"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { fetchNewsList } from "@/lib/api";
import type { NewsArticle } from "@/types/news";
import NewsCard, { NewsCardSkeleton } from "./NewsCard";

export default function NewsSection() {
  const [articles, setArticles] = useState<NewsArticle[] | null>(null);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetchNewsList({ limit: 3 });
        if (!cancelled) setArticles(res.articles);
      } catch {
        if (!cancelled) setLoadError(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  if (loadError || articles?.length === 0) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex items-end justify-between gap-4 mb-6">
        <div>
          <h2 className="font-display text-2xl font-bold text-ink tracking-tight">Latest News & Concert Updates</h2>
          <p className="text-sm text-muted mt-1">Announcements, extra releases, and promos — straight from the pit</p>
        </div>
        <Link
          href="/news"
          className="hidden sm:inline-flex items-center gap-1 text-sm font-semibold text-primary hover:text-primary-dark shrink-0"
        >
          View all
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        {articles
          ? articles.map((article) => <NewsCard key={article.id} article={article} />)
          : Array.from({ length: 3 }).map((_, i) => <NewsCardSkeleton key={i} />)}
      </div>

      <Link
        href="/news"
        className="sm:hidden mt-6 flex items-center justify-center gap-1 text-sm font-semibold text-primary"
      >
        View all
        <ArrowRight className="h-3.5 w-3.5" />
      </Link>
    </section>
  );
}
