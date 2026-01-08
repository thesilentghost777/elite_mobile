import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';
import { api } from '../services/api';

interface User {
  id: number;
  nom: string;
  prenom: string;
  telephone: string;
  email?: string;
  dernier_diplome: 'BEPC' | 'Probatoire' | 'BAC' | 'Licence' | 'Master';
  ville: string;
  solde_points: number;
  referral_code: string;
  referred_by?: string;
  correspondence_completed: boolean;
  profile_chosen: boolean;
  parcours_mode?: 'en_ligne' | 'presentiel' | 'externe';
  photo_url?: string;
  created_at?: string;
  updated_at?: string;
}

interface CareerProfile {
  id: number;
  nom: string;
  slug: string;
  description: string;
  image_url?: string;
  secteur: string;
  debouches?: string[];
  niveau_minimum: string;
  is_cfpam: boolean;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  careerProfile: CareerProfile | null;

  login: (telephone: string, password: string) => Promise<void>;
  register: (data: any) => Promise<void>;
  logout: () => Promise<void>;
  loadUser: () => Promise<void>;
  updateUser: (data: Partial<User>) => void;
  checkAuth: () => Promise<boolean>;
  refreshProfile: () => Promise<void>;
  setCareerProfile: (profile: CareerProfile | null) => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  token: null,
  isLoading: true,
  isAuthenticated: false,
  careerProfile: null,

  login: async (telephone: string, password: string) => {
    try {
      const response = await api.login(telephone, password);
      const { token, user } = response.data.data;

      await SecureStore.setItemAsync('auth_token', token);

      set({
        user,
        token,
        isAuthenticated: true,
        isLoading: false,
      });

      // Charger le profil de carrière si l'utilisateur en a un
      if (user.profile_chosen) {
        await get().refreshProfile();
      }
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Erreur de connexion');
    }
  },

  register: async (data: any) => {
    try {
      const response = await api.register(data);
      const { token, user } = response.data.data;

      await SecureStore.setItemAsync('auth_token', token);

      set({
        user,
        token,
        isAuthenticated: true,
        isLoading: false,
      });
    } catch (error: any) {
      throw new Error(error.response?.data?.message || "Erreur d'inscription");
    }
  },

  logout: async () => {
    try {
      await api.logout();
    } catch (error) {
      console.log('Logout error:', error);
    } finally {
      await SecureStore.deleteItemAsync('auth_token');
      set({
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
        careerProfile: null,
      });
    }
  },

  loadUser: async () => {
    try {
      const response = await api.getProfile();
      const responseData = response.data.data;
      
      // Extraire l'utilisateur et le profil de carrière
      const userData = responseData.user || responseData;
      const careerProfile = responseData.career_profile || null;
      
      console.log('User loaded:', userData);
      console.log('Career profile:', careerProfile);
      
      set({ 
        user: userData, 
        careerProfile: careerProfile,
        isLoading: false 
      });
    } catch (error) {
      console.log('Load user error:', error);
      set({ isLoading: false });
    }
  },

  updateUser: (data: Partial<User>) => {
    const currentUser = get().user;
    if (currentUser) {
      set({ user: { ...currentUser, ...data } });
    }
  },

  refreshProfile: async () => {
    try {
      const response = await api.getProfile();
      const responseData = response.data.data;
      
      const userData = responseData.user || responseData;
      const careerProfile = responseData.career_profile || null;
      
      set({ 
        user: userData,
        careerProfile: careerProfile
      });
    } catch (error) {
      console.log('Refresh profile error:', error);
    }
  },

  setCareerProfile: (profile: CareerProfile | null) => {
    set({ careerProfile: profile });
  },

  checkAuth: async () => {
    try {
      const token = await SecureStore.getItemAsync('auth_token');
      if (!token) {
        set({ isLoading: false, isAuthenticated: false });
        return false;
      }

      set({ token, isAuthenticated: true });
      await get().loadUser();
      return true;
    } catch (error) {
      set({ isLoading: false, isAuthenticated: false });
      return false;
    }
  },
}));