import { create } from 'zustand';
import { api } from '../services/api';

interface Category {
  id: number;
  nom: string;
  slug: string;
  description?: string;
  image_url?: string;
  banner_url?: string;
  couleur?: string;
  ordre: number;
  active: boolean;
}

interface Pack {
  id: number;
  category_id: number;
  nom: string;
  slug: string;
  description: string;
  image_url?: string;
  banner_url?: string;
  niveau_requis: 'BEPC' | 'Probatoire' | 'BAC' | 'Licence' | 'Master';
  durees_disponibles: string[];
  diplomes_possibles?: string[];
  prix_points: number;
  debouches?: string[];
  ordre: number;
  active: boolean;
  is_owned?: boolean;
}

interface UserPack {
  id: number;
  user_id: number;
  pack_id: number;
  pack: Pack;
  duree_choisie: string;
  prix_paye: number;
  statut: 'actif' | 'complete' | 'expire';
  progression: number;
  date_achat: string;
  date_expiration?: string;
}

interface Chapter {
  id: number;
  module_id: number;
  nom: string;
  description?: string;
  ordre: number;
  note_passage: number;
  note_parrainage: number;
  parrainages_requis: number;
  active: boolean;
  lessons_count?: number;
  completed_count?: number;
  has_quiz?: boolean;
  is_unlocked?: boolean;
  is_completed?: boolean;
  has_access?: boolean;
  module?: {
    id: number;
    nom: string;
    pack_id: number;
  };
}

export interface Module {
  id: number;
  pack_id: number;
  nom: string;
  description?: string;
  type: 'theorique' | 'pratique';
  ordre: number;
  active: boolean;
  note_passage?: number;
  note_parrainage?: number;
  parrainages_requis?: number;
  lessons_count?: number;
  completed_count?: number;
  has_quiz?: boolean;
  quiz_passed?: boolean;
  is_unlocked?: boolean;
  is_completed?: boolean;
  has_access?: boolean;
  pack_nom?: string;
  quiz_info?: QuizInfo | null;
  chapters_count?: number;
  chapters?: Chapter[];
  lessons?: Lesson[];
}

export interface Lesson {
  id: number;
  module_id?: number;
  chapter_id?: number;
  titre: string;
  contenu_texte?: string;
  url_web?: string;
  url_video?: string;
  url_video_explication?: string;
  url_video_pratique?: string;
  ordre: number;
  duree_minutes: number;
  active: boolean;
  is_completed?: boolean;
  is_unlocked?: boolean;
  has_access?: boolean;
  has_video?: boolean;
  has_web_link?: boolean;
  temps_passe?: number;
  next_lesson?: { id: number; titre: string };
  previous_lesson?: { id: number; titre: string };
  module?: {
    id: number;
    nom: string;
    pack_id: number;
  };
  chapter?: {
    id: number;
    nom: string;
    module?: {
      id: number;
      nom: string;
      pack_id: number;
    };
  };
}

export interface Quiz {
  id: number;
  module_id?: number;
  chapter_id?: number;
  titre: string;
  description?: string;
  note_totale: number;
  note_passage?: number;
  note_parrainage?: number;
  duree_minutes: number;
  ordre?: number;
  active?: boolean;
  attempts?: number;
  questions: QuizQuestion[];
}

export interface QuizQuestion {
  id: number;
  quiz_id: number;
  enonce: string;
  image_url?: string;
  type: 'qcm' | 'vrai_faux';
  explication?: string;
  ordre: number;
  points: number;
  active: boolean;
  answers: QuizAnswer[];
}

export interface QuizAnswer {
  id: number;
  question_id: number;
  texte: string;
  est_correcte: boolean;
  ordre: number;
}

export interface QuizInfo {
  id: number;
  titre: string;
  best_score: number | null;
  passed: boolean;
  attempts: number;
}

interface CourseState {
  categories: Category[];
  packs: Pack[];
  recommendedPacks: Pack[];
  myPacks: UserPack[];
  currentPack: Pack | null;
  currentModules: Module[];
  currentModule: Module | null;
  currentChapters: Chapter[];
  currentLessons: Lesson[];
  currentLesson: Lesson | null;
  currentQuizInfo: QuizInfo | null;
  isLoading: boolean;

