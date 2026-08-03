'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as Popover from '@radix-ui/react-popover';
import { Command, CommandGroup, CommandInput, CommandItem, CommandList } from 'cmdk';
import { Check, ChevronsUpDown, Loader2, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface AsyncComboboxOption {
    id: string;
    label: string;
    sublabel?: string;
}

interface FetchResult {
    options: AsyncComboboxOption[];
    hasMore: boolean;
}

interface AsyncComboboxProps {
    value: string | null;
    onChange: (id: string | null, option: AsyncComboboxOption | null) => void;
    fetchOptions: (query: string, page: number) => Promise<FetchResult>;
    /** Pre-known label for `value` (e.g. from an already-fetched parent object) so the trigger
     * shows the right label before the popover has ever been opened. */
    selectedOption?: AsyncComboboxOption | null;
    placeholder?: string;
    emptyLabel?: string;
    quickCreateLabel?: string;
    onQuickCreate?: (query: string) => void;
    disabled?: boolean;
    className?: string;
}

const DEBOUNCE_MS = 300;

export default function AsyncCombobox({
    value,
    onChange,
    fetchOptions,
    selectedOption = null,
    placeholder = 'Search…',
    emptyLabel = 'No results found.',
    quickCreateLabel,
    onQuickCreate,
    disabled = false,
    className,
}: AsyncComboboxProps) {
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState('');
    const [options, setOptions] = useState<AsyncComboboxOption[]>([]);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(false);
    const [loading, setLoading] = useState(false);
    const [loadingMore, setLoadingMore] = useState(false);
    const [current, setCurrent] = useState<AsyncComboboxOption | null>(selectedOption);
    const abortRef = useRef<AbortController | null>(null);

    useEffect(() => {
        setCurrent(selectedOption);
    }, [selectedOption]);

    // Debounced search: re-fetch page 1 whenever the popover is open and the query changes.
    useEffect(() => {
        if (!open) return;
        const controller = new AbortController();
        abortRef.current?.abort();
        abortRef.current = controller;

        const timer = setTimeout(async () => {
            setLoading(true);
            try {
                const res = await fetchOptions(query, 1);
                if (controller.signal.aborted) return;
                setOptions(res.options);
                setHasMore(res.hasMore);
                setPage(1);
            } finally {
                if (!controller.signal.aborted) setLoading(false);
            }
        }, DEBOUNCE_MS);

        return () => {
            clearTimeout(timer);
            controller.abort();
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open, query]);

    const loadMore = async () => {
        setLoadingMore(true);
        try {
            const nextPage = page + 1;
            const res = await fetchOptions(query, nextPage);
            setOptions((prev) => [...prev, ...res.options]);
            setHasMore(res.hasMore);
            setPage(nextPage);
        } finally {
            setLoadingMore(false);
        }
    };

    const handleSelect = (option: AsyncComboboxOption) => {
        setCurrent(option);
        onChange(option.id, option);
        setOpen(false);
    };

    return (
        <Popover.Root
            open={open}
            onOpenChange={(next) => {
                setOpen(next);
                if (next) setQuery('');
            }}
        >
            <Popover.Trigger asChild>
                <button
                    type="button"
                    disabled={disabled}
                    className={cn(
                        'flex w-full items-center justify-between gap-2 rounded-xl border border-line bg-surface px-3 py-2.5 text-sm text-ink',
                        'focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary disabled:opacity-50',
                        className
                    )}
                >
                    <span className={cn('truncate text-left', !current && 'text-muted')}>
                        {current ? current.label : placeholder}
                    </span>
                    <ChevronsUpDown className="h-4 w-4 shrink-0 text-muted" />
                </button>
            </Popover.Trigger>

            <Popover.Portal>
                <Popover.Content
                    align="start"
                    sideOffset={6}
                    className="z-[70] w-[--radix-popover-trigger-width] overflow-hidden rounded-xl border border-line bg-surface/95 backdrop-blur-md shadow-2xl"
                >
                    <Command shouldFilter={false} className="flex flex-col">
                        <CommandInput
                            value={query}
                            onValueChange={setQuery}
                            placeholder={placeholder}
                            className="w-full border-b border-line bg-transparent px-3 py-2.5 text-sm text-ink placeholder:text-muted focus:outline-none"
                        />
                        <CommandList className="max-h-64 overflow-y-auto p-1">
                            {loading && (
                                <div className="flex items-center justify-center gap-2 py-4 text-xs text-muted">
                                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                    Loading…
                                </div>
                            )}

                            {!loading && options.length === 0 && (
                                <div className="px-3 py-4 text-center text-xs text-muted">{emptyLabel}</div>
                            )}

                            {!loading && options.length > 0 && (
                                <CommandGroup>
                                    {options.map((option) => (
                                        <CommandItem
                                            key={option.id}
                                            value={option.id}
                                            onSelect={() => handleSelect(option)}
                                            className={cn(
                                                'flex cursor-pointer items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm text-ink',
                                                'aria-selected:bg-primary/10 aria-selected:text-primary'
                                            )}
                                        >
                                            <span className="flex flex-col truncate">
                                                <span className="truncate">{option.label}</span>
                                                {option.sublabel && (
                                                    <span className="truncate text-[10px] text-muted">{option.sublabel}</span>
                                                )}
                                            </span>
                                            {current?.id === option.id && <Check className="h-4 w-4 shrink-0 text-primary" />}
                                        </CommandItem>
                                    ))}
                                </CommandGroup>
                            )}

                            {!loading && hasMore && (
                                <button
                                    type="button"
                                    onClick={loadMore}
                                    disabled={loadingMore}
                                    className="flex w-full items-center justify-center gap-2 py-2 text-xs font-semibold text-primary hover:bg-primary/10 rounded-lg disabled:opacity-50"
                                >
                                    {loadingMore ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : 'Load more'}
                                </button>
                            )}
                        </CommandList>

                        {onQuickCreate && (
                            <button
                                type="button"
                                onClick={() => {
                                    setOpen(false);
                                    onQuickCreate(query);
                                }}
                                className="flex items-center gap-2 border-t border-line px-3 py-2.5 text-xs font-semibold text-primary hover:bg-primary/10"
                            >
                                <Plus className="h-3.5 w-3.5" />
                                {quickCreateLabel ?? 'Create new'}
                            </button>
                        )}
                    </Command>
                </Popover.Content>
            </Popover.Portal>
        </Popover.Root>
    );
}
