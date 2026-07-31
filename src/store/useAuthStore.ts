import { create } from 'zustand';

export interface UserProfile {
    id: string; // User UUID
    name: string;
    email: string;
    avatar: string;
    nationalId: string;
    memberTier: 'REGULAR' | 'VIP' | 'VVIP';
}

const MOCK_USERS: UserProfile[] = [
    {
        id: '33333333-3333-3333-3333-333333333333',
        name: 'Somchai Jaidee (Fan #1)',
        email: 'somchai.fan@gmail.com',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
        nationalId: '1-1002-34567-89-0',
        memberTier: 'VIP',
    },
    {
        id: '44444444-4444-4444-4444-444444444444',
        name: 'Manee Meejai (Fan #2)',
        email: 'manee.m@gmail.com',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
        nationalId: '1-9901-23456-78-9',
        memberTier: 'VVIP',
    },
];

interface AuthState {
    currentUser: UserProfile;
    availableUsers: UserProfile[];
    switchUser: (userId: string) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
    currentUser: MOCK_USERS[0],
    availableUsers: MOCK_USERS,
    switchUser: (userId) =>
        set((state) => {
            const found = state.availableUsers.find((u) => u.id === userId);
            return found ? { currentUser: found } : state;
        }),
}));