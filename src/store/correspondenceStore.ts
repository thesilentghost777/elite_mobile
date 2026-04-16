import { create } from 'zustand';
import { api } from '../services/api';

interface Answer {
  id: number;
  question_id: number;
  texte: string;
  ordre: number;
}

interface Question {
  id: number;
  category_id: number;
  question: string;
  type: 'qcm' | 'oui_non' | 'echelle';
  ordre: number;
  active: boolean;
  answers: Answer[];
}

interface QuestionCategory {
  id: number;
  nom: string;
  description?: string;
  ordre: number;
  questions: Question[];
}

interface CareerProfile {
  id: number;
  nom: string;
  slug: string;
  description: string;
  image_url?: string;
  secteur: string;
  debouches?: string[];
  niveau_minimum: 'BEPC' | 'Probatoire' | 'BAC' | 'Licence' | 'Master';
  is_cfpam: boolean;
  active: boolean;
}

interface ProfileResult {
  profile: CareerProfile;
  score: number;
  rank: number;
}

interface CorrespondenceState {
  questionCategories: QuestionCategory[];
  results: ProfileResult[];
  allProfiles: CareerProfile[];
  isLoading: boolean;
  currentCategoryIndex: number;
  responses: { question_id: number; answer_id: number }[];

  fetchQuestions: () => Promise<void>;
  submitResponses: () => Promise<void>;
  fetchResults: () => Promise<void>;
  chooseProfile: (profileId: number) => Promise<void>;
  choosePath: (mode: 'en_ligne' | 'presentiel' | 'externe') => Promise<void>;
  setResponse: (questionId: number, answerId: number) => void;
  nextCategory: () => void;
  prevCategory: () => void;
  resetCorrespondence: () => void;
}

export const useCorrespondenceStore = create<CorrespondenceState>((set, get) => ({
  questionCategories: [],
  results: [],
  allProfiles: [],
  isLoading: false,
  currentCategoryIndex: 0,
  responses: [],

  fetchQuestions: async () => {
    try {
      set({ isLoading: true });
      const response = await api.getCorrespondenceQuestions();
      set({ questionCategories: response.data.data, isLoading: false });
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  submitResponses: async () => {
    try {
      set({ isLoading: true });
      const { responses } = get();
      await api.submitCorrespondence(responses);
      set({ isLoading: false });
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  fetchResults: async () => {
  try {
    set({ isLoading: true });
    const response = await api.getCorrespondenceResults();
    const { recommended_profiles, all_profiles } = response.data.data;
    
    // Aplatir les profils si nécessaire
    const flattenProfiles = (data: any[]) => {
      return data.flatMap(item => {
        // Si l'item a une propriété 'profiles', c'est un groupe
        if (item.profiles && Array.isArray(item.profiles)) {
          return item.profiles;
        }
        // Si l'item a une propriété 'profile', c'est un ProfileResult
        if (item.profile) {
          return [item];
        }
        // Sinon c'est déjà un profil plat
        return [item];
      });
    };
    
    set({
      results: flattenProfiles(recommended_profiles),
      allProfiles: flattenProfiles(all_profiles),
      isLoading: false,
    });
  } catch (error) {
    set({ isLoading: false });
    throw error;
  }
},

  chooseProfile: async (profileId: number) => {
    try {
      set({ isLoading: true });
      await api.chooseProfile(profileId);
      set({ isLoading: false });
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  choosePath: async (mode: 'en_ligne' | 'presentiel' | 'externe') => {
    try {
      set({ isLoading: true });
      await api.choosePath(mode);
      set({ isLoading: false });
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  setResponse: (questionId: number, answerId: number) => {
    const { responses } = get();
    const existingIndex = responses.findIndex((r) => r.question_id === questionId);
    if (existingIndex >= 0) {
      const newResponses = [...responses];
      newResponses[existingIndex] = { question_id: questionId, answer_id: answerId };
      set({ responses: newResponses });
    } else {
      set({ responses: [...responses, { question_id: questionId, answer_id: answerId }] });
    }
  },

  nextCategory: () => {
    const { currentCategoryIndex, questionCategories } = get();
    if (currentCategoryIndex < questionCategories.length - 1) {
      set({ currentCategoryIndex: currentCategoryIndex + 1 });
    }
  },

  prevCategory: () => {
    const { currentCategoryIndex } = get();
    if (currentCategoryIndex > 0) {
      set({ currentCategoryIndex: currentCategoryIndex - 1 });
    }
  },

  resetCorrespondence: () => {
    set({
      responses: [],
      currentCategoryIndex: 0,
      results: [],
      allProfiles: [],
    });
  },
}));