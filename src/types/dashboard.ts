/** Global time-range filter shared across every dashboard widget. */
export type DashboardRange = 'today' | '7d' | '30d' | 'ytd';

export const DASHBOARD_RANGES: { key: DashboardRange; label: string }[] = [
    { key: 'today', label: 'Today' },
    { key: '7d', label: 'Last 7 Days' },
    { key: '30d', label: 'Last 30 Days' },
    { key: 'ytd', label: 'Year to Date' },
];

export type DeltaDirection = 'up' | 'down' | 'flat';

export interface KPIDelta {
    percent: number;
    direction: DeltaDirection;
    /** Whether an "up" reading is the desirable direction — flips the color. */
    positiveIsUp: boolean;
    comparedTo: string;
}

export interface KPICardData {
    id: 'revenue' | 'tickets' | 'holds' | 'scanVelocity';
    label: string;
    value: string;
    delta?: KPIDelta;
    /** Only present for the Tickets Issued card. */
    progress?: { current: number; total: number };
    /** Freeform supporting line shown under the value (holds/scan-velocity cards). */
    caption?: string;
}

/** One point on the sales & ticket velocity trend line. `label` is the pre-formatted axis tick. */
export interface SalesPoint {
    label: string;
    revenue: number;
    ticketsSold: number;
}

export interface ZoneBreakdown {
    id: string;
    name: string;
    sold: number;
    capacity: number;
    revenue: number;
}

export type HealthStatus = 'good' | 'warning' | 'critical';

export interface SystemHealthMetric {
    id: 'redisQueue' | 'kafkaLag' | 'postgresPool';
    label: string;
    status: HealthStatus;
    headline: string;
    detail: string;
}

/** Mirrors the backend's real `order_status` enum (scripts/init.sql). */
export type AdminOrderStatus = 'COMPLETED' | 'PENDING' | 'CHECKED_IN' | 'CANCELLED' | 'EXPIRED';

export const ORDER_STATUS_TABS: { key: AdminOrderStatus | 'ALL'; label: string }[] = [
    { key: 'ALL', label: 'All' },
    { key: 'COMPLETED', label: 'Paid' },
    { key: 'PENDING', label: 'Pending' },
    { key: 'CHECKED_IN', label: 'Checked In' },
    { key: 'CANCELLED', label: 'Cancelled' },
    { key: 'EXPIRED', label: 'Expired' },
];

export interface AdminOrderRow {
    id: string;
    customerName: string;
    customerEmail: string;
    eventTitle: string;
    zoneName: string;
    quantity: number;
    amount: number;
    status: AdminOrderStatus;
    createdAt: string;
    checkedInAt: string | null;
    /** HMAC-SHA256 signature embedded in the ticket QR — mirrors OrderRecord.signature. */
    signature: string;
    signatureValid: boolean;
}

export interface DashboardData {
    range: DashboardRange;
    kpis: KPICardData[];
    sales: SalesPoint[];
    zones: ZoneBreakdown[];
    health: SystemHealthMetric[];
    orders: AdminOrderRow[];
    generatedAt: string;
}
