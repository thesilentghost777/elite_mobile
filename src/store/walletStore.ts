import { create } from 'zustand';
import { api } from '../services/api';

interface Formation {
  pack_id: number;
  pack_nom: string;
  progression: number;
}

interface Transaction {
  id: number;
  type: string;
  type_label: string;
  montant_fcfa?: string | number;
  points: string | number;
  reference: string;
  description: string;
  statut: string;
  date: string;
  created_at?: string;
}

interface WalletState {
  soldeFcfa: number;
  formations: Formation[];
  totalFormations: number;
  accountActivated: boolean;
  balance: number;
  equivalentFcfa: number;
  transactions: Transaction[];
  allTransactions: Transaction[];
  isLoading: boolean;

  fetchBalance: () => Promise<void>;
  initiateDeposit: (montant: number) => Promise<any>;
  purchasePackWithBalance: (packId: number) => Promise<any>;
  initiatePackPayment: (packId: number) => Promise<any>; // alias rétrocompat
  checkPaymentStatus: (paymentToken: string) => Promise<any>;
  useCashCode: (code: string) => Promise<any>;
  fetchTransactions: (params?: { type?: string; page?: number }) => Promise<void>;
  filterTransactions: (type: string) => void;
}

export const useWalletStore = create<WalletState>((set, get) => ({
  soldeFcfa: 0,
  formations: [],
  totalFormations: 0,
  accountActivated: false,
  balance: 0,
  equivalentFcfa: 0,
  transactions: [],
  allTransactions: [],
  isLoading: false,

  fetchBalance: async () => {
    try {
      set({ isLoading: true });
      const response = await api.getBalance();
      const data = response.data?.data;

      if (!data) {
        set({ isLoading: false });
        return;
      }

      const soldeFcfa =
        typeof data.solde_fcfa === 'string'
          ? parseFloat(data.solde_fcfa)
          : (data.solde_fcfa ?? 0);

      set({
        soldeFcfa: isNaN(soldeFcfa) ? 0 : soldeFcfa,
        formations: data.formations ?? [],
        totalFormations: data.total_formations ?? 0,
        accountActivated: data.account_activated ?? false,
        balance: isNaN(soldeFcfa) ? 0 : soldeFcfa,
        equivalentFcfa: isNaN(soldeFcfa) ? 0 : soldeFcfa,
        isLoading: false,
      });
    } catch (error) {
      console.error('Error fetching balance:', error);
      set({ isLoading: false });
    }
  },

  initiateDeposit: async (montant: number) => {
    const response = await api.initiateDeposit(montant);
    return response.data;
  },

  /**
   * Acheter un pack en débitant directement le solde wallet
   * Réponse : { success, message, data: { reference, montant, nouveau_solde } }
   */
  purchasePackWithBalance: async (packId: number) => {
    const response = await api.initiatePackPayment(packId);
    // Rafraîchir le solde après achat
    if (response.data?.success) {
      await get().fetchBalance();
    }
    return response.data;
  },

  // Alias pour compatibilité avec les anciens appels
  initiatePackPayment: async (packId: number) => {
    return get().purchasePackWithBalance(packId);
  },

  checkPaymentStatus: async (paymentToken: string) => {
    const response = await api.checkPaymentStatus(paymentToken);
    return response.data;
  },

  useCashCode: async (code: string) => {
    const response = await api.useCashCode(code);
    return response.data;
  },

  fetchTransactions: async (params) => {
    try {
      set({ isLoading: true });
      const response = await api.getTransactions(params);

      let transactionsData: Transaction[] = [];
      if (response.data?.data?.transactions) {
        transactionsData = response.data.data.transactions;
      } else if (Array.isArray(response.data?.data)) {
        transactionsData = response.data.data;
      } else if (Array.isArray(response.data)) {
        transactionsData = response.data;
      }

      const allTrans = Array.isArray(transactionsData) ? transactionsData : [];
      set({ allTransactions: allTrans, transactions: allTrans, isLoading: false });
      if (params?.type) get().filterTransactions(params.type);
    } catch (error) {
      set({ transactions: [], allTransactions: [], isLoading: false });
    }
  },

  filterTransactions: (type: string) => {
    const { allTransactions } = get();
    if (!type) {
      set({ transactions: allTransactions });
    } else {
      const filtered = allTransactions.filter((t) => {
        const tt = t.type.toLowerCase().replace(/_/g, '');
        const ft = type.toLowerCase().replace(/_/g, '');
        return tt.includes(ft) || ft.includes(tt);
      });
      set({ transactions: filtered });
    }
  },
}));