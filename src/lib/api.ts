import type {
    NewsArticle,
    NewsListResponse,
    FetchNewsListParams,
    CreateNewsPayload,
    UpdateNewsPayload,
} from '@/types/news';
import type { Seat } from '@/types/seatMap';

export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8080';

export const TOKEN_STORAGE_KEY = 'ticketpulse_token';
export const USER_STORAGE_KEY = 'ticketpulse_user';

export class ApiError extends Error {
    status: number;
    constructor(status: number, message: string) {
        super(message);
        this.status = status;
        this.name = 'ApiError';
    }
}

export function getStoredToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function clearSession() {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
}

interface ApiFetchOptions extends RequestInit {
    /** Skip the automatic 401 -> clear-session-and-redirect behavior (e.g. for the login/register calls themselves). */
    skipAuthRedirect?: boolean;
}

/** Central fetch wrapper for the TicketPulse Go API: attaches the bearer token from
 * localStorage and clears the session + redirects to /login on a 401 response. */
export async function apiFetch<T>(path: string, options: ApiFetchOptions = {}): Promise<T> {
    const { skipAuthRedirect, headers: headersInit, ...rest } = options;
    const token = getStoredToken();

    const headers = new Headers(headersInit);
    // FormData bodies need the browser to set their own multipart boundary — never force JSON on those.
    if (!headers.has('Content-Type') && rest.body && !(rest.body instanceof FormData)) {
        headers.set('Content-Type', 'application/json');
    }
    if (token) {
        headers.set('Authorization', `Bearer ${token}`);
    }

    const res = await fetch(`${API_BASE_URL}${path}`, { ...rest, headers });

    if (res.status === 401 && !skipAuthRedirect) {
        clearSession();
        if (typeof window !== 'undefined') {
            const { pathname } = window.location;
            // Admin routes have their own login page — bouncing an expired admin session to
            // the public /login would land them on the wrong form entirely.
            const isAdminRoute = pathname.startsWith('/admin');
            const loginPath = isAdminRoute ? '/admin/login' : '/login';
            if (!pathname.startsWith(loginPath)) {
                window.location.href = `${loginPath}?redirect=${encodeURIComponent(pathname)}`;
            }
        }
        throw new ApiError(401, 'Session expired. Please log in again.');
    }

    const data = await res.json().catch(() => null);

    if (!res.ok) {
        throw new ApiError(res.status, data?.error ?? 'Something went wrong. Please try again.');
    }

    return data as T;
}

/** Shape returned by the Go backend's /api/v1/auth/* and /api/v1/users/profile endpoints. */
export interface ApiUserResponse {
    id: string;
    email: string;
    full_name: string;
    phone: string | null;
    national_id: string | null;
    role: 'USER' | 'ADMIN' | 'GATE_STAFF';
    member_tier: 'REGULAR' | 'VIP' | 'VVIP';
}

export type OrderStatus = 'PENDING' | 'COMPLETED' | 'CHECKED_IN' | 'CANCELLED' | 'EXPIRED';

export interface OrderRecord {
    id: string;
    event_id: string;
    event_title: string;
    venue_name: string;
    event_date: string;
    poster_url: string | null;
    zone_id: string | null;
    quantity: number;
    total_amount: number;
    status: OrderStatus;
    created_at: string;
    checked_in_at: string | null;
    /** HMAC-SHA256(order id) — embedded in the ticket's QR payload and re-verified at the gate. */
    signature: string;
}

/** Fetches the authenticated user's real order history. */
export function getMyOrders() {
    return apiFetch<{ orders: OrderRecord[] }>('/api/v1/orders/my-orders');
}

export interface UpdateProfilePayload {
    full_name: string;
    phone: string;
    national_id: string;
}

/** Updates the authenticated user's name/phone/national ID. */
export function updateUserProfile(payload: UpdateProfilePayload) {
    return apiFetch<{ user: ApiUserResponse }>('/api/v1/users/profile', {
        method: 'PUT',
        body: JSON.stringify(payload),
    });
}

