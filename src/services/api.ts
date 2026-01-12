import axios, { AxiosInstance } from 'axios';
import * as SecureStore from 'expo-secure-store';

const BASE_URL = 'http://192.168.1.166:8000/api';

class ApiService {
  private api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      baseURL: BASE_URL,
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
    });

    this.api.interceptors.request.use(async (config) => {
      const token = await SecureStore.getItemAsync('auth_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });

    this.api.interceptors.response.use(
      (response) => response,
      async (error) => {
        if (error.response?.status === 401) {
          await SecureStore.deleteItemAsync('auth_token');
        }
        return Promise.reject(error);
      }
    );
  }

  // ============ WALLET & PAYMENT ============
  
  async getBalance() {
    return this.api.get('/wallet/balance');
  }

  /**
   * Initier un dépôt via MoneyFusion
   * Retourne l'URL de paiement à ouvrir dans une WebView
   */
  async initiateDeposit(montant_fcfa: number) {
    return this.api.post('/payment/initiate-deposit', { montant_fcfa });
  }

  /**
   * Vérifier le statut d'un paiement
   */
  async checkPaymentStatus(payment_token: string) {
    return this.api.post('/payment/check-status', { payment_token });
  }

  async useCashCode(code: string) {
    return this.api.post('/wallet/use-cash-code', { code });
  }

  async findUser(telephone: string) {
    return this.api.post('/wallet/find-user', { telephone });
  }

  async transfer(telephone: string, points: number, motif?: string) {
    return this.api.post('/wallet/transfer', { telephone, points, motif });
  }

  async getTransactions(params?: { type?: string; page?: number }) {
    return this.api.get('/wallet/transactions', { params });
  }

  // ============ AUTH ============
  async register(data: {
    nom: string;
    prenom: string;
    telephone: string;
    email?: string;
    dernier_diplome: string;
    ville: string;
    password: string;
    password_confirmation: string;
    referral_code: string;
  }) {
    return this.api.post('/auth/register', data);
  }

  async login(telephone: string, password: string) {
    return this.api.post('/auth/login', { telephone, password });
  }

  async logout() {
    return this.api.post('/auth/logout');
  }

  async getProfile() {
    return this.api.get('/auth/profile');
  }

  async updateProfile(data: {
    nom?: string;
    prenom?: string;
    email?: string;
    ville?: string;
    password?: string;
    password_confirmation?: string;
    photo_url?: string;
  }) {
    return this.api.put('/auth/profile', data);
  }

  async checkReferralCode(code: string) {
    return this.api.post('/auth/check-referral-code', { code });
  }

  // ============ CORRESPONDENCE ============
  async getCorrespondenceQuestions() {
    return this.api.get('/correspondence/questions');
  }

  async submitCorrespondence(responses: { question_id: number; answer_id: number }[]) {
    return this.api.post('/correspondence/submit', { responses });
  }

  async getCorrespondenceResults() {
    return this.api.get('/correspondence/results');
  }

  async chooseProfile(profile_id: number) {
    return this.api.post('/correspondence/choose-profile', { profile_id });
  }

  async choosePath(mode: 'en_ligne' | 'presentiel' | 'externe') {
    return this.api.post('/correspondence/choose-path', { mode });
  }

  // ============ PROFILES & ROADMAPS ============
  async getProfiles(params?: { secteur?: string; is_cfpam?: boolean }) {
    return this.api.get('/profiles', { params });
  }

  async getProfileDetails(id: number) {
    return this.api.get(`/profiles/${id}`);
  }

  async getProfileRoadmap(id: number, niveau?: string) {
    return this.api.get(`/profiles/${id}/roadmap`, { params: { niveau } });
  }

  async getMyRoadmap() {
    return this.api.get('/my-roadmap');
  }

  async getSecteurs() {
    return this.api.get('/profiles/secteurs');
  }

  // ============ COURSES & PACKS ============
  async getCategories() {
    return this.api.get('/categories');
  }

  async getPacks(params?: { category_id?: number; niveau?: string }) {
    return this.api.get('/packs', { params });
  }

  async getPackDetails(id: number) {
    return this.api.get(`/packs/${id}`);
  }

  async getRecommendedPacks() {
    return this.api.get('/packs/recommended');
  }

  async purchasePack(id: number) {
    return this.api.post(`/packs/${id}/purchase`);
  }

  async getMyPacks() {
    return this.api.get('/user/packs');
  }

  async getPackModules(packId: number) {
    return this.api.get(`/packs/${packId}/modules`);
  }

  async getModuleChapters(moduleId: number) {
    return this.api.get(`/modules/${moduleId}/chapters`);
  }

  async getChapterLessons(chapterId: number) {
    return this.api.get(`/chapters/${chapterId}/lessons`);
  }

  async getLesson(lessonId: number) {
    return this.api.get(`/lessons/${lessonId}`);
  }

  async completeLesson(lessonId: number) {
    return this.api.post(`/lessons/${lessonId}/complete`);
  }

  async getChapterQuiz(chapterId: number) {
    return this.api.get(`/chapters/${chapterId}/quiz`);
  }

  async getChapterQuizInfo(chapterId: number) {
    return this.api.get(`/chapters/${chapterId}/quiz-info`);
  }

  async submitQuiz(quizId: number, responses: { question_id: number; answer_id: number }[]) {
    return this.api.post(`/quiz/${quizId}/submit`, { responses });
  }

  async unlockChapterByReferral(chapterId: number) {
    return this.api.post(`/chapters/${chapterId}/unlock-by-referral`);
  }

  // ============ REFERRAL ============
  async getMyReferralCode() {
    return this.api.get('/referral/my-code');
  }

  async getReferralStats() {
    return this.api.get('/referral/stats');
  }

  async getReferralHistory() {
    return this.api.get('/referral/history');
  }

  async getMyParrain() {
    return this.api.get('/referral/my-parrain');
  }
}

export const api = new ApiService();