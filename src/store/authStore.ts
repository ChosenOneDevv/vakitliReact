import { create } from 'zustand';
import { FirebaseAuthTypes } from '@react-native-firebase/auth';
import { UserProfile } from '@/types/user';

interface AuthState {
  user: FirebaseAuthTypes.User | null;
  profile: UserProfile | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  setUser: (user: FirebaseAuthTypes.User | null) => void;
  setProfile: (profile: UserProfile | null) => void;
  setLoading: (loading: boolean) => void;
}

export const useAuthStore = create<AuthState>(set => ({
  user: null,
  profile: null,
  isLoading: true,
  isAuthenticated: false,
  setUser: user => set({ user, isAuthenticated: !!user }),
  setProfile: profile => set({ profile }),
  setLoading: isLoading => set({ isLoading }),
}));