/** Changes the authenticated user's password after verifying the current one. */
export function changeUserPassword(currentPassword: string, newPassword: string) {
    return apiFetch<{ message: string }>('/api/v1/users/password', {
        method: 'PUT',
        body: JSON.stringify({ current_password: currentPassword, new_password: newPassword }),
    });
}

/** The exact JSON shape encoded into each ticket's QR code. */
export interface TicketQRPayload {
    ticket_id: string;
    sig: string;
    ts: number;
}

export function buildTicketQRPayload(order: OrderRecord, ts: number): TicketQRPayload {
    return { ticket_id: order.id, sig: order.signature, ts };
}

export interface VerifyTicketResult {
    ticket_id: string;
    user_name: string;
    event_title: string;
    zone_name: string | null;
    checked_in_at: string | null;
    status: OrderStatus;
}

/** Gate-side scan: authenticates the QR payload's HMAC signature and checks the ticket in.
 * ADMIN/GATE_STAFF only. */
export function verifyTicketScan(ticketId: string, signature: string) {
    return apiFetch<VerifyTicketResult>('/api/v1/tickets/verify', {
        method: 'POST',
        body: JSON.stringify({ ticket_id: ticketId, signature }),
    });
}

/** Mirrors the backend's real `event_status` enum (scripts/init.sql). */
export type EventStatus = 'UPCOMING' | 'PRE_WAITING' | 'LIVE' | 'ENDED' | 'CANCELLED';

/** List-view shape returned by GET /api/v1/events. */
export interface EventSummary {
    id: string;
    title: string;
    banner_url: string;
    event_date: string;
    status: EventStatus;
    venue_name: string;
    venue_location: string;
    min_price: number;
}

export interface Venue {
    id: string;
    name: string;
    location: string;
    capacity: number;
    city: string;
    map_url: string;
}

export interface Category {
    id: string;
    name: string;
    slug: string;
    created_at: string;
}

export interface CategorySummary {
    id: string;
    name: string;
    slug: string;
}

export interface Zone {
    id: string;
    name: string;
    type: 'SEATED' | 'STANDING';
    price: number;
    total_capacity: number;
    available_seats: number;
}

/** Detail shape returned by GET /api/v1/events/:id — joined with venue and ticket zones. */
export interface EventDetail {
    id: string;
    title: string;
    description: string;
    banner_url: string;
    description_rich: string;
    event_date: string;
    status: EventStatus;
    requires_id_verification: boolean;
    category: CategorySummary | null;
    venue: Venue;
    zones: Zone[];
}

/** Fetches all non-ENDED events, ordered by upcoming date. */
export function fetchEvents() {
    return apiFetch<{ events: EventSummary[] }>('/api/v1/events');
}

export interface AdminVenueListResponse {
    venues: Venue[];
    total: number;
    page: number;
    limit: number;
    total_pages: number;
}

export interface FetchAdminVenuesParams {
    search?: string;
    page?: number;
    limit?: number;
}

/** Fetches venues with optional search, paginated — backs the venue AsyncCombobox and the
 * venue management table. ADMIN only. */
export function fetchAdminVenues(params: FetchAdminVenuesParams = {}) {
    const qs = new URLSearchParams();
    if (params.search) qs.set('search', params.search);
    if (params.page) qs.set('page', String(params.page));
    if (params.limit) qs.set('limit', String(params.limit));
    const s = qs.toString();
    return apiFetch<AdminVenueListResponse>(`/api/v1/admin/venues${s ? `?${s}` : ''}`);
}

export interface CreateVenuePayload {
    name: string;
    address: string;
    city?: string;
    capacity: number;
    map_url?: string;
}

/** Creates a venue. ADMIN only. */
export function createAdminVenue(payload: CreateVenuePayload) {
    return apiFetch<{ venue: Venue }>('/api/v1/admin/venues', {
        method: 'POST',
        body: JSON.stringify(payload),
    });
}

