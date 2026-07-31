import { create } from 'zustand';
import { apiFetch, ApiError, clearSession, getStoredToken, TOKEN_STORAGE_KEY, USER_STORAGE_KEY } from '@/lib/api';

export interface UserProfile {
    id: string;
    name: string;
    email: string;
    phone: string;
    nationalId: string;
    avatar: string;
    memberTier: 'REGULAR' | 'VIP' | 'VVIP';
    role: 'USER' | 'ADMIN' | 'GATE_STAFF';
}

export interface RegisterPayload {
    name: string;
    email: string;
    phone: string;
    nationalId: string;
    password: string;
}

interface LoginCredentials {
    email: string;
    password: string;
}

interface AuthResult {
    ok: boolean;
    error?: string;
}

/** Shape returned by the Go backend's /api/v1/auth/* endpoints. */
interface ApiUser {
    id: string;
    email: string;
    full_name: string;
    phone: string | null;
    national_id: string | null;
    role: UserProfile['role'];
    member_tier: UserProfile['memberTier'];
}

function toUserProfile(apiUser: ApiUser): UserProfile {
    return {
        id: apiUser.id,
        name: apiUser.full_name,
        email: apiUser.email,
        phone: apiUser.phone ?? '',
        nationalId: apiUser.national_id ?? '',
        avatar: `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(apiUser.full_name)}`,
        memberTier: apiUser.member_tier,
        role: apiUser.role,
    };
}

function persistSession(token: string, user: UserProfile) {
    if (typeof window === 'undefined') return;
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
}

function loadStoredUser(): UserProfile | null {
    if (typeof window === 'undefined') return null;
    try {
        const raw = localStorage.getItem(USER_STORAGE_KEY);
        return raw ? (JSON.parse(raw) as UserProfile) : null;
    } catch {
        return null;
    }
}

function errorMessage(err: unknown, fallback: string) {
    return err instanceof ApiError ? err.message : fallback;
}

interface AuthState {
    user: UserProfile | null;
    token: string | null;
    isAuthenticated: boolean;
    isHydrating: boolean;
    login: (credentials: LoginCredentials) => Promise<AuthResult>;
    register: (payload: RegisterPayload) => Promise<AuthResult>;
    fetchMe: () => Promise<void>;
    updateProfile: (data: Partial<UserProfile>) => void;
    changePassword: (newPassword: string) => AuthResult;
    logout: () => void;
}

export const useAuthStore = create<AuthState>()((set, get) => ({
    user: loadStoredUser(),
    token: getStoredToken(),
    isAuthenticated: !!getStoredToken(),
    isHydrating: false,

    login: async ({ email, password }) => {
        try {
            const res = await apiFetch<{ token: string; user: ApiUser }>('/api/v1/auth/login', {
                method: 'POST',
                body: JSON.stringify({ email, password }),
                skipAuthRedirect: true,
            });
            const user = toUserProfile(res.user);
            persistSession(res.token, user);
            set({ user, token: res.token, isAuthenticated: true });
            return { ok: true };
        } catch (err) {
            return { ok: false, error: errorMessage(err, 'Invalid email or password.') };
        }
    },

    register: async (payload) => {
        try {
            const res = await apiFetch<{ token: string; user: ApiUser }>('/api/v1/auth/register', {
                method: 'POST',
                body: JSON.stringify({
                    email: payload.email,
                    password: payload.password,
                    full_name: payload.name,
                    phone: payload.phone,
                    national_id: payload.nationalId,
                }),
                skipAuthRedirect: true,
            });
            const user = toUserProfile(res.user);
            persistSession(res.token, user);
            set({ user, token: res.token, isAuthenticated: true });
            return { ok: true };
        } catch (err) {
            return { ok: false, error: errorMessage(err, 'Unable to create your account.') };
        }
    },

    fetchMe: async () => {
        const token = getStoredToken();
        if (!token) return;
        set({ isHydrating: true });
        try {
            const res = await apiFetch<{ user: ApiUser }>('/api/v1/auth/me', { skipAuthRedirect: true });
            const user = toUserProfile(res.user);
            persistSession(token, user);
            set({ user, token, isAuthenticated: true, isHydrating: false });
        } catch {
            clearSession();
            set({ user: null, token: null, isAuthenticated: false, isHydrating: false });
        }
    },

    updateProfile: (data) => {
        const current = get().user;
        if (!current) return;
        const user = { ...current, ...data };
        const token = getStoredToken();
        if (token) persistSession(token, user);
        set({ user });
    },

    changePassword: () => {
        // No password-change endpoint on the backend yet; local-only acknowledgement.
        if (!get().user) return { ok: false, error: 'Not signed in.' };
        return { ok: true };
    },

    logout: () => {
        clearSession();
        set({ user: null, token: null, isAuthenticated: false });
    },
}));
