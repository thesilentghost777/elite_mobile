// store/authStore.ts
import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';
import { api } from '../services/api';
import {
  signInWithGoogle,
  signInWithApple,
  signOutFirebase,
} from '../services/firebase';
import {
  authenticateBiometric,
  getBiometricCredentials,
  isBiometricAvailable,
  isBiometricEnabled,
  saveBiometricCredentials,
  clearBiometricCredentials,
} from '../services/biometric';

export interface User {
  id: number;
  nom: string;
  prenom: string;
  telephone?: string;
  email?: string;
  dernier_diplome: string;
  ville: string;
  solde_points: number;
  referral_code: string;
  referred_by?: string;
  partner_id?: number;
  partner?: {
    id: number;
    nom: string;
    code_partenaire?: string;
    telephone?: string;
    email?: string;
  };
  ecole_partenaire?: string;
  formation_status?: string;
  formation_deadline?: string;
  correspondence_completed: boolean;
  profile_chosen: boolean;
  parcours_mode?: 'en_ligne' | 'presentiel' | 'externe';
  photo_url?: string;
  provider?: string;
  email_verified?: boolean;
  account_activated?: boolean;
}

interface CareerProfile {
  id: number;
  nom: string;
  slug: string;
  description: string;
  image_url?: string;
  secteur: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  careerProfile: CareerProfile | null;
  biometricAvailable: boolean;
  biometricEnabled: boolean;
  needsCompletion: boolean;

  login: (identifier: string, password: string) => Promise<{ needsOtp?: boolean; email?: string }>;
  loginWithGoogle: () => Promise<{ needsCompletion?: boolean }>;
  loginWithApple: () => Promise<{ needsCompletion?: boolean }>;
  loginWithBiometric: () => Promise<boolean>;
  register: (data: any) => Promise<{ needsOtp?: boolean; email?: string }>;
  logout: () => Promise<void>;
  loadUser: () => Promise<void>;
  checkAuth: () => Promise<boolean>;
  refreshProfile: () => Promise<void>;
  updateUser: (data: Partial<User>) => void;
  setCareerProfile: (profile: CareerProfile | null) => void;
  initBiometric: () => Promise<void>;
  setNeedsCompletion: (v: boolean) => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  token: null,
  isLoading: true,
  isAuthenticated: false,
  careerProfile: null,
  biometricAvailable: false,
  biometricEnabled: false,
  needsCompletion: false,

  // ── setNeedsCompletion ─────────────────────────────────────
  setNeedsCompletion: (v: boolean) => set({ needsCompletion: v }),

  // ── Initialisation biométrie ───────────────────────────────
  // FIX: cette fonction est maintenant appelée AUSSI au montage de LoginScreen,
  // pas seulement lors du checkAuth(). Ainsi, après un logout (qui remet
  // biometricEnabled à false dans le store), on relit SecureStore et on
  // restaure le vrai état.
  initBiometric: async () => {
    console.log('[AUTH] initBiometric → start');
    const available   = await isBiometricAvailable();
    const enabledFlag = await isBiometricEnabled();
    const credentials = await getBiometricCredentials();
    const enabled     = available && enabledFlag && credentials !== null;
    console.log(
      '[AUTH] initBiometric → available:', available,
      '| enabledFlag:', enabledFlag,
      '| hasCredentials:', credentials !== null,
      '| final enabled:', enabled
    );
    set({ biometricAvailable: available, biometricEnabled: enabled });
  },

  // ── Connexion classique ────────────────────────────────────
  login: async (identifier: string, password: string) => {
    console.log('[AUTH] login → identifier:', identifier);
    const isEmail = identifier.includes('@');
    const params  = isEmail
      ? { email: identifier, password }
      : { telephone: identifier, password };

    const response = await api.login(params);
    const data     = response.data.data;

    if (data.needs_otp) {
      console.log('[AUTH] login → needs OTP, returning early');
      return { needsOtp: true, email: data.email };
    }

    await SecureStore.setItemAsync('auth_token', data.token);
    set({
      user: data.user,
      token: data.token,
      isAuthenticated: true,
      isLoading: false,
      needsCompletion: false,
    });
    console.log('[AUTH] login → user set in store ✓');

    // Sauvegarde des credentials biométriques si hardware disponible
    console.log('[AUTH] login → checking biometric availability...');
    const available = await isBiometricAvailable();
    console.log('[AUTH] login → biometricAvailable:', available);
    if (available) {
      console.log('[AUTH] login → saving biometric credentials for identifier:', identifier);
      await saveBiometricCredentials(identifier, password);
      set({ biometricAvailable: true, biometricEnabled: true });
      console.log('[AUTH] login → biometricEnabled = true ✓');
    } else {
      console.log('[AUTH] login → biometric not available on this device, skipping');
    }

    if (data.user.profile_chosen) await get().refreshProfile();
    return {};
  },

  // ── Google ─────────────────────────────────────────────────
  loginWithGoogle: async () => {
    console.log('[AUTH] loginWithGoogle → start');
    const firebaseToken = await signInWithGoogle();
    const response      = await api.socialLogin(firebaseToken, 'google');
    const data          = response.data.data;

    await SecureStore.setItemAsync('auth_token', data.token);
    set({
      user: data.user,
      token: data.token,
      isAuthenticated: true,
      isLoading: false,
      needsCompletion: data.needs_completion ?? false,
    });

    if (data.user.profile_chosen) await get().refreshProfile();
    return { needsCompletion: data.needs_completion ?? false };
  },

