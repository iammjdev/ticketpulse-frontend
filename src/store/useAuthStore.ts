import { create } from 'zustand';
import {
    apiFetch,
    updateUserProfile,
    changeUserPassword,
    ApiError,
    clearSession,
    getStoredToken,
    TOKEN_STORAGE_KEY,
    USER_STORAGE_KEY,
    type ApiUserResponse,
} from '@/lib/api';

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
    email: string;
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

function toUserProfile(apiUser: ApiUserResponse): UserProfile {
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
    verifyOtp: (email: string, otp: string) => Promise<AuthResult>;
    resendOtp: (email: string) => Promise<AuthResult>;
    fetchMe: () => Promise<void>;
    updateProfile: (data: Partial<UserProfile>) => Promise<AuthResult>;
    changePassword: (currentPassword: string, newPassword: string) => Promise<AuthResult>;
    logout: () => void;
}

export const useAuthStore = create<AuthState>()((set, get) => ({
    user: loadStoredUser(),
    token: getStoredToken(),
    isAuthenticated: !!getStoredToken(),
    isHydrating: false,

    login: async ({ email, password }) => {
        try {
            const res = await apiFetch<{ token: string; user: ApiUserResponse }>('/api/v1/auth/login', {
                method: 'POST',
                body: JSON.stringify({ email, password }),
                skipAuthRedirect: true,
            });
            const user = toUserProfile(res.user);
            persistSession(res.token, user);
            set({ user, token: res.token, isAuthenticated: true });
            return { ok: true };
        } catch (err) {
            if (err instanceof ApiError && err.message === 'EMAIL_NOT_VERIFIED') {
                return { ok: false, error: 'Your email is not verified yet. Please check your inbox for the verification code.' };
            }
            return { ok: false, error: errorMessage(err, 'Invalid email or password.') };
        }
    },

    /** Step 1 of registration: sends a 6-digit OTP to the email. No session is created yet —
     * that only happens once verifyOtp succeeds. */
    register: async ({ email, password }) => {
        try {
            await apiFetch<{ message: string; email: string }>('/api/v1/auth/register', {
                method: 'POST',
                body: JSON.stringify({ email, password }),
                skipAuthRedirect: true,
            });
            return { ok: true };
        } catch (err) {
            return { ok: false, error: errorMessage(err, 'Unable to create your account.') };
        }
    },

    /** Step 2 of registration: confirms the OTP and hydrates the session on success. */
    verifyOtp: async (email, otp) => {
        try {
            const res = await apiFetch<{ token: string; user: ApiUserResponse }>('/api/v1/auth/verify-otp', {
                method: 'POST',
                body: JSON.stringify({ email, otp }),
                skipAuthRedirect: true,
            });
            const user = toUserProfile(res.user);
            persistSession(res.token, user);
            set({ user, token: res.token, isAuthenticated: true });
            return { ok: true };
        } catch (err) {
            return { ok: false, error: errorMessage(err, 'Invalid verification code.') };
        }
    },

    resendOtp: async (email) => {
        try {
            await apiFetch<{ message: string; email: string }>('/api/v1/auth/resend-otp', {
                method: 'POST',
                body: JSON.stringify({ email }),
                skipAuthRedirect: true,
            });
            return { ok: true };
        } catch (err) {
            return { ok: false, error: errorMessage(err, 'Failed to resend code.') };
        }
    },

    fetchMe: async () => {
        const token = getStoredToken();
        if (!token) return;
        set({ isHydrating: true });
        try {
            const res = await apiFetch<{ user: ApiUserResponse }>('/api/v1/auth/me', { skipAuthRedirect: true });
            const user = toUserProfile(res.user);
            persistSession(token, user);
            set({ user, token, isAuthenticated: true, isHydrating: false });
        } catch {
            clearSession();
            set({ user: null, token: null, isAuthenticated: false, isHydrating: false });
        }
    },

    updateProfile: async (data) => {
        const current = get().user;
        if (!current) return { ok: false, error: 'Not signed in.' };
        const merged = { ...current, ...data };
        try {
            const res = await updateUserProfile({
                full_name: merged.name,
                phone: merged.phone,
                national_id: merged.nationalId,
            });
            const user = toUserProfile(res.user);
            const token = getStoredToken();
            if (token) persistSession(token, user);
            set({ user });
            return { ok: true };
        } catch (err) {
            return { ok: false, error: errorMessage(err, 'Failed to update profile.') };
        }
    },

    changePassword: async (currentPassword, newPassword) => {
        if (!get().user) return { ok: false, error: 'Not signed in.' };
        try {
            await changeUserPassword(currentPassword, newPassword);
            return { ok: true };
        } catch (err) {
            return {
                ok: false,
                error: err instanceof ApiError && err.message === 'INVALID_CURRENT_PASSWORD'
                    ? 'Your current password is incorrect.'
                    : errorMessage(err, 'Failed to update password.'),
            };
        }
    },

    logout: () => {
        clearSession();
        set({ user: null, token: null, isAuthenticated: false });
    },
}));