/** Patches an existing venue. ADMIN only. */
export function updateAdminVenue(id: string, payload: CreateVenuePayload) {
    return apiFetch<{ venue: Venue }>(`/api/v1/admin/venues/${id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
    });
}

/** Deletes a venue. Fails with a 409 ApiError if it has any events. ADMIN only. */
export function deleteAdminVenue(id: string) {
    return apiFetch<{ message: string; id: string }>(`/api/v1/admin/venues/${id}`, {
        method: 'DELETE',
    });
}

export interface CategoryListResponse {
    categories: Category[];
    total: number;
    page: number;
    limit: number;
    total_pages: number;
}

export interface FetchAdminCategoriesParams {
    search?: string;
    page?: number;
    limit?: number;
}

/** Fetches categories with optional search, paginated — backs the category AsyncCombobox. ADMIN only. */
export function fetchAdminCategories(params: FetchAdminCategoriesParams = {}) {
    const qs = new URLSearchParams();
    if (params.search) qs.set('search', params.search);
    if (params.page) qs.set('page', String(params.page));
    if (params.limit) qs.set('limit', String(params.limit));
    const s = qs.toString();
    return apiFetch<CategoryListResponse>(`/api/v1/admin/categories${s ? `?${s}` : ''}`);
}

export interface CreateCategoryPayload {
    name: string;
    slug?: string;
}

/** Creates a category. Slug auto-generates from name when omitted. ADMIN only. */
export function createAdminCategory(payload: CreateCategoryPayload) {
    return apiFetch<{ category: Category }>('/api/v1/admin/categories', {
        method: 'POST',
        body: JSON.stringify(payload),
    });
}

/** Patches an existing category. ADMIN only. */
export function updateAdminCategory(id: string, payload: CreateCategoryPayload) {
    return apiFetch<{ category: Category }>(`/api/v1/admin/categories/${id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
    });
}

/** Deletes a category. Events referencing it fall back to no category. ADMIN only. */
export function deleteAdminCategory(id: string) {
    return apiFetch<{ message: string; id: string }>(`/api/v1/admin/categories/${id}`, {
        method: 'DELETE',
    });
}

/** Fetches a single event joined with its venue and ticket zones. */
export function fetchEventById(eventId: string) {
    return apiFetch<{ event: EventDetail }>(`/api/v1/events/${eventId}`);
}

export interface CreateEventZonePayload {
    name: string;
    type: 'SEATED' | 'STANDING';
    price: number;
    total_capacity: number;
}

export interface CreateEventPayload {
    venue_id: string;
    category_id: string;
    title: string;
    description: string;
    banner_url: string;
    description_rich: string;
    event_date: string;
    status: EventStatus;
    zones: CreateEventZonePayload[];
}

/** Creates a new event + zones and pre-warms their Redis stock. ADMIN only. */
export function createAdminEvent(payload: CreateEventPayload) {
    return apiFetch<{ event: EventDetail }>('/api/v1/admin/events', {
        method: 'POST',
        body: JSON.stringify(payload),
    });
}

export interface UpdateEventMetadataPayload {
    venue_id: string;
    category_id: string;
    title: string;
    description: string;
    banner_url: string;
    description_rich: string;
    event_date: string;
    requires_id_verification: boolean;
}

/** Overwrites an event's editable metadata — title, description, venue, poster, date, and
 * ID-verification requirement. Does not touch zones or status. ADMIN only. */