  // ── Apple ──────────────────────────────────────────────────
  loginWithApple: async () => {
    console.log('[AUTH] loginWithApple → start');
    const firebaseToken = await signInWithApple();
    const response      = await api.socialLogin(firebaseToken, 'apple');
    const data          = response.data.data;

    await SecureStore.setItemAsync('auth_token', data.token);
    set({
      user: data.user,
      token: data.token,
      isAuthenticated: true,
      isLoading: false,
      needsCompletion: data.needs_completion ?? false,
    });

    if (data.user.profile_chosen) await get().refreshProfile();
    return { needsCompletion: data.needs_completion ?? false };
  },

  // ── Biométrie ─────────────────────────────────────────────
  loginWithBiometric: async () => {
    console.log('[AUTH] loginWithBiometric → start');

    // Étape 1 : vérifier que des credentials existent
    const credentials = await getBiometricCredentials();
    if (!credentials) {
      console.warn('[AUTH] loginWithBiometric → no credentials in SecureStore, returning false');
      // On nettoie le flag au cas où il serait désynchronisé
      set({ biometricEnabled: false });
      return false;
    }
    console.log('[AUTH] loginWithBiometric → credentials found ✓');

    // Étape 2 : challenge biométrique (empreinte / Face ID)
    console.log('[AUTH] loginWithBiometric → prompting biometric challenge...');
    const authOk = await authenticateBiometric();
    if (!authOk) {
      console.log('[AUTH] loginWithBiometric → challenge failed or cancelled by user');
      return false;
    }
    console.log('[AUTH] loginWithBiometric → challenge passed ✓');

    // Étape 3 : connexion API avec les credentials sauvegardés
    try {
      console.log('[AUTH] loginWithBiometric → calling login() with saved credentials...');
      await get().login(credentials.identifier, credentials.password);
      console.log('[AUTH] loginWithBiometric → login() success ✓');
      return true;
    } catch (e: any) {
      console.error('[AUTH] loginWithBiometric → login() failed:', e?.response?.data?.message || e?.message || e);
      // Les credentials sont peut-être obsolètes (mot de passe changé côté serveur)
      // On les efface pour éviter des boucles d'échec
      console.warn('[AUTH] loginWithBiometric → clearing stale biometric credentials');
      await clearBiometricCredentials();
      set({ biometricEnabled: false });
      return false;
    }
  },

  // ── Inscription ────────────────────────────────────────────
  register: async (data: any) => {
    console.log('[AUTH] register → start');
    const response = await api.register(data);
    const result   = response.data.data;

    if (result.needs_otp) {
      console.log('[AUTH] register → needs OTP');
      return { needsOtp: true, email: result.email };
    }

    await SecureStore.setItemAsync('auth_token', result.token);
    set({
      user: result.user,
      token: result.token,
      isAuthenticated: true,
      isLoading: false,
      needsCompletion: false,
    });

    const available = await isBiometricAvailable();
    console.log('[AUTH] register → biometricAvailable:', available);
    if (available && data.telephone && data.password) {
      await saveBiometricCredentials(data.telephone, data.password);
      set({ biometricAvailable: true, biometricEnabled: true });
      console.log('[AUTH] register → biometricEnabled = true ✓');
    }

    return {};
  },

  // ── Déconnexion ────────────────────────────────────────────
  // FIX: on NE REMET PAS biometricEnabled à false ici.
  // Les credentials biométriques restent dans SecureStore.
  // LoginScreen appellera initBiometric() au montage et restaurera le bon état.
  logout: async () => {
    console.log('[AUTH] logout → start (keeping biometric credentials in SecureStore)');
    try { await api.logout(); } catch (e) {
      console.warn('[AUTH] logout → api.logout() failed (ignored):', e);
    }
    await signOutFirebase();
    await SecureStore.deleteItemAsync('auth_token');
    set({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      careerProfile: null,
      needsCompletion: false,
      // FIX: on remet biometricEnabled à false dans le store UNIQUEMENT pour
      // que l'écran de login puisse détecter le changement via initBiometric().
      // Les clés SecureStore (credentials + flag BIO_ENABLED_KEY) sont conservées.
      biometricEnabled: false,
    });
    console.log('[AUTH] logout → done (biometric keys preserved in SecureStore)');
  },

  // ── Chargement profil ──────────────────────────────────────
  loadUser: async () => {
    console.log('[AUTH] loadUser → start');
    try {
      const response = await api.getProfile();
      const d        = response.data.data;
      set({
        user: d.user || d,
        careerProfile: d.career_profile || null,
        isLoading: false,
      });
      console.log('[AUTH] loadUser → done ✓');
    } catch (e) {
      console.warn('[AUTH] loadUser → failed:', e);
      set({ isLoading: false });
    }
  },

  refreshProfile: async () => {
    console.log('[AUTH] refreshProfile → start');
    try {
      const response = await api.getProfile();
      const d        = response.data.data;
      set({ user: d.user || d, careerProfile: d.career_profile || null });
      console.log('[AUTH] refreshProfile → done ✓');
    } catch (e) {
      console.warn('[AUTH] refreshProfile → failed:', e);
    }
  },

  updateUser: (data) => {
    const u = get().user;
    if (u) set({ user: { ...u, ...data } });
  },

  setCareerProfile: (profile) => set({ careerProfile: profile }),

  checkAuth: async () => {
    console.log('[AUTH] checkAuth → start');
    try {
      const token = await SecureStore.getItemAsync('auth_token');
      if (!token) {
        console.log('[AUTH] checkAuth → no token found');
        set({ isLoading: false, isAuthenticated: false });
        return false;
      }
      console.log('[AUTH] checkAuth → token found, loading user...');
      set({ token, isAuthenticated: true });
      await get().loadUser();
      await get().initBiometric();
      console.log('[AUTH] checkAuth → done ✓');
      return true;
    } catch (e) {
      console.error('[AUTH] checkAuth → error:', e);
      set({ isLoading: false, isAuthenticated: false });
      return false;
    }
  },
}));