'use client';

import React, { useState } from 'react';
import { Search, Tag, Inbox, Pencil, Trash2, Plus, ChevronLeft, ChevronRight, AlertCircle } from 'lucide-react';
import Button from '@/components/ui/Button';
import MoreActionsDropdown from '@/components/ui/MoreActionsDropdown';
import ConfirmationModal from '@/components/ui/ConfirmationModal';
import CategoryModal from './CategoryModal';
import type { Category } from '@/lib/api';

interface CategoryTableProps {
    categories: Category[] | null;
    total: number;
    page: number;
    totalPages: number;
    search: string;
    onSearchChange: (value: string) => void;
    onPageChange: (page: number) => void;
    onDeleteCategory: (id: string) => Promise<string | null>;
    onSaved: () => void;
}

function formatDate(iso: string) {
    return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export default function CategoryTable({
    categories,
    total,
    page,
    totalPages,
    search,
    onSearchChange,
    onPageChange,
    onDeleteCategory,
    onSaved,
}: CategoryTableProps) {
    const [formTarget, setFormTarget] = useState<Category | 'new' | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const [rowError, setRowError] = useState<string | null>(null);

    const confirmDelete = async () => {
        if (!deleteTarget) return;
        setIsDeleting(true);
        setRowError(null);
        const failure = await onDeleteCategory(deleteTarget.id);
        setIsDeleting(false);
        if (failure) setRowError(failure);
        setDeleteTarget(null);
    };

    return (
        <div className="rounded-3xl border border-line bg-surface-alt p-6 shadow-2xl space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="flex items-center gap-2 text-xs font-bold text-ink">
                    <Tag className="h-4 w-4 text-primary" />
                    <span>All Categories</span>
                    <span className="font-mono font-normal text-muted">({total})</span>
                </h3>
                <div className="flex items-center gap-2">
                    <div className="relative">
                        <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
                        <input
                            type="search"
                            value={search}
                            onChange={(e) => onSearchChange(e.target.value)}
                            placeholder="Search categories…"
                            className="w-56 rounded-lg border border-line bg-surface py-1.5 pl-8 pr-3 text-xs text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/40"
                        />
                    </div>
                    <Button className="text-xs shrink-0" onClick={() => setFormTarget('new')}>
                        <Plus className="w-4 h-4" />
                        New Category
                    </Button>
                </div>
            </div>

            {rowError && (
                <div role="alert" className="flex items-center gap-2 rounded-xl bg-danger/10 border border-danger/30 text-danger text-xs px-3 py-2">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    <span>{rowError}</span>
                </div>
            )}

            {!categories ? (
                <div className="space-y-2">
                    {Array.from({ length: 5 }).map((_, i) => (
                        <div key={i} className="tp-shimmer h-14 rounded-lg border border-line bg-surface" />
                    ))}
                </div>
            ) : categories.length === 0 ? (
                <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-line py-10 text-center">
                    <Inbox className="h-6 w-6 text-muted" />
                    <p className="text-xs text-muted">No categories match your filters.</p>
                </div>
            ) : (
                <div className="overflow-x-auto rounded-xl border border-line">
                    <table className="w-full min-w-[520px] text-left text-xs">
                        <thead className="bg-surface text-[10px] uppercase tracking-wide text-muted">
                            <tr>
                                <th className="px-3 py-2 font-semibold">Name</th>
                                <th className="px-3 py-2 font-semibold">Slug</th>
                                <th className="px-3 py-2 font-semibold">Created</th>
                                <th className="px-3 py-2 font-semibold text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {categories.map((category) => (
                                <tr key={category.id} className="border-t border-line transition hover:bg-surface">
                                    <td className="px-3 py-2.5 font-semibold text-ink">{category.name}</td>
                                    <td className="px-3 py-2.5 font-mono text-muted">{category.slug}</td>
                                    <td className="px-3 py-2.5 font-mono text-muted whitespace-nowrap">{formatDate(category.created_at)}</td>
                                    <td className="px-3 py-2.5 text-right">
                                        <div className="flex justify-end">
                                            <MoreActionsDropdown
                                                ariaLabel={`Actions for ${category.name}`}
                                                items={[
                                                    { label: 'Edit category', icon: <Pencil />, onClick: () => setFormTarget(category) },
                                                    { label: 'Delete category', icon: <Trash2 />, tone: 'danger', onClick: () => setDeleteTarget(category) },
                                                ]}
                                            />
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {categories && categories.length > 0 && (
                <div className="flex items-center justify-between gap-3 pt-1">
                    <span className="text-[10px] font-mono text-muted">
                        Page {page} of {totalPages}
                    </span>
                    <div className="flex items-center gap-1.5">
                        <button
                            type="button"
                            disabled={page <= 1}
                            onClick={() => onPageChange(page - 1)}
                            aria-label="Previous page"
                            className="grid place-items-center h-7 w-7 rounded-lg border border-line text-muted hover:text-ink hover:bg-surface disabled:opacity-40 disabled:cursor-not-allowed transition"
                        >
                            <ChevronLeft className="h-3.5 w-3.5" />
                        </button>
                        <button
                            type="button"
                            disabled={page >= totalPages}
                            onClick={() => onPageChange(page + 1)}
                            aria-label="Next page"
                            className="grid place-items-center h-7 w-7 rounded-lg border border-line text-muted hover:text-ink hover:bg-surface disabled:opacity-40 disabled:cursor-not-allowed transition"
                        >
                            <ChevronRight className="h-3.5 w-3.5" />
                        </button>
                    </div>
                </div>
            )}

            <CategoryModal
                open={formTarget !== null}
                category={formTarget === 'new' ? null : formTarget}
                onClose={() => setFormTarget(null)}
                onCreated={() => {
                    setFormTarget(null);
                    onSaved();
                }}
            />

            <ConfirmationModal
                isOpen={!!deleteTarget}
                onClose={() => setDeleteTarget(null)}
                onConfirm={confirmDelete}
                title={`Delete "${deleteTarget?.name ?? ''}"?`}
                description="Events using this category will keep their listing but lose their category tag. This cannot be undone."
                confirmText="Delete Category"
                variant="danger"
                isLoading={isDeleting}
            />
        </div>
    );
}