export function updateAdminEvent(eventId: string, payload: UpdateEventMetadataPayload) {
    return apiFetch<{ event: EventDetail }>(`/api/v1/admin/events/${eventId}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
    });
}

/** Transitions an event's lifecycle status in Postgres and mirrors it into Redis. ADMIN only. */
export function transitionEventStatus(eventId: string, status: EventStatus) {
    return apiFetch<{ event: EventDetail }>(`/api/v1/admin/events/${eventId}/status`, {
        method: 'POST',
        body: JSON.stringify({ status }),
    });
}

/** Soft-deletes an event. Fails with a 409 ApiError if any PENDING/COMPLETED/CHECKED_IN order
 * still references it. ADMIN only. */
export function deleteAdminEvent(eventId: string) {
    return apiFetch<{ message: string; id: string }>(`/api/v1/admin/events/${eventId}`, {
        method: 'DELETE',
    });
}

export interface WarmupStockPayload {
    event_id: string;
    zone_id: string;
    stock: number;
}

export interface WarmupStockResponse {
    message: string;
    event_id: string;
    zone_id: string;
    stock: number;
}

/** Pushes a zone's ticket stock counter into Redis. Standalone dev/ops utility route —
 * unauthenticated on the backend, separate from the auto-warmup baked into createAdminEvent. */
export function warmupTicketStock(payload: WarmupStockPayload) {
    return apiFetch<WarmupStockResponse>('/api/v1/tickets/warmup', {
        method: 'POST',
        body: JSON.stringify(payload),
    });
}

/** List-view shape returned by GET /api/v1/admin/events — sold/revenue are aggregated from
 * paid orders on the backend, not the seed-time seat_zones column. */
export interface AdminEventSummary {
    id: string;
    title: string;
    banner_url: string;
    event_date: string;
    status: EventStatus;
    venue_name: string;
    venue_location: string;
    category: CategorySummary | null;
    total_capacity: number;
    tickets_sold: number;
    revenue: number;
}

export interface AdminEventListResponse {
    events: AdminEventSummary[];
    total: number;
    page: number;
    limit: number;
    total_pages: number;
}

export interface FetchAdminEventsParams {
    status?: EventStatus;
    page?: number;
    limit?: number;
}

/** Fetches every event regardless of status, paginated, with real sold-count/revenue. ADMIN only. */
export function fetchAdminEvents(params: FetchAdminEventsParams = {}) {
    const qs = new URLSearchParams();
    if (params.status) qs.set('status', params.status);
    if (params.page) qs.set('page', String(params.page));
    if (params.limit) qs.set('limit', String(params.limit));
    const s = qs.toString();
    return apiFetch<AdminEventListResponse>(`/api/v1/admin/events${s ? `?${s}` : ''}`);
}

/** Real backend user role — "STAFF_SCANNER" is accepted as a write-side alias for this value
 * but the API always returns/stores GATE_STAFF. */
export type AdminUserRole = 'USER' | 'ADMIN' | 'GATE_STAFF';

/** One row of a user's real login audit trail (login_events table). */
export interface AdminLoginEventRecord {
    id: string;
    ip_address: string;
    user_agent: string;
    success: boolean;
    created_at: string;
}

/** Shape returned by GET /api/v1/admin/users. last_login_at/order_count/login_events are
 * aggregated server-side from login_events/orders — real, not client-computed. */
export interface AdminUserRecord {
    id: string;
    email: string;
    full_name: string;
    phone: string;
    role: AdminUserRole;
    member_tier: 'REGULAR' | 'VIP' | 'VVIP';
    is_verified: boolean;
    is_suspended: boolean;
    created_at: string;
    updated_at: string;
    last_login_at: string | null;
    order_count: number;
    login_events: AdminLoginEventRecord[];
}

export interface AdminUserListResponse {
    users: AdminUserRecord[];
    total: number;
    page: number;
    limit: number;
    total_pages: number;
}

export interface FetchAdminUsersParams {
    role?: AdminUserRole | 'STAFF_SCANNER';
    search?: string;
    page?: number;
    limit?: number;
}

/** Fetches the user directory with optional role/search filters, paginated. ADMIN only. */
export function fetchAdminUsers(params: FetchAdminUsersParams = {}) {
    const qs = new URLSearchParams();
    if (params.role) qs.set('role', params.role);
    if (params.search) qs.set('search', params.search);
    if (params.page) qs.set('page', String(params.page));
    if (params.limit) qs.set('limit', String(params.limit));
    const s = qs.toString();
    return apiFetch<AdminUserListResponse>(`/api/v1/admin/users${s ? `?${s}` : ''}`);
}

export interface UpdateAdminUserPayload {
    role?: AdminUserRole | 'STAFF_SCANNER';
    status?: 'ACTIVE' | 'SUSPENDED';
}

/** Patches a user's role and/or suspension status. At least one field is required. ADMIN only. */
export function updateAdminUserRole(id: string, payload: UpdateAdminUserPayload) {
    return apiFetch<{ user: AdminUserRecord }>(`/api/v1/admin/users/${id}/role`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
    });
}

export interface CreateAdminUserPayload {
    full_name: string;
    email: string;
    password: string;
    role: AdminUserRole | 'STAFF_SCANNER';
}

/** Creates a new staff/admin account directly — pre-verified, no OTP flow. ADMIN only. */
export function createAdminUser(payload: CreateAdminUserPayload) {
    return apiFetch<{ user: AdminUserRecord }>('/api/v1/admin/users', {
        method: 'POST',
        body: JSON.stringify(payload),
    });
}

export interface EditAdminUserPayload {
    full_name: string;
    email: string;
    role: AdminUserRole | 'STAFF_SCANNER';
    is_suspended: boolean;
}

/** Overwrites a user's full profile — name, email, role, and suspended state. ADMIN only. */
export function editAdminUser(id: string, payload: EditAdminUserPayload) {
    return apiFetch<{ user: AdminUserRecord }>(`/api/v1/admin/users/${id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
    });
}

