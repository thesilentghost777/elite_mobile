import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Linking,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Modal,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../../constants/theme';
import { Button, Card } from '../../components';
import { useAuthStore } from '../../store/authStore';
import { api } from '../../services/api';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

interface ProfileScreenProps {
  navigation: any;
}

interface CareerProfile {
  id: number;
  nom: string;
  secteur: string;
  description: string;
}

export const ProfileScreen: React.FC<ProfileScreenProps> = ({ navigation }) => {
  const { user, logout, updateUser, refreshProfile } = useAuthStore();
  const [showEditModal, setShowEditModal] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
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

  // Charger le profil de carrière choisi
  useEffect(() => {
    loadCareerProfile();
  }, [user?.profile_chosen]);

  const loadCareerProfile = async () => {
    if (!user?.profile_chosen) {
      setLoadingProfile(false);
      return;
    }
    try {
      setLoadingProfile(true);
      const response = await api.getMyRoadmap();
      if (response.data?.data?.profile) {
        setCareerProfile(response.data.data.profile);
      }
    } catch (error) {
      console.log('Erreur chargement profil carrière:', error);
    } finally {
      setLoadingProfile(false);
    }
  };

  const getPathLabel = (mode?: string) => {
    switch (mode) {
      case 'en_ligne':
        return 'En ligne';
      case 'presentiel':
        return 'Présentiel';
      case 'externe':
        return 'Externe';
      default:
        return 'Non défini';
    }
  };

  const getPathIcon = (mode?: string) => {
    switch (mode) {
      case 'en_ligne':
        return 'laptop-outline';
      case 'presentiel':
        return 'business-outline';
      case 'externe':
        return 'globe-outline';
      default:
        return 'help-circle-outline';
    }
  };

  const handleLogout = () => {
    Alert.alert(
      'Déconnexion',
      'Êtes-vous sûr de vouloir vous déconnecter ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Déconnexion',
          style: 'destructive',
          onPress: async () => {
            await logout();
          },
        },
      ]
    );
  };

  const handleSaveProfile = async () => {
    // Validation
    if (!editData.nom.trim() || !editData.prenom.trim()) {
      Alert.alert('Erreur', 'Le nom et le prénom sont obligatoires');
      return;
    }
    if (!editData.ville.trim()) {
      Alert.alert('Erreur', 'La ville est obligatoire');
      return;
    }
    // Validation email si fourni
    if (editData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(editData.email)) {
      Alert.alert('Erreur', 'Email invalide');
      return;
    }
    // Validation mot de passe si fourni
    if (editData.password) {
      if (editData.password.length < 6) {
        Alert.alert('Erreur', 'Le mot de passe doit contenir au moins 6 caractères');
        return;
      }
      if (editData.password !== editData.password_confirmation) {
        Alert.alert('Erreur', 'Les mots de passe ne correspondent pas');
        return;
      }
    }

    try {
      setIsLoading(true);
      const dataToSend: any = {
        nom: editData.nom.trim(),
        prenom: editData.prenom.trim(),
        ville: editData.ville.trim(),
      };

      if (editData.email?.trim()) {
        dataToSend.email = editData.email.trim();
      }

      if (editData.password) {
        dataToSend.password = editData.password;
        dataToSend.password_confirmation = editData.password_confirmation;
      }

      await api.updateProfile(dataToSend);

      updateUser({
        nom: dataToSend.nom,
        prenom: dataToSend.prenom,
        email: dataToSend.email || user?.email,
        ville: dataToSend.ville,
      });

      await refreshProfile();
      setShowEditModal(false);
      Alert.alert('Succès', 'Profil mis à jour avec succès');

      setEditData(prev => ({
        ...prev,
        password: '',
        password_confirmation: '',
      }));
    } catch (error: any) {
      Alert.alert(
        'Erreur',
        error.response?.data?.message || 'Erreur lors de la mise à jour'
      );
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
    {
      icon: 'wallet',
      label: 'Portefeuille',
      screen: 'Wallet',
      color: COLORS.primary,
    },
    {
      icon: 'receipt',
      label: 'Historique transactions',
      screen: 'Transactions',
      color: COLORS.info,
    },
    {
      icon: 'people',
      label: 'Mes parrainages',
      screen: 'Referral',
      color: COLORS.secondary,
    },
    {
      icon: 'briefcase',
      label: 'Offres d\'emploi',
      screen: 'Jobs',
      color: COLORS.warning,
    },
    {
      icon: 'trophy',
      label: 'Concours',
      screen: 'Contests',
      color: COLORS.error,
    },
    {
      icon: 'help-circle',
      label: 'FAQ & Aide',
      screen: 'FAQ',
      color: COLORS.gray600,
    },
  ];

  const openTF237Site = () => {
    Linking.openURL('https://techforgesolution237.site').catch(() => {
      Alert.alert('Erreur', 'Impossible d\'ouvrir le lien');
    });
  };

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container}>
        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          {/* Header scrollable */}
          <LinearGradient
            colors={[COLORS.primary, COLORS.primaryLight]}
            style={styles.header}
          >
            <Text style={styles.headerTitle}>Mon Profil</Text>
          </LinearGradient>

          <View style={styles.content}>
            {/* Profile Card */}
            <Card style={styles.profileCard}>
              <View style={styles.avatarContainer}>
                <LinearGradient
                  colors={[COLORS.primary, COLORS.secondary]}
                  style={styles.avatar}
                >
                  <Text style={styles.avatarText}>
                    {user?.prenom?.charAt(0) || ''}{user?.nom?.charAt(0) || ''}
                  </Text>
                </LinearGradient>

                {/* Bouton édition */}
                <TouchableOpacity
                  style={styles.editButton}
                  onPress={handleOpenEditModal}
                  activeOpacity={0.7}
                >
                  <Ionicons name="pencil" size={18} color={COLORS.white} />
                </TouchableOpacity>
              </View>

              <Text style={styles.userName}>{user?.prenom} {user?.nom}</Text>
              <Text style={styles.userPhone}>{user?.telephone}</Text>
              {user?.email && (
                <Text style={styles.userEmail}>{user.email}</Text>
              )}

              <View style={styles.userInfo}>
                <View style={styles.infoItem}>
                  <Ionicons name="school-outline" size={16} color={COLORS.gray500} />
                  <Text style={styles.infoText}>{user?.dernier_diplome}</Text>
                </View>
                <View style={styles.infoItem}>
                  <Ionicons name="location-outline" size={16} color={COLORS.gray500} />
                  <Text style={styles.infoText}>{user?.ville}</Text>
                </View>
              </View>

              {/* Profil de carrière et parcours */}
              {user?.profile_chosen && (
                <View style={styles.careerSection}>
                  <View style={styles.careerDivider} />
                  {loadingProfile ? (
                    <ActivityIndicator size="small" color={COLORS.primary} />
                  ) : careerProfile ? (
                    <View style={styles.careerInfo}>
                      <View style={styles.careerItem}>
                        <View style={[styles.careerIcon, { backgroundColor: `${COLORS.secondary}15` }]}>
                          <Ionicons name="briefcase" size={18} color={COLORS.secondary} />
                        </View>
                        <View style={styles.careerTextContainer}>
                          <Text style={styles.careerLabel}>Profil de carrière</Text>
                          <Text style={styles.careerValue}>{careerProfile.nom}</Text>
                          <Text style={styles.careerSecteur}>{careerProfile.secteur}</Text>
                        </View>
                      </View>

                      {user?.parcours_mode && (
                        <View style={styles.careerItem}>
                          <View style={[styles.careerIcon, { backgroundColor: `${COLORS.info}15` }]}>
                            <Ionicons
                              name={getPathIcon(user.parcours_mode) as any}
                              size={18}
                              color={COLORS.info}
                            />
                          </View>
                          <View style={styles.careerTextContainer}>
                            <Text style={styles.careerLabel}>Mode de formation</Text>
                            <Text style={styles.careerValue}>
                              {getPathLabel(user.parcours_mode)}
                            </Text>
                          </View>
                        </View>
                      )}
                    </View>
                  ) : (
                    <Text style={styles.noCareerText}>Aucun profil chargé</Text>
                  )}
                </View>
              )}

              {/* Points Balance */}
              <View style={styles.pointsContainer}>
                <Ionicons name="wallet-outline" size={20} color={COLORS.primary} />
                <Text style={styles.pointsLabel}>Solde : </Text>
                <Text style={styles.pointsValue}>{user?.solde_points || 0} points</Text>
              </View>
            </Card>

            {/* Menu Items */}
            <View style={styles.menuContainer}>
              {menuItems.map((item, index) => (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.menuItem,
                    index === menuItems.length - 1 && styles.lastMenuItem,
                  ]}
                  onPress={() => navigation.navigate(item.screen)}
                >
                  <View style={[styles.menuIcon, { backgroundColor: `${item.color}15` }]}>
                    <Ionicons name={item.icon as any} size={22} color={item.color} />
                  </View>
                  <Text style={styles.menuLabel}>{item.label}</Text>
                  <Ionicons name="chevron-forward" size={20} color={COLORS.gray400} />
                </TouchableOpacity>
              ))}
            </View>

            {/* Logout Button */}
            <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
              <Ionicons name="log-out-outline" size={22} color={COLORS.error} />
              <Text style={styles.logoutText}>Déconnexion</Text>
            </TouchableOpacity>

            {/* Powered By */}
            <TouchableOpacity style={styles.poweredBy} onPress={openTF237Site}>
              <Text style={styles.poweredByText}>Powered by </Text>
              <Text style={styles.poweredByBrand}>TFS237</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>

        {/* Edit Profile Modal */}
        <Modal
          visible={showEditModal}
          animationType="slide"
          presentationStyle="pageSheet"
          onRequestClose={handleCloseModal}
        >
          <View style={styles.modalWrapper}>
            <View style={styles.modalContainer}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Modifier le profil</Text>
                <TouchableOpacity
                  onPress={handleCloseModal}
                  style={styles.closeButton}
                  disabled={isLoading}
                >
                  <Ionicons name="close" size={24} color={COLORS.gray600} />
                </TouchableOpacity>
              </View>

              <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                style={styles.keyboardView}
                keyboardVerticalOffset={Platform.OS === 'ios' ? 100 : 0}
              >
                <ScrollView
                  showsVerticalScrollIndicator={false}
                  contentContainerStyle={styles.modalContent}
                  keyboardShouldPersistTaps="handled"
                  bounces={false}
                >
                  <View style={styles.inputGroup}>
                    <Text style={styles.inputLabel}>Prénom *</Text>
                    <TextInput
                      style={styles.input}
                      value={editData.prenom}
                      onChangeText={(text) => setEditData({ ...editData, prenom: text })}
                      placeholder="Prénom"
                      editable={!isLoading}
                      placeholderTextColor={COLORS.gray400}
                    />
                  </View>

                  <View style={styles.inputGroup}>
                    <Text style={styles.inputLabel}>Nom *</Text>
                    <TextInput
                      style={styles.input}
                      value={editData.nom}
                      onChangeText={(text) => setEditData({ ...editData, nom: text })}
                      placeholder="Nom"
                      editable={!isLoading}
                      placeholderTextColor={COLORS.gray400}
                    />
                  </View>

                  <View style={styles.inputGroup}>
                    <Text style={styles.inputLabel}>Email (optionnel)</Text>
                    <TextInput
                      style={styles.input}
                      value={editData.email}
                      onChangeText={(text) => setEditData({ ...editData, email: text })}
                      placeholder="exemple@email.com"
                      keyboardType="email-address"
                      autoCapitalize="none"
                      editable={!isLoading}
                      placeholderTextColor={COLORS.gray400}
                    />
                  </View>

                  <View style={styles.inputGroup}>
                    <Text style={styles.inputLabel}>Ville *</Text>
                    <TextInput
                      style={styles.input}
                      value={editData.ville}
                      onChangeText={(text) => setEditData({ ...editData, ville: text })}
                      placeholder="Ville"
                      editable={!isLoading}
                      placeholderTextColor={COLORS.gray400}
                    />
                  </View>

                  <View style={styles.passwordSection}>
                    <Text style={styles.sectionTitle}>Changer le mot de passe (optionnel)</Text>
                    <View style={styles.inputGroup}>
                      <Text style={styles.inputLabel}>Nouveau mot de passe</Text>
                      <TextInput
                        style={styles.input}
                        value={editData.password}
                        onChangeText={(text) => setEditData({ ...editData, password: text })}
                        placeholder="Minimum 6 caractères"
                        secureTextEntry
                        editable={!isLoading}
                        placeholderTextColor={COLORS.gray400}
                      />
                    </View>

                    <View style={styles.inputGroup}>
                      <Text style={styles.inputLabel}>Confirmer le mot de passe</Text>
                      <TextInput
                        style={styles.input}
                        value={editData.password_confirmation}
                        onChangeText={(text) => setEditData({ ...editData, password_confirmation: text })}
                        placeholder="Confirmer le mot de passe"
                        secureTextEntry
                        editable={!isLoading}
                        placeholderTextColor={COLORS.gray400}
                      />
                    </View>
                  </View>

                  <View style={styles.modalButtons}>
                    <Button
                      title={isLoading ? 'Enregistrement...' : 'Enregistrer'}
                      onPress={handleSaveProfile}
                      disabled={isLoading}
                    />
                    {isLoading && (
                      <ActivityIndicator
                        size="small"
                        color={COLORS.primary}
                        style={styles.loader}
                      />
                    )}
                  </View>
                </ScrollView>
              </KeyboardAvoidingView>
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    paddingTop: 50,
    paddingBottom: 30,
    paddingHorizontal: SPACING.lg,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: FONTS.sizes.xxl,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  content: {
    marginTop: -20,
  },
  profileCard: {
    marginHorizontal: SPACING.lg,
    alignItems: 'center',
    paddingVertical: SPACING.xl,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: SPACING.md,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: FONTS.sizes.xxxl,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  editButton: {
    position: 'absolute',
    bottom: -8,
    right: -8,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: COLORS.white,
    zIndex: 10,
  },
  userName: {
    fontSize: FONTS.sizes.xxl,
    fontWeight: 'bold',
    color: COLORS.black,
  },
  userPhone: {
    fontSize: FONTS.sizes.md,
    color: COLORS.gray500,
    marginTop: SPACING.xs,
  },
  userEmail: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.gray400,
    marginTop: 2,
  },
  userInfo: {
    flexDirection: 'row',
    gap: SPACING.lg,
    marginTop: SPACING.md,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  infoText: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.gray600,
  },
  careerSection: {
    width: '100%',
    marginTop: SPACING.md,
  },
  careerDivider: {
    height: 1,
    backgroundColor: COLORS.gray200,
    marginVertical: SPACING.md,
  },
  careerInfo: {
    width: '100%',
    gap: SPACING.md,
  },
  careerItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.sm,
  },
  careerIcon: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  careerTextContainer: {
    flex: 1,
  },
  careerLabel: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.gray500,
    marginBottom: 2,
  },
  careerValue: {
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    color: COLORS.black,
  },
  careerSecteur: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.gray400,
    marginTop: 2,
  },
  noCareerText: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.gray400,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  pointsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SPACING.md,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    backgroundColor: `${COLORS.primary}10`,
    borderRadius: RADIUS.lg,
  },
  pointsLabel: {
    fontSize: FONTS.sizes.md,
    color: COLORS.gray600,
    marginLeft: SPACING.xs,
  },
  pointsValue: {
    fontSize: FONTS.sizes.md,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  menuContainer: {
    marginHorizontal: SPACING.lg,
    marginTop: SPACING.lg,
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.xl,
    ...SHADOWS.medium,
    overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.lg,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray100,
  },
  lastMenuItem: {
    borderBottomWidth: 0,
  },
  menuIcon: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  menuLabel: {
    flex: 1,
    fontSize: FONTS.sizes.md,
    color: COLORS.black,
    fontWeight: '500',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: SPACING.lg,
    marginTop: SPACING.xl,
    padding: SPACING.lg,
    backgroundColor: `${COLORS.error}10`,
    borderRadius: RADIUS.xl,
    gap: SPACING.sm,
  },
  logoutText: {
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    color: COLORS.error,
  },
  poweredBy: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: SPACING.xxl,
  },
  poweredByText: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.gray400,
  },
  poweredByBrand: {
    fontSize: FONTS.sizes.sm,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  // Styles pour le Modal natif
  modalWrapper: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  modalContainer: {
    flex: 1,
    padding: SPACING.lg,
    paddingTop: Platform.OS === 'ios' ? 60 : SPACING.lg,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  modalTitle: {
    fontSize: FONTS.sizes.xl,
    fontWeight: 'bold',
    color: COLORS.black,
    flex: 1,
  },
  closeButton: {
    padding: SPACING.xs,
  },
  keyboardView: {
    flex: 1,
  },
  modalContent: {
    paddingBottom: SPACING.xl,
  },
  inputGroup: {
    marginBottom: SPACING.lg,
  },
  inputLabel: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.gray600,
    marginBottom: SPACING.sm,
    fontWeight: '600',
  },
  input: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    fontSize: FONTS.sizes.md,
    color: COLORS.black,
    borderWidth: 1.5,
    borderColor: COLORS.gray300,
    minHeight: 48,
  },
  passwordSection: {
    marginTop: SPACING.lg,
    paddingTop: SPACING.lg,
    borderTopWidth: 1,
    borderTopColor: COLORS.gray200,
  },
  sectionTitle: {
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    color: COLORS.gray700,
    marginBottom: SPACING.md,
  },
  modalButtons: {
    marginTop: SPACING.md,
  },
  loader: {
    marginTop: SPACING.md,
  },
});