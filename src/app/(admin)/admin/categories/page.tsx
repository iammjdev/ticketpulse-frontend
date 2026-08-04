'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { fetchAdminCategories, deleteAdminCategory, ApiError } from '@/lib/api';
import type { Category } from '@/lib/api';
import { useDictionary } from '@/store/useLanguageStore';
import { toast } from '@/store/useToastStore';
import CategoryTable from '@/components/admin/catalog/CategoryTable';

const PAGE_LIMIT = 20;

function errorMessage(err: unknown, fallback: string): string {
    return err instanceof ApiError ? err.message : fallback;
}

export default function AdminCategoriesPage() {
    const { t } = useDictionary();
    const [categories, setCategories] = useState<Category[] | null>(null);
    const [total, setTotal] = useState(0);
    const [totalPages, setTotalPages] = useState(1);
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [error, setError] = useState<string | null>(null);

    // Debounce the search box so every keystroke doesn't fire a request — 300ms matches
    // typical human typing pauses without feeling laggy.
    useEffect(() => {
        const id = setTimeout(() => setDebouncedSearch(search), 300);
        return () => clearTimeout(id);
    }, [search]);

    // A new search term invalidates the current page number (e.g. page 3 of an unfiltered
    // list may not exist once filtered) — always reset to page 1 on search change.
    useEffect(() => {
        setPage(1);
    }, [debouncedSearch]);

    const loadCategories = useCallback(() => {
        (async () => {
            try {
                const res = await fetchAdminCategories({ search: debouncedSearch, page, limit: PAGE_LIMIT });
                setCategories(res.categories);
                setTotal(res.total);
                setTotalPages(Math.max(1, res.total_pages));
                setError(null);
            } catch {
                setCategories([]);
                setError('Failed to load categories. Check that the backend API is running.');
            }
        })();
    }, [debouncedSearch, page]);

    useEffect(() => {
        loadCategories();
    }, [loadCategories]);

    const handleDeleteCategory = async (id: string) => {
        try {
            await deleteAdminCategory(id);
            toast.success('Category deleted.');
            loadCategories();
            return null;
        } catch (err) {
            const message = errorMessage(err, 'Failed to delete category.');
            toast.error(message);
            return message;
        }
    };

    return (
        <div className="space-y-8 max-w-6xl mx-auto">
            <div>
                <h1 className="text-2xl font-black text-ink tracking-tight">{t.admin.categories.title}</h1>
                <p className="text-xs text-muted">{t.admin.categories.subtitle}</p>
            </div>

            {error && (
                <div role="alert" className="p-4 rounded-2xl bg-danger/10 border border-danger/30 text-danger text-sm font-semibold">
                    {error}
                </div>
            )}

            <CategoryTable
                categories={categories}
                total={total}
                page={page}
                totalPages={totalPages}
                search={search}
                onSearchChange={setSearch}
                onPageChange={setPage}
                onDeleteCategory={handleDeleteCategory}
                onSaved={loadCategories}
            />
        </div>
    );
}
