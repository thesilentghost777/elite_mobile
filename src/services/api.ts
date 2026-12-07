import axios, { AxiosInstance } from 'axios';
import * as SecureStore from 'expo-secure-store';

const BASE_URL = 'https://elite.tfs237.com/api';
class ApiService {
  private api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      baseURL: BASE_URL,
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    });

    this.api.interceptors.request.use(async (config) => {
      const token = await SecureStore.getItemAsync('auth_token');
      if (token) config.headers.Authorization = `Bearer ${token}`;
      return config;
    });

    this.api.interceptors.response.use(
      (response) => response,
      async (error) => {
        if (error.response?.status === 401) await SecureStore.deleteItemAsync('auth_token');
        return Promise.reject(error);
      }
    );
  }

// services/api.ts  — remplacer la section AUTH par ceci (garder le reste identique)

// ============ AUTH ============

async register(data: {
  nom: string;
  prenom: string;
  telephone: string;
  dernier_diplome: string;
  ville: string;
  password: string;
  password_confirmation: string;
  referral_code?: string;
}) {
  return this.api.post('/auth/register', data);
}

async login(params: { telephone?: string; email?: string; password: string }) {
  return this.api.post('/auth/login', params);
}

async socialLogin(firebaseToken: string, provider: 'apple') {
  return this.api.post('/auth/social-login', { firebase_token: firebaseToken, provider });
}

async verifyEmailOtp(email: string, code: string) {
  return this.api.post('/auth/verify-email-otp', { email, code });
}

async resendEmailOtp(email: string) {
  return this.api.post('/auth/resend-email-otp', { email });
}

async verifyWhatsappOtp(telephone: string, code: string) {
  return this.api.post('/auth/verify-whatsapp-otp', { telephone, code });
}

async resendWhatsappOtp(telephone: string) {
  return this.api.post('/auth/resend-whatsapp-otp', { telephone });
}

async requestWhatsappPasswordReset(telephone: string) {
  return this.api.post('/auth/forgot-password-whatsapp', { telephone });
}

async resetPasswordWithWhatsappOtp(data: {
  telephone: string; code: string; password: string; password_confirmation: string;
}) {
  return this.api.post('/auth/reset-password-whatsapp', data);
}

async completeSocialProfile(data: {
  nom: string;
  prenom: string;
  dernier_diplome: string;
  ville: string;
  referral_code?: string;
  telephone: string;
  password?: string;
  password_confirmation?: string;
}) {
  return this.api.post('/auth/complete-social-profile', data);
}

async logout() {
  return this.api.post('/auth/logout');
}

async deleteAccount() {
  return this.api.delete('/auth/delete-account');
}

async getProfile() {
  return this.api.get('/auth/profile');
}

async updateProfile(data: {
  nom?: string; prenom?: string; email?: string; ville?: string;
  password?: string; password_confirmation?: string; photo_url?: string;
}) {
  return this.api.put('/auth/profile', data);
}

async checkReferralCode(code: string) {
  return this.api.post('/auth/check-referral-code', { code });
}

  // ============================================================
  // WALLET & PAYMENT
  // ============================================================

  async getBalance() {
    return this.api.get('/wallet/balance');
  }

  async initiatePackPayment(pack_id: number) {
    return this.api.post('/payment/initiate-pack', { pack_id });
  }

  async initiateDeposit(montant_fcfa: number) {
    return this.api.post('/payment/initiate-deposit', { montant_fcfa });
  }

  async checkPaymentStatus(payment_token: string) {
    return this.api.post('/payment/check-status', { payment_token });
  }

  async getInstallments() {
    return this.api.get('/payments/installments');
  }

  async getOpportunities() {
    return this.api.get('/opportunities');
  }

  async payInstallment(installmentId: number) {
    return this.api.post(`/payments/installments/${installmentId}/pay`);
  }

  async partnerLogin(email: string, password: string) {
    return this.api.post('/partner/login', { email, password });
  }

  async useCashCode(code: string) {
    return this.api.post('/wallet/use-cash-code', { code });
  }

  async getTransactions(params?: { type?: string; page?: number }) {
    return this.api.get('/wallet/transactions', { params });
  }

  async findUser(telephone: string) {
    return this.api.post('/wallet/find-user', { telephone });
  }

  async transfer(receiver_phone: string, points: number, motif?: string) {
    return this.api.post('/wallet/transfer', { receiver_phone, points, motif });
  }

  // ============================================================
  // CORRESPONDENCE
  // ============================================================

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

  // ============================================================
  // PROFILES & ROADMAPS
  // ============================================================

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

  // ============================================================
  // COURSES & PACKS
  // ============================================================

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

  async getActiveAdvertisement() {
    return this.api.get('/dashboard/advertisement');
  }

  // CFPAM (Clario) : notifications du tableau de bord et matricule étudiant
  async getCfpamNotifications() {
    return this.api.get('/cfpam/notifications');
  }

  async getCfpamMatricule(matricule: string) {
    return this.api.get(`/cfpam/matricule/${encodeURIComponent(matricule)}`);
  }

  async redeemCfpamMatricule(matricule: string) {
    return this.api.post(`/cfpam/matricule/${encodeURIComponent(matricule)}/redeem`);
  }

  async purchasePack(id: number) {
    return this.initiatePackPayment(id);
  }

  async getMyPacks() {
    return this.api.get('/user/packs');
  }

  async getPackModules(packId: number) {
    return this.api.get(`/packs/${packId}/modules`);
  }

  async getModuleLessons(moduleId: number) {
    return this.api.get(`/modules/${moduleId}/lessons`);
  }

  async getModuleQuiz(moduleId: number) {
    return this.api.get(`/modules/${moduleId}/quiz`);
  }

  async getModuleQuizInfo(moduleId: number) {
    return this.api.get(`/modules/${moduleId}/quiz-info`);
  }

  async unlockModuleByReferral(moduleId: number) {
    return this.api.post(`/modules/${moduleId}/unlock-by-referral`);
  }

  // Compatibility aliases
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

  async getPartnerDashboard() { return this.api.get('/partner/dashboard'); }
  async getPartnerCentres() { return this.api.get('/partner/centres'); }
  async getPartnerPlans() { return this.api.get('/partner/plans'); }
  async savePartnerPlan(data: any) { return this.api.post('/partner/plans', data); }
  async getPartnerSchedules() { return this.api.get('/partner/schedules'); }
  async savePartnerSchedule(data: any) { return this.api.post('/partner/schedules', data); }

  // ============================================================
  // REFERRAL
  // ============================================================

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

  async createReferralProject(nom: string, pack_id: number, palier_cible: number) {
    return this.api.post('/referral/create-project', { nom, pack_id, palier_cible });
  }

  async requestWithdrawal() {
    return this.api.post('/referral/request-withdrawal');
  }

  async confirmWithdrawal(goal_id: number) {
    return this.api.post('/referral/confirm-withdrawal', { goal_id });
  }

  // ============================================================
  // TRIAL / ACTIVATION
  // ============================================================

  async getTrialStatus() {
    return this.api.get('/trial/status');
  }

  async startTrial() {
    return this.api.post('/trial/start');
  }

  async activateAccount() {
    return this.api.post('/trial/activate');
  }
}

export const api = new ApiService();