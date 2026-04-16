import { create } from 'zustand';
import { api } from '../services/api';

export interface ReferralTreeNode {
  id: number;
  prenom: string;
  nom: string;
  has_purchased_pack: boolean;
  depth: number;
  children: ReferralTreeNode[];
}

export interface PalierInfo {
  palier: number;
  description: string;
  gain_fcfa: number;
  unlocks_all: boolean;
}

export interface ActiveGoal {
  id: number;
  palier_cible: number;
  gain_fcfa: number;
  project: { nom: string; pack_id: number };
  statut: string;
}

export interface ReferralFilleul {
  filleul: { prenom: string; nom: string; ville: string };
  has_purchased_pack: boolean;
  date_inscription: string;
}

interface ReferralState {
  myCode: string;
  referralLink: string;
  shareMessage: string;
  directFilleuls: number;
  directFilleulsWithPack: number;
  treeDepth: number;
  tree: ReferralTreeNode[];
  palierAtteint: boolean;
  activeGoal: ActiveGoal | null;
  paliersInfo: PalierInfo[];
  canRequestWithdrawal: boolean;
  history: ReferralFilleul[];
  parrain: any | null;
  isLoading: boolean;
  requiresPack: boolean;

  fetchMyCode: () => Promise<void>;
  fetchStats: () => Promise<void>;
  fetchHistory: () => Promise<void>;
  fetchMyParrain: () => Promise<void>;
  createProject: (nom: string, packId: number, palierCible: number) => Promise<any>;
  requestWithdrawal: () => Promise<any>;
  confirmWithdrawal: (goalId: number) => Promise<any>;
}

export const useReferralStore = create<ReferralState>((set, get) => ({
  myCode: '',
  referralLink: '',
  shareMessage: '',
  directFilleuls: 0,
  directFilleulsWithPack: 0,
  treeDepth: 0,
  tree: [],
  palierAtteint: false,
  activeGoal: null,
  paliersInfo: [],
  canRequestWithdrawal: false,
  history: [],
  parrain: null,
  isLoading: false,
  requiresPack: false,

  fetchMyCode: async () => {
    try {
      const response = await api.getMyReferralCode();
      const d = response.data?.data;
      if (d) {
        set({
          myCode: d.code ?? '',
          referralLink: d.referral_link ?? '',
          shareMessage: d.share_message ?? '',
          requiresPack: false,
        });
      }
    } catch (error: any) {
      if (error.response?.status === 403) {
        // Pas de pack — on génère quand même le code depuis le profil si dispo
        set({ requiresPack: true });
      }
      console.log('Fetch referral code error:', error?.response?.status, error?.message);
    }
  },

  fetchStats: async () => {
    try {
      set({ isLoading: true });
      const response = await api.getReferralStats();
      const d = response.data?.data;
      if (d) {
        set({
          directFilleuls: d.direct_filleuls ?? 0,
          directFilleulsWithPack: d.direct_filleuls_with_pack ?? 0,
          treeDepth: d.tree_depth ?? 0,
          tree: d.tree ?? [],
          palierAtteint: d.palier_atteint ?? false,
          activeGoal: d.active_goal ?? null,
          paliersInfo: d.paliers_info ?? [],
          canRequestWithdrawal: d.can_request_withdrawal ?? false,
        });
      }
      set({ isLoading: false });
    } catch (error) {
      set({ isLoading: false });
    }
  },

  fetchHistory: async () => {
    try {
      set({ isLoading: true });
      const response = await api.getReferralHistory();
      set({ history: response.data?.data ?? [], isLoading: false });
    } catch (error) {
      set({ isLoading: false });
    }
  },

  fetchMyParrain: async () => {
    try {
      const response = await api.getMyParrain();
      set({ parrain: response.data?.data ?? null });
    } catch (error) {
      console.log('Fetch parrain error:', error);
    }
  },

  createProject: async (nom: string, packId: number, palierCible: number) => {
    const response = await api.createReferralProject(nom, packId, palierCible);
    await get().fetchStats();
    return response.data;
  },

  requestWithdrawal: async () => {
    const response = await api.requestWithdrawal();
    return response.data;
  },

  confirmWithdrawal: async (goalId: number) => {
    const response = await api.confirmWithdrawal(goalId);
    await get().fetchStats();
    return response.data;
  },
}));