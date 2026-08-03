'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { MoreVertical } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface MoreActionItem {
    label: string;
    icon: React.ReactNode;
    onClick?: () => void;
    href?: string;
    tone?: 'default' | 'danger' | 'success';
    disabled?: boolean;
}

const TONE_CLASS: Record<NonNullable<MoreActionItem['tone']>, string> = {
    default: 'text-ink hover:bg-surface-alt',
    danger: 'text-danger hover:bg-danger/10',
    success: 'text-success hover:bg-success/10',
};

const MENU_WIDTH = 192; // w-48
const VIEWPORT_MARGIN = 8;
const GAP = 4;

interface MenuPosition {
    left: number;
    openUp: boolean;
    /** CSS `top` (openUp: false) or `bottom` (openUp: true) value, in px. */
    offset: number;
}

/** Compact "⋮" menu, portaled to document.body and fixed-positioned off the trigger button's
 *  live getBoundingClientRect() — escapes any ancestor's overflow-hidden/overflow-x-auto
 *  clipping (e.g. a table's scroll wrapper), unlike an absolutely-positioned menu nested
 *  inside it. Auto-flips above the trigger when it sits in the bottom 30% of the viewport. */
export default function MoreActionsDropdown({ items, ariaLabel }: { items: MoreActionItem[]; ariaLabel: string }) {
    const [open, setOpen] = useState(false);
    const [position, setPosition] = useState<MenuPosition | null>(null);
    const buttonRef = useRef<HTMLButtonElement>(null);
    const menuRef = useRef<HTMLDivElement>(null);

    const computePosition = useCallback((): MenuPosition | null => {
        const btn = buttonRef.current;
        if (!btn) return null;
        const rect = btn.getBoundingClientRect();
        const viewportHeight = window.innerHeight;
        const viewportWidth = window.innerWidth;

        const openUp = rect.bottom > viewportHeight * 0.7;
        const offset = openUp ? viewportHeight - rect.top + GAP : rect.bottom + GAP;

        let left = rect.right - MENU_WIDTH;
        left = Math.max(VIEWPORT_MARGIN, Math.min(left, viewportWidth - MENU_WIDTH - VIEWPORT_MARGIN));

        return { left, openUp, offset };
    }, []);

    const toggle = () => {
        setOpen((v) => {
            if (v) return false;
            setPosition(computePosition());
            return true;
        });
    };

    const close = useCallback(() => setOpen(false), []);

    useEffect(() => {
        if (!open) return;

        const handlePointerDown = (e: MouseEvent) => {
            const target = e.target as Node;
            if (buttonRef.current?.contains(target) || menuRef.current?.contains(target)) return;
            close();
        };
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') close();
        };

        document.addEventListener('mousedown', handlePointerDown);
        document.addEventListener('keydown', handleKeyDown);
        // capture: true — scroll events don't bubble, but this still catches a scroll on any
        // nested scrollable ancestor (e.g. the table's own overflow-x-auto wrapper), not just
        // window-level scroll, since capture fires top-down before the event reaches its target.
        window.addEventListener('scroll', close, true);
        window.addEventListener('resize', close);

        return () => {
            document.removeEventListener('mousedown', handlePointerDown);
            document.removeEventListener('keydown', handleKeyDown);
            window.removeEventListener('scroll', close, true);
            window.removeEventListener('resize', close);
        };
    }, [open, close]);

    const itemClass = (item: MoreActionItem) =>
        cn(
            'flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs font-semibold transition disabled:opacity-40 disabled:cursor-not-allowed',
            TONE_CLASS[item.tone ?? 'default']
        );

    return (
        <>
            <button
                ref={buttonRef}
                type="button"
                onClick={toggle}
                aria-haspopup="true"
                aria-expanded={open}
                aria-label={ariaLabel}
                className="p-2 rounded-lg text-muted hover:text-ink hover:bg-surface-alt transition"
            >
                <MoreVertical className="w-3.5 h-3.5" />
            </button>

            {open &&
                position &&
                typeof document !== 'undefined' &&
                createPortal(
                    <div
                        ref={menuRef}
                        style={{
                            position: 'fixed',
                            left: position.left,
                            width: MENU_WIDTH,
                            ...(position.openUp ? { bottom: position.offset } : { top: position.offset }),
                        }}
                        className="z-[9999] rounded-xl border border-line bg-surface shadow-2xl shadow-ink/10 p-1.5"
                    >
                        {items.map((item, i) =>
                            item.href ? (
                                <Link key={i} href={item.href} onClick={close} className={itemClass(item)}>
                                    <span className="shrink-0 [&>svg]:h-3.5 [&>svg]:w-3.5">{item.icon}</span>
                                    {item.label}
                                </Link>
                            ) : (
                                <button
                                    key={i}
                                    type="button"
                                    disabled={item.disabled}
                                    onClick={() => {
                                        close();
                                        item.onClick?.();
                                    }}
                                    className={itemClass(item)}
                                >
                                    <span className="shrink-0 [&>svg]:h-3.5 [&>svg]:w-3.5">{item.icon}</span>
                                    {item.label}
                                </button>
                            )
                        )}
                    </div>,
                    document.body
                )}
        </>
    );
}