/** Soft-deletes a user — order/login history is retained, the account stops being able to log
 * in or appear in the directory. ADMIN only. */
export function deleteAdminUser(id: string) {
    return apiFetch<{ message: string; id: string }>(`/api/v1/admin/users/${id}`, {
        method: 'DELETE',
    });
}

/** Triggers an admin-issued password reset email for a user — generates a 15-minute Redis
 * token and publishes to Kafka for the password reset worker to send. ADMIN only. */
export function adminTriggerPasswordReset(id: string) {
    return apiFetch<{ message: string; user_id: string }>(`/api/v1/admin/users/${id}/reset-password-email`, {
        method: 'POST',
    });
}

/** Shape returned by GET /api/v1/admin/stats — gross_revenue/tickets_sold/checked_in_count are
 * aggregated from paid orders in PostgreSQL, active_queue_length/active_holds come from Redis,
 * gate_scan_velocity is a trailing-60s check-in count. */
export interface AdminStats {
    gross_revenue: number;
    tickets_sold: number;
    checked_in_count: number;
    checked_in_share: number;
    active_queue_length: number;
    active_holds: number;
    gate_scan_velocity: number;
}

/** Fetches platform-wide revenue/ticket/queue/hold/scan-velocity stats. ADMIN only. */
export function fetchAdminStats() {
    return apiFetch<AdminStats>('/api/v1/admin/stats');
}

export type DashboardRangeKey = 'today' | '7d' | '30d' | 'ytd';

export interface AdminSalesPoint {
    bucket: string;
    revenue: number;
    tickets_sold: number;
}

export interface AdminRangeTotal {
    revenue: number;
    tickets_sold: number;
}

/** Shape returned by GET /api/v1/admin/dashboard/sales-series — bucketed revenue/tickets for
 * the requested range, plus current/prior period totals for a real delta computation. */
export interface AdminSalesSeriesResponse {
    range: DashboardRangeKey;
    points: AdminSalesPoint[];
    current_total: AdminRangeTotal;
    prior_total: AdminRangeTotal;
}

/** Fetches the sales & ticket velocity time series for the given range. ADMIN only. */
export function fetchAdminSalesSeries(range: DashboardRangeKey) {
    return apiFetch<AdminSalesSeriesResponse>(`/api/v1/admin/dashboard/sales-series?range=${range}`);
}

export interface AdminZoneBreakdownRecord {
    /** Only populated when scoped to a single event via fetchAdminZoneBreakdown(eventId). */
    id?: string;
    name: string;
    sold: number;
    capacity: number;
    revenue: number;
}

/** Fetches sold/capacity/revenue per zone. Pass eventId to scope to one event's own zones
 * (with real zone ids); omit to aggregate by zone_name across every event. ADMIN only. */