  fetchCategories: () => Promise<void>;
  fetchPacks: (params?: any) => Promise<void>;
  fetchRecommendedPacks: () => Promise<void>;
  fetchMyPacks: () => Promise<void>;
  fetchPackDetails: (id: number) => Promise<void>;
  purchasePack: (id: number) => Promise<any>;
  fetchPackModules: (packId: number) => Promise<void>;
  fetchModuleLessons: (moduleId: number) => Promise<{ module: Module; lessons: Lesson[]; has_quiz: boolean; quiz: any }>;
  fetchModuleQuiz: (moduleId: number) => Promise<Quiz>;
  fetchModuleQuizInfo: (moduleId: number) => Promise<QuizInfo | null>;
  unlockModuleByReferral: (moduleId: number) => Promise<any>;
  fetchModuleChapters: (moduleId: number) => Promise<void>;
  fetchChapterLessons: (chapterId: number) => Promise<void>;
  fetchLesson: (lessonId: number) => Promise<void>;
  completeLesson: (lessonId: number) => Promise<any>;
  fetchChapterQuiz: (chapterId: number) => Promise<Quiz>;
  fetchChapterQuizInfo: (chapterId: number) => Promise<QuizInfo | null>;
  submitQuiz: (quizId: number, responses: any[]) => Promise<any>;
  unlockByReferral: (chapterId: number) => Promise<any>;
  isPackOwned: (packId: number) => boolean;
}

