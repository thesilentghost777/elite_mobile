import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { api } from '../services/api';

interface TrialState {
  accountActivated: boolean;
  trialStarted: boolean;
  trialExpired: boolean;
  trialRemainingSeconds: number;
  trialExpiresAt: string | null;
  isLoading: boolean;
  isInitialized: boolean;

  initTrial: () => Promise<void>;
  syncWithServer: () => Promise<void>;
  activateAccount: () => Promise<{ success: boolean; message: string; errorCode?: string }>;
  decrementTimer: () => void;
  reset: () => Promise<void>;
}

export const useTrialStore = create<TrialState>()(
  persist(
    (set, get) => ({
      accountActivated: false,
      trialStarted: false,
      trialExpired: false,
      trialRemainingSeconds: 600,
      trialExpiresAt: null,
      isLoading: false,
      isInitialized: false,

      initTrial: async () => {
        const state = get();

        // ✅ Compte activé → rien à faire
        if (state.accountActivated) {
          set({ isInitialized: true });
          return;
        }

        // ✅ Pas encore initialisé → fetch serveur obligatoire
        if (!state.isInitialized) {
          await get().syncWithServer();
          return;
        }

        // ✅ Initialisé MAIS pas de date d'expiration
        // → incohérence (ex: trial jamais démarré côté serveur)
        // → fetch serveur pour corriger
        if (!state.trialExpiresAt) {
          await get().syncWithServer();
          return;
        }

        // ✅ Initialisé + date connue → recalcul local uniquement
        const now = Date.now();
        const expiresAt = new Date(state.trialExpiresAt).getTime();
        const remaining = Math.max(0, Math.floor((expiresAt - now) / 1000));
        set({
          trialRemainingSeconds: remaining,
          trialExpired: remaining <= 0,
        });
      },

      syncWithServer: async () => {
        try {
          const statusRes = await api.getTrialStatus();
          const data = statusRes.data;

          if (data.account_activated) {
            set({
              accountActivated: true,
              trialStarted: true,
              trialExpired: false,
              trialRemainingSeconds: 0,
              trialExpiresAt: null,
              isInitialized: true,
            });
            return;
          }

          // Trial jamais démarré → le démarrer maintenant
          if (!data.trial_started) {
            const startRes = await api.startTrial();
            const startData = startRes.data;
            set({
              accountActivated: false,
              trialStarted: true,
              trialExpired: false,
              trialRemainingSeconds: startData.trial_remaining_seconds ?? 600,
              trialExpiresAt: startData.trial_expires_at ?? null,
              isInitialized: true,
            });
            return;
          }

          // Trial en cours ou expiré
          const remaining = data.trial_remaining_seconds ?? 0;
          set({
            accountActivated: false,
            trialStarted: true,
            trialExpired: data.trial_expired || remaining <= 0,
            trialRemainingSeconds: Math.max(0, remaining),
            trialExpiresAt: data.trial_expires_at ?? null,
            isInitialized: true,
          });

        } catch (error) {
          console.error('[TrialStore] syncWithServer error:', error);
          set({ isInitialized: true });
        }
      },

      activateAccount: async () => {
        set({ isLoading: true });
        try {
          const res = await api.activateAccount();
          set({
            accountActivated: true,
            trialExpired: false,
            trialRemainingSeconds: 0,
            trialExpiresAt: null,
            isLoading: false,
          });
          return { success: true, message: res.data.message ?? 'Compte activé avec succès !' };
        } catch (error: any) {
          set({ isLoading: false });
          const errorCode = error.response?.data?.error_code;
          const message = error.response?.data?.message ?? "Erreur lors de l'activation";
          return { success: false, message, errorCode };
        }
      },

      decrementTimer: () => {
        const { accountActivated, trialExpiresAt } = get();
        if (accountActivated) return;

        if (trialExpiresAt) {
          const now = Date.now();
          const expiresAt = new Date(trialExpiresAt).getTime();
          const remaining = Math.max(0, Math.floor((expiresAt - now) / 1000));
          set({ trialRemainingSeconds: remaining, trialExpired: remaining <= 0 });
          return;
        }

        // Fallback sans date
        const { trialRemainingSeconds } = get();
        if (trialRemainingSeconds > 1) {
          set({ trialRemainingSeconds: trialRemainingSeconds - 1 });
        } else {
          set({ trialRemainingSeconds: 0, trialExpired: true });
        }
      },

      reset: async () => {
        try {
          await AsyncStorage.removeItem('trial-storage');
        } catch (e) {
          console.warn('[TrialStore] reset: impossible de vider AsyncStorage', e);
        }
        set({
          accountActivated: false,
          trialStarted: false,
          trialExpired: false,
          trialRemainingSeconds: 600,
          trialExpiresAt: null,
          isLoading: false,
          isInitialized: false,
        });
      },
    }),
    {
      name: 'trial-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        accountActivated: state.accountActivated,
        trialStarted: state.trialStarted,
        trialExpired: state.trialExpired,
        trialRemainingSeconds: state.trialRemainingSeconds,
        trialExpiresAt: state.trialExpiresAt,
        isInitialized: state.isInitialized,
      }),
    }
  )
);