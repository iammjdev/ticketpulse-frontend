export function formatBaht(amount: number): string {
    return `฿${Math.round(amount).toLocaleString('en-US')}`;
}

export function formatCompactBaht(amount: number): string {
    if (amount >= 1_000_000) return `฿${(amount / 1_000_000).toFixed(2)}M`;
    if (amount >= 1_000) return `฿${(amount / 1_000).toFixed(1)}K`;
    return formatBaht(amount);
}
