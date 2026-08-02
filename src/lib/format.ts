export function formatBaht(amount: number): string {
    return `฿${Math.round(amount).toLocaleString('en-US')}`;
}

export function formatCompactBaht(amount: number): string {
    if (amount >= 1_000_000) return `฿${(amount / 1_000_000).toFixed(2)}M`;
    if (amount >= 1_000) return `฿${(amount / 1_000).toFixed(1)}K`;
    return formatBaht(amount);
}

export function formatBytes(bytes: number): string {
    if (bytes >= 1024 ** 3) return `${(bytes / 1024 ** 3).toFixed(2)} GB`;
    if (bytes >= 1024 ** 2) return `${(bytes / 1024 ** 2).toFixed(1)} MB`;
    if (bytes >= 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${bytes} B`;
}
