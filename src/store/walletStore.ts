import { create } from 'zustand';
import { api } from '../services/api';

export interface Formation {
  pack_id: number;
  pack_nom: string;
  progression: number;
}

export interface Transaction {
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

export interface PlanInstallment {
  id: number;
  libelle: string;
  montant_fcfa: number | string;
  delai_jours: number;
  ordre: number;
}

export interface UserPaymentInstallment {
  id: number;
  user_pack_id: number;
  plan_installment_id: number;
  montant_fcfa: number | string;
  due_at: string;
  paid_at?: string | null;
  statut: 'en_attente' | 'paye' | 'en_retard' | string;
  plan_installment?: PlanInstallment;
}

interface WalletState {
  points: number;
  soldeFcfa: number;
  tauxConversion: number;
  formations: Formation[];
  totalFormations: number;
  accountActivated: boolean;
  balance: number;
  equivalentFcfa: number;
  transactions: Transaction[];
  installments: UserPaymentInstallment[];
  allTransactions: Transaction[];
  isLoading: boolean;
  isPayingInstallmentId: number | null;

  fetchBalance: () => Promise<void>;
  initiateDeposit: (montant: number) => Promise<any>;
  purchasePackWithBalance: (packId: number) => Promise<any>;
  initiatePackPayment: (packId: number) => Promise<any>; // alias rétrocompat
  checkPaymentStatus: (paymentToken: string) => Promise<any>;
  useCashCode: (code: string) => Promise<any>;
  fetchTransactions: (params?: { type?: string; page?: number }) => Promise<void>;
  fetchInstallments: () => Promise<void>;
  payInstallment: (id: number) => Promise<any>;
  findUser: (telephone: string) => Promise<any>;
  transfer: (receiverPhone: string, points: number, motif?: string) => Promise<any>;
  filterTransactions: (type: string) => void;
}

export const useWalletStore = create<WalletState>((set, get) => ({
  points: 0,
  soldeFcfa: 0,
  tauxConversion: 1,
  formations: [],
  totalFormations: 0,
  accountActivated: false,
  balance: 0,
  equivalentFcfa: 0,
  transactions: [],
  allTransactions: [],
  installments: [],
  isLoading: false,
  isPayingInstallmentId: null,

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

      const taux = Number(data.taux_conversion ?? 1);

      set({
        points: Number(data.points ?? 0),
        soldeFcfa: isNaN(soldeFcfa) ? 0 : soldeFcfa,
        tauxConversion: isNaN(taux) || taux <= 0 ? 1 : taux,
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
    if (response.data?.success) {
      await get().fetchBalance();
    }
    return response.data;
  },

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

  fetchInstallments: async () => {
    try {
      const response = await api.getInstallments();
      const list = response.data?.data ?? [];
      set({ installments: Array.isArray(list) ? list : [] });
    } catch (error) {
      console.error('Error fetching installments:', error);
    }
  },

  payInstallment: async (id: number) => {
    set({ isPayingInstallmentId: id });
    try {
      const response = await api.payInstallment(id);
      await Promise.all([get().fetchBalance(), get().fetchInstallments()]);
      set({ isPayingInstallmentId: null });
      return response.data;
    } catch (error) {
      set({ isPayingInstallmentId: null });
      throw error;
    }
  },

  findUser: async (telephone: string) => {
    const response = await api.findUser(telephone);
    return response.data;
  },

  transfer: async (receiverPhone: string, points: number, motif?: string) => {
    const response = await api.transfer(receiverPhone, points, motif);
    await get().fetchBalance();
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
        const tt = (t.type || '').toLowerCase().replace(/_/g, '');
        const ft = (type || '').toLowerCase().replace(/_/g, '');
        return tt.includes(ft) || ft.includes(tt);
      });
      set({ transactions: filtered });
    }
  },
}));