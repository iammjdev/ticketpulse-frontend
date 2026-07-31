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
    if (!headers.has('Content-Type') && rest.body) {
        headers.set('Content-Type', 'application/json');
    }
    if (token) {
        headers.set('Authorization', `Bearer ${token}`);
    }

    const res = await fetch(`${API_BASE_URL}${path}`, { ...rest, headers });

    if (res.status === 401 && !skipAuthRedirect) {
        clearSession();
        if (typeof window !== 'undefined' && !window.location.pathname.startsWith('/login')) {
            window.location.href = `/login?redirect=${encodeURIComponent(window.location.pathname)}`;
        }
        throw new ApiError(401, 'Session expired. Please log in again.');
    }

    const data = await res.json().catch(() => null);

    if (!res.ok) {
        throw new ApiError(res.status, data?.error ?? 'Something went wrong. Please try again.');
    }

    return data as T;
}
