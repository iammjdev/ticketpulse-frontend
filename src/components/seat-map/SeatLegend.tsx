import React from 'react';

const ITEMS: { label: string; swatchClass: string }[] = [
    { label: 'Available', swatchClass: 'bg-[var(--tp-accent-purple)]' },
    { label: 'Selected', swatchClass: 'bg-[var(--tp-gold)]' },
    { label: 'Held', swatchClass: 'bg-[var(--tp-warning)]' },
    { label: 'Sold', swatchClass: 'bg-[var(--tp-border)]' },
];

export default function SeatLegend({ className }: { className?: string }) {
    return (
        <div className={`flex items-center justify-center gap-5 text-[11px] text-muted ${className ?? ''}`}>
            {ITEMS.map((item) => (
                <div key={item.label} className="flex items-center gap-1.5">
                    <span className={`h-3 w-3 rounded-full ${item.swatchClass}`} />
                    <span>{item.label}</span>
                </div>
            ))}
        </div>
    );
}
