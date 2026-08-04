'use client';

import React, { useEffect, useState } from 'react';
import { Tag, AlertCircle } from 'lucide-react';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { createAdminCategory, updateAdminCategory, ApiError } from '@/lib/api';
import type { Category } from '@/lib/api';
import type { AsyncComboboxOption } from '@/components/ui/AsyncCombobox';

interface CategoryModalProps {
    open: boolean;
    /** When set, the modal edits this category instead of creating a new one. */
    category?: Category | null;
    initialName?: string;
    onClose: () => void;
    onCreated: (option: AsyncComboboxOption) => void;
}

export default function CategoryModal({ open, category = null, initialName = '', onClose, onCreated }: CategoryModalProps) {
    const isEditing = !!category;
    const [name, setName] = useState(initialName);
    const [error, setError] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (open) {
            setName(category ? category.name : initialName);
            setError(null);
        }
    }, [open, initialName, category]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const trimmed = name.trim();
        if (!trimmed) {
            setError('Category name is required.');
            return;
        }
        setSubmitting(true);
        setError(null);
        try {
            const res = isEditing
                ? await updateAdminCategory(category!.id, { name: trimmed })
                : await createAdminCategory({ name: trimmed });
            onCreated({ id: res.category.id, label: res.category.name });
            onClose();
        } catch (err) {
            setError(err instanceof ApiError ? err.message : `Failed to ${isEditing ? 'update' : 'create'} category.`);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <Modal
            open={open}
            onClose={onClose}
            labelledBy="category-modal-title"
            title={isEditing ? 'Edit Category' : 'New Category'}
            icon={<Tag className="h-5 w-5" />}
        >
            <form onSubmit={handleSubmit} className="space-y-3">
                {error && (
                    <div role="alert" className="flex items-center gap-2 rounded-xl bg-danger/10 border border-danger/30 text-danger text-xs px-3 py-2">
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                        <span>{error}</span>
                    </div>
                )}
                <label className="block space-y-1">
                    <span className="text-xs font-semibold text-ink">Name</span>
                    <Input autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Comedy" />
                </label>
                <Button type="submit" className="w-full" isLoading={submitting}>
                    {isEditing ? 'Save Changes' : 'Create Category'}
                </Button>
            </form>
        </Modal>
    );
}