export function fetchAdminZoneBreakdown(eventId?: string) {
    const qs = eventId ? `?event_id=${encodeURIComponent(eventId)}` : '';
    return apiFetch<{ zones: AdminZoneBreakdownRecord[] }>(`/api/v1/admin/dashboard/zone-breakdown${qs}`);
}

/** Shape returned by GET /api/v1/admin/dashboard/health — live Redis/Kafka/Postgres metrics. */
export interface AdminSystemHealth {
    redis: { status: 'healthy' | 'degraded'; active_holds: number; memory_used_bytes: number };
    kafka: { status: 'healthy' | 'degraded'; consumer_lag: number; topic: string; consumer_group: string };
    postgres: {
        status: 'healthy' | 'degraded';
        total_conns: number;
        idle_conns: number;
        acquired_conns: number;
        max_conns: number;
        ping_ms: number;
    };
}

/** Fetches live infrastructure health for the system health panel. ADMIN only. */
export function fetchAdminSystemHealth() {
    return apiFetch<AdminSystemHealth>('/api/v1/admin/dashboard/health');
}

/** Shape returned by GET /api/v1/admin/orders — every order platform-wide, joined with the
 * placing user and event. */
export interface AdminOrderRecord {
    id: string;
    user_id: string;
    user_email: string;
    user_full_name: string;
    event_id: string;
    event_title: string;
    zone_id: string;
    zone_name: string;
    quantity: number;
    total_amount: number;
    status: OrderStatus;
    created_at: string;
    checked_in_at: string | null;
    /** HMAC-SHA256(order id) — same signature embedded in the ticket's QR payload. */
    signature: string;
}

export interface AdminOrderListResponse {
    orders: AdminOrderRecord[];
    total: number;
    page: number;
    limit: number;
    total_pages: number;
}

export interface FetchAdminOrdersParams {
    status?: OrderStatus;
    /** Matches against order id, customer email, customer name, or event title. */
    search?: string;
    /** Inclusive, YYYY-MM-DD. */
    startDate?: string;
    /** Inclusive, YYYY-MM-DD. */
    endDate?: string;
    page?: number;
    limit?: number;
}

/** Fetches every order platform-wide, optionally filtered by status/search/date range,
 * paginated. ADMIN only. */
export function fetchAdminOrders(params: FetchAdminOrdersParams = {}) {
    const qs = new URLSearchParams();
    if (params.status) qs.set('status', params.status);
    if (params.search) qs.set('search', params.search);
    if (params.startDate) qs.set('start_date', params.startDate);
    if (params.endDate) qs.set('end_date', params.endDate);
    if (params.page) qs.set('page', String(params.page));
    if (params.limit) qs.set('limit', String(params.limit));
    const s = qs.toString();
    return apiFetch<AdminOrderListResponse>(`/api/v1/admin/orders${s ? `?${s}` : ''}`);
}

/** Re-triggers the e-ticket confirmation email for a PAID order, from the admin orders
 * console. Same effect as resendTicketEmail, but through the admin-scoped route. ADMIN only. */
export function resendAdminOrderEmail(orderId: string) {
    return apiFetch<{ message: string; order_id: string }>(`/api/v1/admin/orders/${orderId}/resend-email`, {
        method: 'POST',
    });
}

/** Cancels a PENDING or COMPLETED order and releases its reserved zone stock back to Redis.
 * A CHECKED_IN, already-CANCELLED, or EXPIRED order returns 409. ADMIN only. */
export function cancelAdminOrder(orderId: string) {
    return apiFetch<{ order_id: string; status: OrderStatus }>(`/api/v1/admin/orders/${orderId}/cancel`, {
        method: 'POST',
    });
}

/** Shape returned by the admin queue control endpoints — real Redis-backed values, not
 * simulated: backlog is the live ZCARD sum across every event's queue, release_rate/paused
 * are persisted admin config read back on every call. */
export interface AdminQueueStatus {
    backlog: number;
    release_rate: number;
    paused: boolean;
}

/** Fetches the current virtual-queue backlog, dispatch rate, and pause state. ADMIN only. */
export function fetchAdminQueueStatus() {
    return apiFetch<AdminQueueStatus>('/api/v1/admin/queue/status');
}

