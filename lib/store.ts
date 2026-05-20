import { create } from 'zustand';

export interface UserProfile { uid: string; fullName: string; username: string; profilePicUrl?: string; recoveryPhoneOrQuestion?: string; createdAt: number; }
interface AuthState { user: { uid: string } | null; profile: UserProfile | null; loading: boolean; setUser: (u: { uid: string } | null) => void; setProfile: (p: UserProfile | null) => void; setLoading: (l: boolean) => void; }
export const useAuthStore = create<AuthState>((set) => ({ user: null, profile: null, loading: true, setUser: (u) => set({ user: u }), setProfile: (p) => set({ profile: p }), setLoading: (l) => set({ loading: l }) }));
