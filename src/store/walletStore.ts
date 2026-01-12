import { create } from 'zustand';
import { api } from '../services/api';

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
  balance: number;
  equivalentFcfa: number;
  transactions: Transaction[];
  allTransactions: Transaction[];
  isLoading: boolean;

  fetchBalance: () => Promise<void>;
  initiateDeposit: (montant: number) => Promise<any>;
  checkPaymentStatus: (paymentToken: string) => Promise<any>;
  useCashCode: (code: string) => Promise<any>;
  findUser: (telephone: string) => Promise<any>;
  transfer: (telephone: string, points: number, motif?: string) => Promise<any>;
  fetchTransactions: (params?: { type?: string; page?: number }) => Promise<void>;
  filterTransactions: (type: string) => void;
}

export const useWalletStore = create<WalletState>((set, get) => ({
  balance: 0,
  equivalentFcfa: 0,
  transactions: [],
  allTransactions: [],
  isLoading: false,

  fetchBalance: async () => {
    try {
      set({ isLoading: true });
      const response = await api.getBalance();
      
      const { points, equivalent_fcfa } = response.data.data;
      
      const balanceNumber = typeof points === 'string' 
        ? parseFloat(points) 
        : points;
        
      const fcfaNumber = typeof equivalent_fcfa === 'string' 
        ? parseFloat(equivalent_fcfa) 
        : equivalent_fcfa;
      
      const finalBalance = isNaN(balanceNumber) ? 0 : balanceNumber;
      const finalFcfa = isNaN(fcfaNumber) ? 0 : fcfaNumber;
      
      set({
        balance: finalBalance,
        equivalentFcfa: finalFcfa,
        isLoading: false,
      });
    } catch (error) {
      console.error('Error fetching balance:', error);
      set({ 
        balance: 0, 
        equivalentFcfa: 0, 
        isLoading: false 
      });
    }
  },

  /**
   * Initier un dépôt via MoneyFusion
   * Retourne l'URL de paiement et le token
   */
  initiateDeposit: async (montant: number) => {
    try {
      const response = await api.initiateDeposit(montant);
      return response.data;
    } catch (error) {
      console.error('Error initiating deposit:', error);
      throw error;
    }
  },

  /**
   * Vérifier le statut d'un paiement
   */
  checkPaymentStatus: async (paymentToken: string) => {
    try {
      const response = await api.checkPaymentStatus(paymentToken);
      return response.data;
    } catch (error) {
      console.error('Error checking payment status:', error);
      throw error;
    }
  },

  useCashCode: async (code: string) => {
    try {
      const response = await api.useCashCode(code);
      const { nouveau_solde } = response.data.data;
      
      const newBalance = typeof nouveau_solde === 'string' 
        ? parseFloat(nouveau_solde) 
        : nouveau_solde;
      
      const finalBalance = isNaN(newBalance) ? 0 : newBalance;
      set({ balance: finalBalance });
      return response.data;
    } catch (error) {
      console.error('Error using cash code:', error);
      throw error;
    }
  },

  findUser: async (telephone: string) => {
    try {
      const response = await api.findUser(telephone);
      return response.data.data;
    } catch (error) {
      console.error('Error finding user:', error);
      throw error;
    }
  },

  transfer: async (telephone: string, points: number, motif?: string) => {
    try {
      const response = await api.transfer(telephone, points, motif);
      const { nouveau_solde } = response.data.data;
      
      const newBalance = typeof nouveau_solde === 'string' 
        ? parseFloat(nouveau_solde) 
        : nouveau_solde;
      
      const finalBalance = isNaN(newBalance) ? 0 : newBalance;
      set({ balance: finalBalance });
      return response.data;
    } catch (error) {
      console.error('Error transferring:', error);
      throw error;
    }
  },

  fetchTransactions: async (params) => {
    try {
      set({ isLoading: true });
      
      const response = await api.getTransactions(params);
      
      console.log('📥 API Response:', response.data);
      
      let transactionsData;
      
      if (response.data?.data?.transactions) {
        transactionsData = response.data.data.transactions;
      } else if (Array.isArray(response.data?.data)) {
        transactionsData = response.data.data;
      } else if (response.data?.transactions) {
        transactionsData = response.data.transactions;
      } else if (Array.isArray(response.data)) {
        transactionsData = response.data;
      }
      
      const allTrans = Array.isArray(transactionsData) ? transactionsData : [];
      console.log('✅ Transactions chargées:', allTrans.length);
      
      set({
        allTransactions: allTrans,
        transactions: allTrans,
        isLoading: false,
      });
      
      if (params?.type) {
        get().filterTransactions(params.type);
      }
      
    } catch (error) {
      console.error('❌ Error fetching transactions:', error);
      set({ 
        transactions: [],
        allTransactions: [],
        isLoading: false 
      });
    }
  },

  filterTransactions: (type: string) => {
    const { allTransactions } = get();
    
    console.log('🔍 Filtrage par type:', type);
    console.log('📊 Total transactions:', allTransactions.length);
    
    if (!type || type === '') {
      set({ transactions: allTransactions });
      console.log('✅ Affichage de toutes les transactions');
    } else {
      const filtered = allTransactions.filter(t => {
        const transactionType = t.type.toLowerCase().replace(/_/g, '');
        const filterType = type.toLowerCase().replace(/_/g, '');
        
        console.log(`Comparing: "${transactionType}" with "${filterType}"`);
        
        return transactionType.includes(filterType) || filterType.includes(transactionType);
      });
      
      console.log('✅ Transactions filtrées:', filtered.length);
      set({ transactions: filtered });
    }
  },
}));