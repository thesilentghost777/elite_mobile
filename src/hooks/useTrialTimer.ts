import { useEffect, useRef } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { useTrialStore } from '../store/trialStore';

export const useTrialTimer = () => {
  const {
    accountActivated,
    trialExpired,
    isInitialized,
    decrementTimer,
    initTrial,
  } = useTrialStore();

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const appStateRef = useRef<AppStateStatus>(AppState.currentState);
  const initCalledRef = useRef(false); // ✅ garde-fou anti double-init

  // ── Init au montage — une seule fois même en StrictMode
  useEffect(() => {
    if (initCalledRef.current) return;
    initCalledRef.current = true;
    initTrial();
  }, []);

  // ── Tick toutes les secondes
  useEffect(() => {
    // Pas encore initialisé → attendre
    if (!isInitialized) return;

    // Plus besoin de timer
    if (accountActivated || trialExpired) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    // Lancer le timer
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    intervalRef.current = setInterval(() => {
      decrementTimer();
    }, 1000);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [isInitialized, accountActivated, trialExpired]);

  // ── Resync quand l'app revient au premier plan
  useEffect(() => {
    const handleAppStateChange = (nextState: AppStateStatus) => {
      const prev = appStateRef.current;
      appStateRef.current = nextState;

      if (
        (prev === 'background' || prev === 'inactive') &&
        nextState === 'active' &&
        !accountActivated
      ) {
        decrementTimer(); // recalcul depuis trialExpiresAt, pas de réseau
      }
    };

    const sub = AppState.addEventListener('change', handleAppStateChange);
    return () => sub.remove();
  }, [accountActivated]);
};