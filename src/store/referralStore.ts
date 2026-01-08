import { create } from 'zustand';
import { api } from '../services/api';

interface Filleul {
  filleul: {
    prenom: string;
    nom: string;
    ville: string;
  };
  points_gagnes: number;
  date_inscription: string;
}

interface ReferralState {
  myCode: string;
  shareMessage: string;
  totalFilleuls: number;
  pointsGagnes: number;
  filleulsCeMois: number;
  history: Filleul[];
  parrain: any | null;
  isLoading: boolean;

  fetchMyCode: () => Promise<void>;
  fetchStats: () => Promise<void>;
  fetchHistory: () => Promise<void>;
  fetchMyParrain: () => Promise<void>;
}

export const useReferralStore = create<ReferralState>((set) => ({
  myCode: '',
  shareMessage: '',
  totalFilleuls: 0,
  pointsGagnes: 0,
  filleulsCeMois: 0,
  history: [],
  parrain: null,
  isLoading: false,

  fetchMyCode: async () => {
    try {
      const response = await api.getMyReferralCode();
      const { code, share_message } = response.data.data;
      set({ myCode: code, shareMessage: share_message });
    } catch (error) {
      console.log('Fetch referral code error:', error);
    }
  },

  fetchStats: async () => {
    try {
      set({ isLoading: true });
      const response = await api.getReferralStats();
      const { total_filleuls, points_gagnes, filleuls_ce_mois } = response.data.data;
      set({
        totalFilleuls: total_filleuls,
        pointsGagnes: points_gagnes,
        filleulsCeMois: filleuls_ce_mois,
        isLoading: false,
      });
    } catch (error) {
      set({ isLoading: false });
    }
  },

  fetchHistory: async () => {
    try {
      set({ isLoading: true });
      const response = await api.getReferralHistory();
      set({ history: response.data.data, isLoading: false });
    } catch (error) {
      set({ isLoading: false });
    }
  },

  fetchMyParrain: async () => {
    try {
      const response = await api.getMyParrain();
      set({ parrain: response.data.data });
    } catch (error) {
      console.log('Fetch parrain error:', error);
    }
  },
}));