/** Persists a new token-bucket dispatch rate (100-2000 users/sec). ADMIN only. */
export function setAdminQueueRate(rate: number) {
    return apiFetch<AdminQueueStatus>('/api/v1/admin/queue/rate', {
        method: 'PUT',
        body: JSON.stringify({ rate }),
    });
}

/** Toggles the emergency dispatch-pause flag. ADMIN only. */
export function setAdminQueuePaused(paused: boolean) {
    return apiFetch<AdminQueueStatus>('/api/v1/admin/queue/pause', {
        method: 'PUT',
        body: JSON.stringify({ paused }),
    });
}

/** Deletes every event's virtual-queue ZSET. ADMIN only, irreversible. */
export function flushAdminQueue() {
    return apiFetch<{ flushed_count: number }>('/api/v1/admin/queue/flush', {
        method: 'POST',
    });
}

/** Deletes every cache:* key (static read-through cache only — seat locks, queues, and ticket
 *  holds live under other prefixes and are never touched). ADMIN only, irreversible. */
export function flushAdminCache() {
    return apiFetch<{ cleared_count: number }>('/api/v1/admin/system/flush-cache', {
        method: 'POST',
    });
}

function newsQueryString(params: FetchNewsListParams): string {
    const qs = new URLSearchParams();
    if (params.category) qs.set('category', params.category);
    if (params.search) qs.set('search', params.search);
    if (params.page) qs.set('page', String(params.page));
    if (params.limit) qs.set('limit', String(params.limit));
    const s = qs.toString();
    return s ? `?${s}` : '';
}

/** Fetches published news articles, optionally filtered by category/search and paginated.
 * The default (page 1, unfiltered) query is Redis-cached on the backend. */
export function fetchNewsList(params: FetchNewsListParams = {}) {
    return apiFetch<NewsListResponse>(`/api/v1/news${newsQueryString(params)}`);
}

/** Fetches a single published article by slug and bumps its view count. */
export function fetchNewsBySlug(slug: string) {
    return apiFetch<{ article: NewsArticle }>(`/api/v1/news/${encodeURIComponent(slug)}`);
}

/** Fetches every article (drafts included) for the admin CMS table. ADMIN only. */
export function fetchAdminNewsList(params: FetchNewsListParams = {}) {
    return apiFetch<NewsListResponse>(`/api/v1/admin/news${newsQueryString(params)}`);
}

/** Creates a new article. Slug auto-generates from title when omitted. ADMIN only. */
export function createAdminNews(payload: CreateNewsPayload) {
    return apiFetch<{ article: NewsArticle }>('/api/v1/admin/news', {
        method: 'POST',
        body: JSON.stringify(payload),
    });
}