export const useCourseStore = create<CourseState>((set, get) => ({
  categories: [],
  packs: [],
  recommendedPacks: [],
  myPacks: [],
  currentPack: null,
  currentModules: [],
  currentModule: null,
  currentChapters: [],
  currentLessons: [],
  currentLesson: null,
  currentQuizInfo: null,
  isLoading: false,

  fetchCategories: async () => {
    try {
      set({ isLoading: true });
      const response = await api.getCategories();
      set({ categories: response.data.data, isLoading: false });
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  fetchPacks: async (params) => {
    try {
      set({ isLoading: true });
      const response = await api.getPacks(params);
      const myPacks = get().myPacks;
      const ownedPackIds = myPacks.map(up => up.pack_id);
      
      const packsWithOwnership = response.data.data.map((pack: Pack) => ({
        ...pack,
        is_owned: ownedPackIds.includes(pack.id)
      }));
      
      set({ packs: packsWithOwnership, isLoading: false });
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  fetchRecommendedPacks: async () => {
    try {
      set({ isLoading: true });
      const response = await api.getRecommendedPacks();
      const myPacks = get().myPacks;
      const ownedPackIds = myPacks.map(up => up.pack_id);
      
      const packsWithOwnership = response.data.data.map((pack: Pack) => ({
        ...pack,
        is_owned: ownedPackIds.includes(pack.id)
      }));
      
      set({ 
        recommendedPacks: packsWithOwnership,
        isLoading: false 
      });
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  fetchMyPacks: async () => {
    try {
      set({ isLoading: true });
      const response = await api.getMyPacks();
      set({ myPacks: response.data.data, isLoading: false });
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  fetchPackDetails: async (id: number) => {
    try {
      set({ isLoading: true });
      const response = await api.getPackDetails(id);
      const myPacks = get().myPacks;
      const isOwned = myPacks.some(up => up.pack_id === id);
      
      set({ 
        currentPack: {
          ...response.data.data,
          is_owned: isOwned
        }, 
        isLoading: false 
      });
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  purchasePack: async (id: number) => {
    const state = get();
    
    if (state.isPackOwned(id)) {
      throw new Error('Vous possédez déjà ce pack');
    }
    
    const response = await api.purchasePack(id);
    
    await state.fetchMyPacks();
    
    if (state.currentPack?.id === id) {
      set({
        currentPack: {
          ...state.currentPack,
          is_owned: true
        }
      });
    }
    
    return response.data;
  },

  fetchPackModules: async (packId: number) => {
    try {
      set({ isLoading: true });
      const response = await api.getPackModules(packId);
      set({ currentModules: response.data.data, isLoading: false });
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  fetchModuleLessons: async (moduleId: number) => {
    try {
      set({ isLoading: true });
      const response = await api.getModuleLessons(moduleId);
      const data = response.data.data;
      set({ 
        currentModule: data.module,
        currentLessons: data.lessons || [],
        currentQuizInfo: data.quiz || null,
        isLoading: false 
      });
      return data;
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  fetchModuleQuiz: async (moduleId: number) => {
    const response = await api.getModuleQuiz(moduleId);
    return response.data.data;
  },

  fetchModuleQuizInfo: async (moduleId: number) => {
    try {
      const response = await api.getModuleQuizInfo(moduleId);
      return response.data.data;
    } catch (error: any) {
      if (error.response?.status === 404) {
        return null;
      }
      throw error;
    }
  },

  unlockModuleByReferral: async (moduleId: number) => {
    const response = await api.unlockModuleByReferral(moduleId);
    const state = get();
    if (state.currentModule?.pack_id) {
      await state.fetchPackModules(state.currentModule.pack_id);
    }
    return response.data;
  },

  fetchModuleChapters: async (moduleId: number) => {
    try {
      set({ isLoading: true });
      const response = await api.getModuleChapters(moduleId);
      set({ currentChapters: response.data.data, isLoading: false });
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  fetchChapterLessons: async (chapterId: number) => {
    try {
      set({ isLoading: true });
      const response = await api.getModuleLessons(chapterId);
      const data = response.data.data;
      set({ 
        currentModule: data.module,
        currentLessons: data.lessons || [],
        currentQuizInfo: data.quiz || null,
        isLoading: false 
      });
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  fetchLesson: async (lessonId: number) => {
    try {
      set({ isLoading: true });
      const response = await api.getLesson(lessonId);
      set({ currentLesson: response.data.data, isLoading: false });
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  completeLesson: async (lessonId: number) => {
    const response = await api.completeLesson(lessonId);
    const state = get();
    
    // Mettre à jour currentLesson
    if (state.currentLesson?.id === lessonId) {
      set({
        currentLesson: {
          ...state.currentLesson,
          is_completed: true
        }
      });
    }
    
    // Mettre à jour currentLessons
    const updatedLessons = state.currentLessons.map(lesson => 
      lesson.id === lessonId 
        ? { ...lesson, is_completed: true }
        : lesson
    );
    set({ currentLessons: updatedLessons });
    
    // Rafraîchir les modules si pack_id disponible
    const packId = state.currentLesson?.module?.pack_id || state.currentLesson?.chapter?.module?.pack_id;
    if (packId) {
      try {
        await get().fetchPackModules(packId);
      } catch (error) {
        console.error('Erreur rafraîchissement modules:', error);
      }
    }
    
    // Rafraîchir myPacks pour la progression globale
    try {
      await get().fetchMyPacks();
    } catch (error) {
      console.error('Erreur rafraîchissement myPacks:', error);
    }
    
    return response.data;
  },

  fetchChapterQuiz: async (chapterId: number) => {
    return get().fetchModuleQuiz(chapterId);
  },

  fetchChapterQuizInfo: async (chapterId: number) => {
    return get().fetchModuleQuizInfo(chapterId);
  },

  submitQuiz: async (quizId: number, responses: any[]) => {
    const response = await api.submitQuiz(quizId, responses);
    const state = get();
    
    const packId = state.currentLesson?.module?.pack_id || state.currentModule?.pack_id;
    if (packId) {
      try {
        await get().fetchPackModules(packId);
      } catch (error) {
        console.error('Erreur rafraîchissement modules après quiz:', error);
      }
    }
    
    try {
      await get().fetchMyPacks();
    } catch (error) {
      console.error('Erreur rafraîchissement myPacks après quiz:', error);
    }
    
    return response.data;
  },

  unlockByReferral: async (chapterId: number) => {
    return get().unlockModuleByReferral(chapterId);
  },

  isPackOwned: (packId: number) => {
    const state = get();
    return state.myPacks.some(up => up.pack_id === packId);
  },
}));