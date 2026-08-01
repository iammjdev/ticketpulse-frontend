import React from 'react';
import { cn } from '@/lib/utils';

export type BadgeTone = 'neutral' | 'primary' | 'success' | 'danger' | 'gold' | 'accent';

const TONE_CLASS: Record<BadgeTone, string> = {
    neutral: 'bg-surface text-muted border-line',
    primary: 'bg-primary/15 text-primary border-primary/30',
    success: 'bg-success/15 text-success border-success/30',
    danger: 'bg-danger/15 text-danger border-danger/30',
    gold: 'bg-gold/15 text-gold border-gold/30',
    accent: 'bg-accent/15 text-accent border-accent/30',
};

export default function Badge({
    tone = 'neutral',
    className,
    children,
}: {
    tone?: BadgeTone;
    className?: string;
    children: React.ReactNode;
}) {
    return (
        <span
            className={cn(
                'inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full border',
                TONE_CLASS[tone],
                className
            )}
        >
            {children}
        </span>
    );
}
