'use client';

import React, { useEffect, useState } from 'react';
import {
    Newspaper,
    Plus,
    Pencil,
    Trash2,
    Eye,
    X,
    Loader2,
    CheckCircle2,
    AlertCircle,
} from 'lucide-react';
import { fetchAdminNewsList, createAdminNews, updateAdminNews, deleteAdminNews } from '@/lib/api';
import { NEWS_CATEGORIES, NEWS_CATEGORY_LABELS, type NewsArticle, type NewsCategory } from '@/types/news';
import { cn } from '@/lib/utils';

type DraftForm = {
    title: string;
    slug: string;
    summary: string;
    content: string;
    cover_image: string;
    category: NewsCategory;
    is_published: boolean;
};

const EMPTY_DRAFT: DraftForm = {
    title: '',
    slug: '',
    summary: '',
    content: '',
    cover_image: '',
    category: 'ANNOUNCEMENT',
    is_published: true,
};

function toDraft(article: NewsArticle): DraftForm {
    return {
        title: article.title,
        slug: article.slug,
        summary: article.summary,
        content: article.content,
        cover_image: article.cover_image,
        category: article.category,
        is_published: article.is_published,
    };
}

function ArticleDrawer({
    editingId,
    initial,
    onClose,
    onSaved,
}: {
    editingId: string | null;
    initial: DraftForm;
    onClose: () => void;
    onSaved: () => void;
}) {
    const [draft, setDraft] = useState<DraftForm>(initial);
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const set = <K extends keyof DraftForm>(key: K, value: DraftForm[K]) =>
        setDraft((d) => ({ ...d, [key]: value }));

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!draft.title.trim() || !draft.summary.trim() || !draft.content.trim()) {
            setError('Title, summary, and content are required.');
            return;
        }
        setIsSaving(true);
        setError(null);
        try {
            const payload = {
                title: draft.title.trim(),
                slug: draft.slug.trim() || undefined,
                summary: draft.summary.trim(),
                content: draft.content.trim(),
                cover_image: draft.cover_image.trim(),
                category: draft.category,
                is_published: draft.is_published,
            };
            if (editingId) {
                await updateAdminNews(editingId, payload);
            } else {
                await createAdminNews(payload);
            }
            onSaved();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to save article');
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex justify-end">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
            <form
                onSubmit={handleSubmit}
                className="relative w-full max-w-lg h-full bg-surface border-l border-line shadow-2xl flex flex-col"
            >
                <div className="flex items-center justify-between px-6 py-4 border-b border-line">
                    <h2 className="text-sm font-bold text-ink">{editingId ? 'Edit Article' : 'New Article'}</h2>
                    <button type="button" onClick={onClose} className="p-1.5 rounded-lg text-muted hover:text-ink hover:bg-surface-alt transition">
                        <X className="w-4 h-4" />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
                    {error && (
                        <div className="p-3 rounded-xl bg-danger/10 border border-danger/40 text-danger text-xs flex items-center gap-2">
                            <AlertCircle className="w-4 h-4 shrink-0" />
                            <span>{error}</span>
                        </div>
                    )}

                    <div className="space-y-1.5">
                        <label className="text-[11px] font-semibold text-muted uppercase tracking-wide">Title</label>
                        <input
                            value={draft.title}
                            onChange={(e) => set('title', e.target.value)}
                            className="w-full px-3 py-2.5 rounded-xl bg-surface-alt border border-line text-sm text-ink focus:outline-none focus:ring-2 focus:ring-primary/40"
                            placeholder="Gate Scanner Upgrade Notice"
                        />
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-[11px] font-semibold text-muted uppercase tracking-wide">
                            Slug <span className="normal-case text-muted/70">(auto-generated if blank)</span>
                        </label>
                        <input
                            value={draft.slug}
                            onChange={(e) => set('slug', e.target.value)}
                            className="w-full px-3 py-2.5 rounded-xl bg-surface-alt border border-line text-sm text-ink font-mono focus:outline-none focus:ring-2 focus:ring-primary/40"
                            placeholder="gate-scanner-upgrade-notice"
                        />
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-[11px] font-semibold text-muted uppercase tracking-wide">Category</label>
                        <select
                            value={draft.category}
                            onChange={(e) => set('category', e.target.value as NewsCategory)}
                            className="w-full px-3 py-2.5 rounded-xl bg-surface-alt border border-line text-sm text-ink focus:outline-none focus:ring-2 focus:ring-primary/40"
                        >
                            {NEWS_CATEGORIES.map((cat) => (
                                <option key={cat} value={cat}>
                                    {NEWS_CATEGORY_LABELS[cat]}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-[11px] font-semibold text-muted uppercase tracking-wide">Cover Image URL</label>
                        <input
                            value={draft.cover_image}
                            onChange={(e) => set('cover_image', e.target.value)}
                            className="w-full px-3 py-2.5 rounded-xl bg-surface-alt border border-line text-sm text-ink focus:outline-none focus:ring-2 focus:ring-primary/40"
                            placeholder="https://..."
                        />
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-[11px] font-semibold text-muted uppercase tracking-wide">Summary</label>
                        <textarea
                            value={draft.summary}
                            onChange={(e) => set('summary', e.target.value)}
                            rows={2}
                            className="w-full px-3 py-2.5 rounded-xl bg-surface-alt border border-line text-sm text-ink focus:outline-none focus:ring-2 focus:ring-primary/40 resize-none"
                            placeholder="One or two sentences shown on cards"
                        />
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-[11px] font-semibold text-muted uppercase tracking-wide">
                            Content <span className="normal-case text-muted/70">(supports ## headings, - lists, **bold**)</span>
                        </label>
                        <textarea
                            value={draft.content}
                            onChange={(e) => set('content', e.target.value)}
                            rows={10}
                            className="w-full px-3 py-2.5 rounded-xl bg-surface-alt border border-line text-sm text-ink font-mono focus:outline-none focus:ring-2 focus:ring-primary/40 resize-none"
                        />
                    </div>

                    <label className="flex items-center gap-2.5 text-xs font-semibold text-ink cursor-pointer">
                        <input
                            type="checkbox"
                            checked={draft.is_published}
                            onChange={(e) => set('is_published', e.target.checked)}
                            className="h-4 w-4 rounded accent-primary"
                        />
                        Published (visible to the public)
                    </label>
                </div>

                <div className="px-6 py-4 border-t border-line flex items-center gap-3">
                    <button
                        type="submit"
                        disabled={isSaving}
                        className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-primary hover:opacity-90 disabled:opacity-50 text-white text-xs font-bold transition"
                    >
                        {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                        {editingId ? 'Save Changes' : 'Create Article'}
                    </button>
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-4 py-2.5 rounded-xl bg-surface-alt border border-line text-ink text-xs font-semibold hover:bg-line/30 transition"
                    >
                        Cancel
                    </button>
                </div>
            </form>
        </div>
    );
}

export default function AdminNewsPage() {
    const [articles, setArticles] = useState<NewsArticle[] | null>(null);
    const [loadError, setLoadError] = useState(false);
    const [drawer, setDrawer] = useState<{ editingId: string | null; initial: DraftForm } | null>(null);
    const [pendingId, setPendingId] = useState<string | null>(null);

    const load = async () => {
        try {
            const res = await fetchAdminNewsList({ limit: 50 });
            setArticles(res.articles);
            setLoadError(false);
        } catch {
            setLoadError(true);
        }
    };

    useEffect(() => {
        (async () => {
            try {
                const res = await fetchAdminNewsList({ limit: 50 });
                setArticles(res.articles);
                setLoadError(false);
            } catch {
                setLoadError(true);
            }
        })();
    }, []);

    const handleTogglePublish = async (article: NewsArticle) => {
        setPendingId(article.id);
        try {
            await updateAdminNews(article.id, { is_published: !article.is_published });
            await load();
        } finally {
            setPendingId(null);
        }
    };

    const handleDelete = async (article: NewsArticle) => {
        if (!window.confirm(`Delete "${article.title}"? This cannot be undone.`)) return;
        setPendingId(article.id);
        try {
            await deleteAdminNews(article.id);
            await load();
        } finally {
            setPendingId(null);
        }
    };

    return (
        <div className="space-y-8 max-w-6xl mx-auto">
            <div className="flex items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-black text-ink tracking-tight">News & Announcements CMS</h1>
                    <p className="text-xs text-muted">Manage articles served on the public /news catalog</p>
                </div>
                <button
                    type="button"
                    onClick={() => setDrawer({ editingId: null, initial: EMPTY_DRAFT })}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary hover:opacity-90 text-white text-xs font-bold transition shrink-0"
                >
                    <Plus className="w-4 h-4" />
                    New Article
                </button>
            </div>

            <div className="bg-surface-alt border border-line rounded-3xl overflow-hidden">
                {loadError ? (
                    <div className="p-10 text-center text-xs text-danger">Failed to load articles.</div>
                ) : !articles ? (
                    <div className="p-10 grid place-items-center">
                        <Loader2 className="w-5 h-5 text-primary animate-spin" />
                    </div>
                ) : articles.length === 0 ? (
                    <div className="p-10 text-center text-xs text-muted flex flex-col items-center gap-2">
                        <Newspaper className="w-6 h-6" />
                        No articles yet.
                    </div>
                ) : (
                    <table className="w-full text-xs">
                        <thead>
                            <tr className="border-b border-line text-left text-[10px] uppercase tracking-wide text-muted">
                                <th className="px-5 py-3 font-semibold">Title</th>
                                <th className="px-5 py-3 font-semibold">Category</th>
                                <th className="px-5 py-3 font-semibold">Status</th>
                                <th className="px-5 py-3 font-semibold">Views</th>
                                <th className="px-5 py-3 font-semibold text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {articles.map((article) => (
                                <tr key={article.id} className="border-b border-line last:border-0 hover:bg-surface transition">
                                    <td className="px-5 py-3">
                                        <span className="font-semibold text-ink block">{article.title}</span>
                                        <span className="text-[10px] font-mono text-muted">/{article.slug}</span>
                                    </td>
                                    <td className="px-5 py-3 text-muted">{NEWS_CATEGORY_LABELS[article.category]}</td>
                                    <td className="px-5 py-3">
                                        <button
                                            type="button"
                                            disabled={pendingId === article.id}
                                            onClick={() => handleTogglePublish(article)}
                                            className={cn(
                                                'px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide border transition disabled:opacity-50',
                                                article.is_published
                                                    ? 'bg-success/15 text-success border-success/30 hover:bg-success/25'
                                                    : 'bg-surface text-muted border-line hover:bg-line/30'
                                            )}
                                        >
                                            {article.is_published ? 'Published' : 'Draft'}
                                        </button>
                                    </td>
                                    <td className="px-5 py-3 text-muted">
                                        <span className="inline-flex items-center gap-1.5 font-mono">
                                            <Eye className="w-3.5 h-3.5" />
                                            {article.views_count.toLocaleString()}
                                        </span>
                                    </td>
                                    <td className="px-5 py-3">
                                        <div className="flex items-center justify-end gap-2">
                                            <button
                                                type="button"
                                                onClick={() => setDrawer({ editingId: article.id, initial: toDraft(article) })}
                                                className="p-2 rounded-lg text-muted hover:text-primary hover:bg-primary/10 transition"
                                                aria-label={`Edit ${article.title}`}
                                            >
                                                <Pencil className="w-3.5 h-3.5" />
                                            </button>
                                            <button
                                                type="button"
                                                disabled={pendingId === article.id}
                                                onClick={() => handleDelete(article)}
                                                className="p-2 rounded-lg text-muted hover:text-danger hover:bg-danger/10 transition disabled:opacity-50"
                                                aria-label={`Delete ${article.title}`}
                                            >
                                                <Trash2 className="w-3.5 h-3.5" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            {drawer && (
                <ArticleDrawer
                    editingId={drawer.editingId}
                    initial={drawer.initial}
                    onClose={() => setDrawer(null)}
                    onSaved={() => {
                        setDrawer(null);
                        load();
                    }}
                />
            )}
        </div>
    );
}
