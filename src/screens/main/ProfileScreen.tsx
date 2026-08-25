import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Alert, Linking, ActivityIndicator,
  KeyboardAvoidingView, Platform, Modal, StatusBar, Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../../constants/theme';
import { Button, Card } from '../../components';
import { useAuthStore } from '../../store/authStore';
import { api } from '../../services/api';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

const { width: W, height: H } = Dimensions.get('window');

interface ProfileScreenProps { navigation: any; }
interface CareerProfile { id: number; nom: string; secteur: string; description: string; }

const AFRICA_DOTS: [number, number][] = [
  [3,0],[4,0],[5,0],
  [2,1],[3,1],[4,1],[5,1],[6,1],
  [1,2],[2,2],[3,2],[4,2],[5,2],[6,2],[7,2],
  [1,3],[2,3],[3,3],[4,3],[5,3],[6,3],[7,3],
  [2,4],[3,4],[4,4],[5,4],[6,4],[7,4],
  [2,5],[3,5],[4,5],[5,5],[6,5],
  [3,6],[4,6],[5,6],
  [3,7],[4,7],[5,7],
  [4,8],[5,8],
  [4,9],
];

export const ProfileScreen: React.FC<ProfileScreenProps> = ({ navigation }) => {
  const { user, logout, updateUser, refreshProfile } = useAuthStore();
  const [showEditModal, setShowEditModal] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);
  const [careerProfile, setCareerProfile] = useState<CareerProfile | null>(null);
  const [loadingProfile, setLoadingProfile] = useState(true);

  const [editData, setEditData] = useState({
    nom: user?.nom || '',
    prenom: user?.prenom || '',
    email: user?.email || '',
    ville: user?.ville || '',
    password: '',
    password_confirmation: '',
  });

  useEffect(() => { loadCareerProfile(); }, [user?.profile_chosen]);

  const loadCareerProfile = async () => {
    if (!user?.profile_chosen) { setLoadingProfile(false); return; }
    try {
      setLoadingProfile(true);
      const response = await api.getMyRoadmap();
      if (response.data?.data?.profile) setCareerProfile(response.data.data.profile);
    } catch (error) {
      console.log('Erreur chargement profil carrière:', error);
    } finally {
      setLoadingProfile(false);
    }
  };

  const getPathLabel = (mode?: string) => {
    switch (mode) {
      case 'en_ligne': return 'En ligne';
      case 'presentiel': return 'Présentiel';
      case 'externe': return 'Externe';
      default: return 'Non défini';
    }
  };

  const getPathIcon = (mode?: string) => {
    switch (mode) {
      case 'en_ligne': return 'laptop-outline';
      case 'presentiel': return 'business-outline';
      case 'externe': return 'globe-outline';
      default: return 'help-circle-outline';
    }
  };

  const handleLogout = () => {
    Alert.alert('Déconnexion', 'Êtes-vous sûr de vouloir vous déconnecter ?', [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Déconnexion', style: 'destructive', onPress: async () => { await logout(); } },
    ]);
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Supprimer le compte',
      'Cette action est irréversible. Votre compte sera définitivement supprimé. Continuer ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: async () => {
            setIsDeletingAccount(true);
            try {
              await api.deleteAccount();
              Alert.alert('Compte supprimé', 'Votre compte a été supprimé avec succès.', [
                { text: 'OK', onPress: async () => { await logout(); } },
              ]);
            } catch (error: any) {
              Alert.alert('Erreur', error?.response?.data?.message || 'Une erreur est survenue.');
            } finally {
              setIsDeletingAccount(false);
            }
          },
        },
      ]
    );
  };

  const handleSaveProfile = async () => {
    if (!editData.nom.trim() || !editData.prenom.trim()) {
      Alert.alert('Erreur', 'Le nom et le prénom sont obligatoires'); return;
    }
    if (!editData.ville.trim()) {
      Alert.alert('Erreur', 'La ville est obligatoire'); return;
    }
    if (editData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(editData.email)) {
      Alert.alert('Erreur', 'Email invalide'); return;
    }
    if (editData.password) {
      if (editData.password.length < 6) {
        Alert.alert('Erreur', 'Le mot de passe doit contenir au moins 6 caractères'); return;
      }
      if (editData.password !== editData.password_confirmation) {
        Alert.alert('Erreur', 'Les mots de passe ne correspondent pas'); return;
      }
    }
    try {
      setIsLoading(true);
      const dataToSend: any = {
        nom: editData.nom.trim(),
        prenom: editData.prenom.trim(),
        ville: editData.ville.trim(),
      };
      if (editData.email?.trim()) dataToSend.email = editData.email.trim();
      if (editData.password) {
        dataToSend.password = editData.password;
        dataToSend.password_confirmation = editData.password_confirmation;
      }
      await api.updateProfile(dataToSend);
      updateUser({ nom: dataToSend.nom, prenom: dataToSend.prenom, email: dataToSend.email || user?.email, ville: dataToSend.ville });
      await refreshProfile();
      setShowEditModal(false);
      Alert.alert('Succès', 'Profil mis à jour avec succès');
      setEditData(prev => ({ ...prev, password: '', password_confirmation: '' }));
    } catch (error: any) {
      Alert.alert('Erreur', error.response?.data?.message || 'Erreur lors de la mise à jour');
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenEditModal = () => {
    setEditData({
      nom: user?.nom || '',
      prenom: user?.prenom || '',
      email: user?.email || '',
      ville: user?.ville || '',
      password: '',
      password_confirmation: '',
    });
    setShowEditModal(true);
  };

  const handleCloseModal = () => {
    if (isLoading) return;
    setShowEditModal(false);
    setTimeout(() => {
      setEditData({
        nom: user?.nom || '',
        prenom: user?.prenom || '',
        email: user?.email || '',
        ville: user?.ville || '',
        password: '',
        password_confirmation: '',
      });
    }, 300);
  };

  const menuItems = [
    { icon: 'layers', label: 'Mes 5 Tranches de Paiement', screen: 'Installments', color: '#1E40AF' },
    { icon: 'receipt', label: 'Historique transactions', screen: 'Transactions', color: '#2E6CB8' },
    { icon: 'people', label: 'Mes Invitations', screen: 'Referral', color: '#764ba2' },
    { icon: 'briefcase', label: 'Offres d\'emploi & Concours', screen: 'Jobs', color: '#F5A623' },
    { icon: 'help-circle', label: 'FAQ & Aide', screen: 'FAQ', color: '#7FA5D0' },
  ];

  const openTF237Site = () => {
    Linking.openURL('https://tfs237.com').catch(() => {
      Alert.alert('Erreur', 'Impossible d\'ouvrir le lien');
    });
  };

  const initials = `${user?.prenom?.charAt(0) || ''}${user?.nom?.charAt(0) || ''}`;

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="light-content" />
      <SafeAreaView style={s.root}>
        <ScrollView showsVerticalScrollIndicator={false}>

          {/* ── HEADER gradient bleu profond ── */}
          <LinearGradient
            colors={['#040D24', '#0A1535', '#0D2060', '#1A3A8F']}
            start={{ x: 0.5, y: 1 }}
            end={{ x: 0.5, y: 0 }}
            style={s.header}
          >
            <View style={s.diagLeft} />
            <View style={s.diagRight} />
            <View style={s.centerGlow} />

            <View style={s.africaWrap} pointerEvents="none">
              {AFRICA_DOTS.map(([col, row], i) => (
                <View key={i} style={[s.africaDot, { left: col * 10 + 10, top: row * 9 }]} />
              ))}
            </View>

            <Text style={s.headerTitle}>Mon Profil</Text>

            <View style={s.avatarRing}>
              <LinearGradient colors={['#1A3A8F', '#2E6CB8', '#4A90D9']} style={s.avatarCircle}>
                <Text style={s.avatarText}>{initials}</Text>
              </LinearGradient>
              <TouchableOpacity style={s.editDot} onPress={handleOpenEditModal} activeOpacity={0.7}>
                <Ionicons name="pencil" size={12} color="#fff" />
              </TouchableOpacity>
            </View>

            <Text style={s.userName}>{user?.prenom} {user?.nom}</Text>
            <Text style={s.userSub}>{user?.telephone}</Text>
            {user?.email && <Text style={s.userEmail}>{user.email}</Text>}

            <View style={s.infoPills}>
              <View style={s.infoPill}>
                <Ionicons name="school-outline" size={12} color="rgba(255,255,255,0.8)" />
                <Text style={s.infoPillText}>{user?.dernier_diplome}</Text>
              </View>
              <View style={s.infoPill}>
                <Ionicons name="location-outline" size={12} color="rgba(255,255,255,0.8)" />
                <Text style={s.infoPillText}>{user?.ville}</Text>
              </View>
            </View>

            {(user?.ecole_partenaire || user?.partner?.nom) ? (
              <View style={s.schoolBadge}>
                <View style={s.schoolIconCircle}>
                  <Ionicons name="business" size={14} color="#F5A623" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={s.schoolBadgeLabel}>École / Centre partenaire</Text>
                  <Text style={s.schoolBadgeName} numberOfLines={1}>
                    {user?.ecole_partenaire || user?.partner?.nom}
                  </Text>
                </View>
              </View>
            ) : null}

            {user?.profile_chosen && (
              <View style={s.careerPill}>
                {loadingProfile ? (
                  <ActivityIndicator size="small" color="#4A90D9" />
                ) : careerProfile ? (
                  <>
                    <View style={s.careerIconBox}>
                      <Ionicons name="briefcase" size={14} color="#4A90D9" />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={s.careerLabel}>Profil de carrière</Text>
                      <Text style={s.careerValue}>{careerProfile.nom}</Text>
                    </View>
                    {user?.parcours_mode && (
                      <View style={s.modePill}>
                        <Ionicons name={getPathIcon(user.parcours_mode) as any} size={11} color="#F5A623" />
                        <Text style={s.modeText}>{getPathLabel(user.parcours_mode)}</Text>
                      </View>
                    )}
                  </>
                ) : null}
              </View>
            )}

            <View style={s.pointsBadge}>
              <Ionicons name="wallet-outline" size={14} color="#F5A623" />
              <Text style={s.pointsText}>{user?.solde_points || 0} points</Text>
            </View>
          </LinearGradient>

          <View style={s.cardLine} />

          {/* ── CARTE BLANCHE ── */}
          <View style={s.whiteCard}>
            {menuItems.map((item, index) => (
              <TouchableOpacity
                key={index}
                style={[s.menuItem, index === menuItems.length - 1 && s.menuItemLast]}
                onPress={() => navigation.navigate(item.screen)}
                activeOpacity={0.7}
              >
                <View style={[s.menuIcon, { backgroundColor: `${item.color}18` }]}>
                  <Ionicons name={item.icon as any} size={20} color={item.color} />
                </View>
                <Text style={s.menuLabel}>{item.label}</Text>
                <Ionicons name="chevron-forward" size={16} color="#b0b0b0" />
              </TouchableOpacity>
            ))}

            <View style={s.sep} />

            <TouchableOpacity
              style={[s.logoutBtn, { marginBottom: 12 }]}
              onPress={handleLogout}
              activeOpacity={0.75}
            >
              <Ionicons name="log-out-outline" size={20} color="#dc2626" />
              <Text style={s.logoutText}>Déconnexion</Text>
            </TouchableOpacity>

            {/* ── Bouton Supprimer le compte ── */}
            <TouchableOpacity
              style={s.deleteBtn}
              onPress={handleDeleteAccount}
              activeOpacity={0.75}
              disabled={isDeletingAccount}
            >
              {isDeletingAccount
                ? <ActivityIndicator size="small" color="#dc2626" />
                : <>
                    <Ionicons name="trash-outline" size={20} color="#dc2626" />
                    <Text style={s.logoutText}>Supprimer mon compte</Text>
                  </>
              }
            </TouchableOpacity>

            <TouchableOpacity style={s.poweredBy} onPress={openTF237Site}>
              <Text style={s.poweredByText}>Développé par </Text>
              <Text style={s.poweredByBrand}>TFS237</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>

        {/* ── Modal édition profil ── */}
        <Modal
          visible={showEditModal}
          animationType="slide"
          presentationStyle="pageSheet"
          onRequestClose={handleCloseModal}
        >
          <View style={s.modalWrapper}>
            <View style={s.modalInner}>
              <View style={s.modalHeader}>
                <Text style={s.modalTitle}>Modifier le profil</Text>
                <TouchableOpacity onPress={handleCloseModal} style={s.closeBtn} disabled={isLoading}>
                  <View style={s.closeCircle}>
                    <Ionicons name="close" size={18} color="#1A3A8F" />
                  </View>
                </TouchableOpacity>
              </View>

              <View style={[s.cardLine, { marginBottom: 0 }]} />

              <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                style={{ flex: 1 }}
                keyboardVerticalOffset={Platform.OS === 'ios' ? 100 : 0}
              >
                <ScrollView
                  showsVerticalScrollIndicator={false}
                  contentContainerStyle={s.modalContent}
                  keyboardShouldPersistTaps="handled"
                  bounces={false}
                >
                  {[
                    { label: 'Prénom *', key: 'prenom', placeholder: 'Prénom' },
                    { label: 'Nom *', key: 'nom', placeholder: 'Nom' },
                    { label: 'Email (optionnel)', key: 'email', placeholder: 'exemple@email.com', keyboard: 'email-address', caps: 'none' },
                    { label: 'Ville *', key: 'ville', placeholder: 'Ville' },
                  ].map((field) => (
                    <View key={field.key} style={s.inputGroup}>
                      <Text style={s.inputLabel}>{field.label}</Text>
                      <TextInput
                        style={s.input}
                        value={(editData as any)[field.key]}
                        onChangeText={(text) => setEditData({ ...editData, [field.key]: text })}
                        placeholder={field.placeholder}
                        keyboardType={(field.keyboard as any) || 'default'}
                        autoCapitalize={(field.caps as any) || 'words'}
                        editable={!isLoading}
                        placeholderTextColor="#7FA5D0"
                      />
                    </View>
                  ))}

                  <View style={s.passwordSection}>
                    <Text style={s.sectionTitle}>Changer le mot de passe (optionnel)</Text>
                    {[
                      { label: 'Nouveau mot de passe', key: 'password', placeholder: 'Minimum 6 caractères' },
                      { label: 'Confirmer le mot de passe', key: 'password_confirmation', placeholder: 'Confirmer le mot de passe' },
                    ].map((field) => (
                      <View key={field.key} style={s.inputGroup}>
                        <Text style={s.inputLabel}>{field.label}</Text>
                        <TextInput
                          style={s.input}
                          value={(editData as any)[field.key]}
                          onChangeText={(text) => setEditData({ ...editData, [field.key]: text })}
                          placeholder={field.placeholder}
                          secureTextEntry
                          editable={!isLoading}
                          placeholderTextColor="#7FA5D0"
                        />
                      </View>
                    ))}
                  </View>

                  <TouchableOpacity
                    style={[s.saveBtn, isLoading && s.saveBtnDisabled]}
                    onPress={handleSaveProfile}
                    disabled={isLoading}
                    activeOpacity={0.8}
                  >
                    {isLoading
                      ? <ActivityIndicator size="small" color="#fff" />
                      : <Text style={s.saveBtnText}>Enregistrer</Text>
                    }
                  </TouchableOpacity>
                </ScrollView>
              </KeyboardAvoidingView>
            </View>
          </View>
        </Modal>

      </SafeAreaView>
    </SafeAreaProvider>
  );
};

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#040D24' },

  header: {
    paddingTop: 56, paddingBottom: 28,
    paddingHorizontal: 24, alignItems: 'center',
    position: 'relative', overflow: 'hidden',
  },
  diagLeft: {
    position: 'absolute', top: 0, left: -80,
    width: W * 0.55, height: H * 0.45,
    backgroundColor: 'rgba(46,108,184,0.12)',
    transform: [{ skewX: '18deg' }], zIndex: 0,
  },
  diagRight: {
    position: 'absolute', top: 0, right: -80,
    width: W * 0.55, height: H * 0.45,
    backgroundColor: 'rgba(46,108,184,0.12)',
    transform: [{ skewX: '-18deg' }], zIndex: 0,
  },
  centerGlow: {
    position: 'absolute', top: H * 0.02, left: W / 2 - 100,
    width: 200, height: 200, borderRadius: 100,
    backgroundColor: 'rgba(74,144,217,0.07)', zIndex: 0,
  },
  africaWrap: {
    position: 'absolute', top: 52, right: 24,
    width: 100, height: 100, opacity: 0.07, zIndex: 0,
  },
  africaDot: {
    position: 'absolute', width: 4, height: 4,
    borderRadius: 2, backgroundColor: '#FFFFFF',
  },

  headerTitle: {
    fontSize: 13, fontWeight: '500',
    color: 'rgba(255,255,255,0.50)', marginBottom: 16, zIndex: 1,
  },
  avatarRing: {
    width: 90, height: 90, borderRadius: 45,
    backgroundColor: 'rgba(255,255,255,0.09)',
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.14)',
    marginBottom: 14, zIndex: 1, position: 'relative',
  },
  avatarCircle: {
    width: 72, height: 72, borderRadius: 36,
    alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { fontSize: 26, fontWeight: '800', color: '#FFFFFF' },
  editDot: {
    position: 'absolute', bottom: -2, right: -2,
    width: 28, height: 28, borderRadius: 14,
    backgroundColor: '#F5A623',
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 2.5, borderColor: '#040D24', zIndex: 10,
  },

  userName: {
    fontSize: 22, fontWeight: '800', color: '#FFFFFF',
    letterSpacing: 0.3, marginBottom: 4, zIndex: 1,
  },
  userSub: { fontSize: 12, color: 'rgba(255,255,255,0.50)', marginBottom: 2, zIndex: 1 },
  userEmail: { fontSize: 12, color: 'rgba(255,255,255,0.40)', marginBottom: 12, zIndex: 1 },

  infoPills: { flexDirection: 'row', gap: 8, marginBottom: 12, zIndex: 1 },
  infoPill: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: 'rgba(255,255,255,0.09)',
    paddingHorizontal: 12, paddingVertical: 5,
    borderRadius: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.14)',
  },
  infoPillText: { fontSize: 12, fontWeight: '600', color: 'rgba(255,255,255,0.80)' },

  schoolBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: 'rgba(245,166,35,0.12)',
    borderWidth: 1, borderColor: 'rgba(245,166,35,0.30)',
    borderRadius: 12, padding: 10,
    width: '100%', marginBottom: 10, zIndex: 1,
  },
  schoolIconCircle: {
    width: 32, height: 32, borderRadius: 8,
    backgroundColor: 'rgba(245,166,35,0.20)',
    alignItems: 'center', justifyContent: 'center',
  },
  schoolBadgeLabel: { fontSize: 10, color: 'rgba(255,255,255,0.60)', marginBottom: 2, fontWeight: '500' },
  schoolBadgeName: { fontSize: 13, fontWeight: '700', color: '#F5A623' },

  careerPill: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: 'rgba(255,255,255,0.09)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.14)',
    borderRadius: 12, padding: 10,
    width: '100%', marginBottom: 10, zIndex: 1,
  },
  careerIconBox: {
    width: 34, height: 34, borderRadius: 9,
    backgroundColor: 'rgba(74,144,217,0.20)',
    alignItems: 'center', justifyContent: 'center',
  },
  careerLabel: { fontSize: 10, color: 'rgba(255,255,255,0.45)', marginBottom: 2 },
  careerValue: { fontSize: 13, fontWeight: '700', color: '#FFFFFF' },
  modePill: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: 'rgba(245,166,35,0.15)',
    borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4,
  },
  modeText: { fontSize: 10, fontWeight: '700', color: '#F5A623' },

  pointsBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: 'rgba(245,166,35,0.15)',
    borderWidth: 1, borderColor: 'rgba(245,166,35,0.30)',
    borderRadius: 16, paddingHorizontal: 14, paddingVertical: 6, zIndex: 1,
  },
  pointsText: { fontSize: 13, fontWeight: '700', color: '#F5A623' },

  cardLine: { height: 3, backgroundColor: '#2E6CB8' },

  whiteCard: { flex: 1, backgroundColor: '#FFFFFF', paddingTop: 8 },
  menuItem: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 20, paddingVertical: 16,
    borderBottomWidth: 0.5, borderBottomColor: '#F0F5FF',
  },
  menuItemLast: { borderBottomWidth: 0 },
  menuIcon: {
    width: 40, height: 40, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center', marginRight: 14,
  },
  menuLabel: { flex: 1, fontSize: 14, color: '#1a1a1a', fontWeight: '500' },
  sep: { height: 0.5, backgroundColor: '#EBF2FF', marginHorizontal: 20, marginVertical: 4 },

  logoutBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    marginHorizontal: 20, marginTop: 12,
    paddingVertical: 14, borderRadius: 14,
    backgroundColor: 'rgba(220,38,38,0.08)',
  },
  deleteBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    marginHorizontal: 20, marginTop: 8, marginBottom: 16,
    paddingVertical: 14, borderRadius: 14,
    backgroundColor: 'rgba(220,38,38,0.05)',
    borderWidth: 1, borderColor: 'rgba(220,38,38,0.15)',
  },
  logoutText: { fontSize: 14, fontWeight: '700', color: '#dc2626' },

  poweredBy: {
    flexDirection: 'row', justifyContent: 'center', alignItems: 'center', paddingVertical: 24,
  },
  poweredByText: { fontSize: 12, color: '#7FA5D0' },
  poweredByBrand: { fontSize: 12, fontWeight: '800', color: '#1A3A8F' },

  modalWrapper: { flex: 1, backgroundColor: '#040D24' },
  modalInner: { flex: 1, paddingTop: Platform.OS === 'ios' ? 60 : 24 },
  modalHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 24, paddingBottom: 16,
  },
  modalTitle: { fontSize: 22, fontWeight: '800', color: '#FFFFFF', letterSpacing: 0.3 },
  closeBtn: { padding: 4 },
  closeCircle: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.90)',
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.18)',
  },
  modalContent: {
    backgroundColor: '#FFFFFF', flex: 1,
    paddingHorizontal: 24, paddingTop: 28, paddingBottom: 40,
  },
  inputGroup: { marginBottom: 18 },
  inputLabel: { fontSize: 12, color: '#4A6FA8', marginBottom: 8, fontWeight: '700' },
  input: {
    backgroundColor: '#F8FAFF', borderRadius: 14,
    paddingHorizontal: 16, paddingVertical: 14,
    fontSize: 15, color: '#0A1535',
    borderWidth: 2, borderColor: '#D4E3F5', minHeight: 52,
  },
  passwordSection: {
    marginTop: 8, paddingTop: 20,
    borderTopWidth: 1, borderTopColor: '#EBF2FF',
  },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: '#1A3A8F', marginBottom: 16 },
  saveBtn: {
    backgroundColor: '#1A3A8F', borderRadius: 14,
    paddingVertical: 16, alignItems: 'center', marginTop: 24,
    shadowColor: '#1A3A8F', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.28, shadowRadius: 10, elevation: 6,
  },
  saveBtnDisabled: { backgroundColor: '#EBF2FF', shadowOpacity: 0, elevation: 0 },
  saveBtnText: { fontSize: 16, fontWeight: '800', color: '#FFFFFF' },
});