'use client';

import React, { useState } from 'react';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import { createAdminNews, updateAdminNews } from '@/lib/api';
import { NEWS_CATEGORIES, NEWS_CATEGORY_LABELS, type NewsCategory } from '@/types/news';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';

export type DraftForm = {
    title: string;
    slug: string;
    summary: string;
    content: string;
    cover_image: string;
    category: NewsCategory;
    is_published: boolean;
};

export const EMPTY_DRAFT: DraftForm = {
    title: '',
    slug: '',
    summary: '',
    content: '',
    cover_image: '',
    category: 'ANNOUNCEMENT',
    is_published: true,
};

export default function NewsEditorModal({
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
        <Modal
            open
            onClose={onClose}
            variant="drawer"
            labelledBy="news-editor-title"
            title={editingId ? 'Edit Article' : 'New Article'}
        >
            <form onSubmit={handleSubmit} className="flex-1 flex flex-col overflow-hidden">
                <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
                    {error && (
                        <div className="p-3 rounded-xl bg-danger/10 border border-danger/40 text-danger text-xs flex items-center gap-2">
                            <AlertCircle className="w-4 h-4 shrink-0" />
                            <span>{error}</span>
                        </div>
                    )}

                    <div className="space-y-1.5">
                        <label className="text-[11px] font-semibold text-muted uppercase tracking-wide">Title</label>
                        <Input
                            value={draft.title}
                            onChange={(e) => set('title', e.target.value)}
                            className="bg-surface-alt"
                            placeholder="Gate Scanner Upgrade Notice"
                        />
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-[11px] font-semibold text-muted uppercase tracking-wide">
                            Slug <span className="normal-case text-muted/70">(auto-generated if blank)</span>
                        </label>
                        <Input
                            value={draft.slug}
                            onChange={(e) => set('slug', e.target.value)}
                            className="bg-surface-alt font-mono"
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
                        <Input
                            value={draft.cover_image}
                            onChange={(e) => set('cover_image', e.target.value)}
                            className="bg-surface-alt"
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
                    <Button type="submit" isLoading={isSaving} className="flex-1 text-xs">
                        {isSaving ? null : (
                            <>
                                <CheckCircle2 className="w-4 h-4" />
                                {editingId ? 'Save Changes' : 'Create Article'}
                            </>
                        )}
                    </Button>
                    <Button type="button" variant="secondary" onClick={onClose} className="text-xs">
                        Cancel
                    </Button>
                </div>
            </form>
        </Modal>
    );
}
