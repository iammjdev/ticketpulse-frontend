'use client';

import React, { useEffect, useState } from 'react';
import { Newspaper, Plus, Pencil, Trash2, Eye } from 'lucide-react';
import { fetchAdminNewsList, updateAdminNews, deleteAdminNews, ApiError } from '@/lib/api';
import { NEWS_CATEGORY_LABELS, type NewsArticle } from '@/types/news';
import { cn } from '@/lib/utils';
import { toast } from '@/store/useToastStore';
import NewsEditorModal, { EMPTY_DRAFT, type DraftForm } from '@/components/admin/NewsEditorModal';
import ConfirmationModal from '@/components/ui/ConfirmationModal';
import Button from '@/components/ui/Button';
import Spinner from '@/components/ui/Spinner';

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

export default function AdminNewsPage() {
    const [articles, setArticles] = useState<NewsArticle[] | null>(null);
    const [loadError, setLoadError] = useState(false);
    const [drawer, setDrawer] = useState<{ editingId: string | null; initial: DraftForm } | null>(null);
    const [pendingId, setPendingId] = useState<string | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<NewsArticle | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);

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
            toast.success(article.is_published ? 'Article unpublished.' : 'Article published.');
        } catch (err) {
            toast.error(err instanceof ApiError ? err.message : 'Failed to update article.');
        } finally {
            setPendingId(null);
        }
    };

    const confirmDelete = async () => {
        if (!deleteTarget) return;
        setIsDeleting(true);
        try {
            await deleteAdminNews(deleteTarget.id);
            await load();
            toast.success('Article deleted.');
        } catch (err) {
            toast.error(err instanceof ApiError ? err.message : 'Failed to delete article.');
        } finally {
            setIsDeleting(false);
            setDeleteTarget(null);
        }
    };

    return (
        <div className="space-y-8 max-w-6xl mx-auto">
            <div className="flex items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-black text-ink tracking-tight">News & Announcements CMS</h1>
                    <p className="text-xs text-muted">Manage articles served on the public /news catalog</p>
                </div>
                <Button onClick={() => setDrawer({ editingId: null, initial: EMPTY_DRAFT })} className="text-xs shrink-0">
                    <Plus className="w-4 h-4" />
                    New Article
                </Button>
            </div>

            <div className="bg-surface-alt border border-line rounded-3xl overflow-hidden">
                {loadError ? (
                    <div className="p-10 text-center text-xs text-danger">Failed to load articles.</div>
                ) : !articles ? (
                    <div className="p-10 grid place-items-center">
                        <Spinner size="sm" />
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
                                                onClick={() => setDeleteTarget(article)}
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
                <NewsEditorModal
                    editingId={drawer.editingId}
                    initial={drawer.initial}
                    onClose={() => setDrawer(null)}
                    onSaved={() => {
                        setDrawer(null);
                        load();
                    }}
                />
            )}

            <ConfirmationModal
                isOpen={!!deleteTarget}
                onClose={() => setDeleteTarget(null)}
                onConfirm={confirmDelete}
                title={`Delete "${deleteTarget?.title ?? ''}"?`}
                description="This cannot be undone."
                confirmText="Delete Article"
                variant="danger"
                isLoading={isDeleting}
            />
        </div>
    );
}