/** Patches an existing article. ADMIN only. */
export function updateAdminNews(id: string, payload: UpdateNewsPayload) {
    return apiFetch<{ article: NewsArticle }>(`/api/v1/admin/news/${id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
    });
}

/** Deletes an article. ADMIN only. */
export function deleteAdminNews(id: string) {
    return apiFetch<{ message: string }>(`/api/v1/admin/news/${id}`, {
        method: 'DELETE',
    });
}

export type PaymentMethod = 'PROMPTPAY' | 'CREDIT_CARD';

/** Shape returned by POST /api/v1/payments/charge. qr_code_url/promptpay_payload are only
 * populated for PROMPTPAY; expires_at is synced to the order's live Redis TTL. */
export interface ChargeResponse {
    charge_id: string;
    qr_code_url: string;
    promptpay_payload: string;
    expires_at: string;
    amount: number;
}

/** Re-triggers the e-ticket confirmation email for a PAID order. Rate limited server-side to
 * 1 request/60s/order — a 429 response means the caller must wait before retrying. */
export function resendTicketEmail(orderId: string) {
    return apiFetch<{ message: string; order_id: string }>(`/api/v1/orders/${orderId}/resend-email`, {
        method: 'POST',
    });
}

/** Simulates initiating a gateway charge for a pending order. */
export function createPaymentCharge(orderId: string, paymentMethod: PaymentMethod) {
    return apiFetch<ChargeResponse>('/api/v1/payments/charge', {
        method: 'POST',
        body: JSON.stringify({ order_id: orderId, payment_method: paymentMethod }),
    });
}

export interface OrderStatusResponse {
    order_id: string;
    status: OrderStatus;
    expires_in_seconds: number;
}

/** Fast poll target for the checkout page — current status + live countdown. */
export function fetchOrderStatus(orderId: string) {
    return apiFetch<OrderStatusResponse>(`/api/v1/orders/${orderId}/status`);
}

/** Applies the same success side effects as a real gateway webhook, without exposing the
 * webhook HMAC secret to the frontend. ADMIN only — dev/demo tool. */
export function simulatePaymentWebhook(orderId: string) {
    return apiFetch<{ order_id: string; status: OrderStatus }>(`/api/v1/admin/payments/simulate/${orderId}`, {
        method: 'POST',
    });
}

/** Fetches an event's physical seat map merged with live HELD/SOLD status from Redis. */
export function fetchEventSeats(eventId: string) {
    return apiFetch<{ seats: Seat[] }>(`/api/v1/events/${eventId}/seats`);
}

export interface ReserveSeatResponse {
    status: string;
    message: string;
    order_id: string;
    seat_id: string;
}

/** Atomically holds one specific seat and kicks off its PENDING order. Requires auth. */
export function reserveSeat(eventId: string, seatId: string) {
    return apiFetch<ReserveSeatResponse>('/api/v1/tickets/reserve-seat', {
        method: 'POST',
        body: JSON.stringify({ event_id: eventId, seat_id: seatId }),
    });
}

export interface AdminSeatInput {
    zone_id: string;
    row_label: string;
    seat_number: number;
    position_x: number;
    position_y: number;
}

/** Batch-inserts (or upserts) an event's seat map layout coordinates. ADMIN only. */
export function createAdminSeats(eventId: string, seats: AdminSeatInput[]) {
    return apiFetch<{ message: string; count: number }>(`/api/v1/admin/events/${eventId}/seats`, {
        method: 'POST',
        body: JSON.stringify({ seats }),
    });
}

export interface AISeatRow {
    row_label: string;
    seat_count: number;
    start_x: number;
    start_y: number;
}

export interface AISeatZone {
    zone_name: string;
    price: number;
    color_hex: string;
    seat_type: 'SEATED' | 'STANDING';
    rows: AISeatRow[];
}

export interface AISeatStage {
    x: number;
    y: number;
}

/** Vision-inferred layout, already scaled into the 1000x620 world-space canvas
 * CanvasSeatMap renders — nothing here is persisted yet. */
export interface AISeatLayoutPreview {
    stage: AISeatStage;
    zones: AISeatZone[];
}

/** Uploads a poster/seat-map image and asks the backend's AI vision synthesizer to infer a
 * stage anchor, legend colors, and zones/rows from it. Preview-only — nothing is written to
 * Postgres. Pair with confirmAISeatLayout once the admin has reviewed/edited the result.
 * ADMIN only. */
export function previewAISeatLayout(eventId: string, file: File) {
    const formData = new FormData();
    formData.append('poster_image', file);
    return apiFetch<AISeatLayoutPreview>(`/api/v1/admin/events/${eventId}/seats/ai-preview`, {
        method: 'POST',
        body: formData,
    });
}

export interface ConfirmAISeatLayoutResponse {
    seats: Seat[];
    zones: Zone[];
}

/** Persists a (possibly hand-edited) AI-inferred layout: upserts zones, pre-warms their Redis
 * stock, and bulk-creates seats. The only step in the AI seat-map flow that writes to
 * Postgres. ADMIN only. */
export function confirmAISeatLayout(eventId: string, zones: AISeatZone[]) {
    return apiFetch<ConfirmAISeatLayoutResponse>(`/api/v1/admin/events/${eventId}/seats/ai-confirm`, {
        method: 'POST',
        body: JSON.stringify({ zones }),
    });
}
