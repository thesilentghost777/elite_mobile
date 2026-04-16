import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Share,
  RefreshControl,
  Alert,
  Linking,
  Modal,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../../constants/theme';
import { Card } from '../../components';
import { useReferralStore, PalierInfo } from '../../store/referralStore';
import { useCourseStore } from '../../store/courseStore';
import { useAuthStore } from '../../store/authStore';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

interface ReferralScreenProps {
  navigation: any;
}

const PALIER_GAINS: Record<number, string> = {
  2: '50 000 FCFA',
  3: '100 000 FCFA',
  4: '500 000 FCFA',
  5: '3 000 000 FCFA',
};

export const ReferralScreen: React.FC<ReferralScreenProps> = ({ navigation }) => {
  const { user } = useAuthStore();
  const {
    myCode, referralLink, shareMessage,
    directFilleuls, directFilleulsWithPack,
    treeDepth, palierAtteint, activeGoal, paliersInfo, canRequestWithdrawal,
    history, parrain, requiresPack, isLoading,
    fetchMyCode, fetchStats, fetchHistory, fetchMyParrain,
    createProject, requestWithdrawal, confirmWithdrawal,
  } = useReferralStore();

  const { myPacks, fetchMyPacks } = useCourseStore();

  const [refreshing, setRefreshing]             = useState(false);
  const [copied, setCopied]                     = useState(false);
  const [showProjectModal, setShowProjectModal] = useState(false);
  const [showWithdrawalModal, setShowWithdrawalModal] = useState(false);
  const [withdrawalData, setWithdrawalData]     = useState<any>(null);

  // Formulaire projet
  const [projectNom, setProjectNom]         = useState('');
  const [selectedPackId, setSelectedPackId] = useState<number | null>(null);
  const [selectedPalier, setSelectedPalier] = useState<number | null>(null);
  const [creating, setCreating]             = useState(false);
  const [requesting, setRequesting]         = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    await Promise.all([
      fetchMyCode(),
      fetchStats(),
      fetchHistory(),
      fetchMyParrain(),
      fetchMyPacks(),
    ]);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  // Code à afficher : depuis le store ou depuis le profil utilisateur (fallback)
  const displayCode = myCode || user?.referral_code || '';
  const displayLink = referralLink || (displayCode ? `https://elite.supahuman.site/register?ref=${displayCode}` : '');

  const handleCopy = async () => {
    const toCopy = displayLink || displayCode;
    if (!toCopy) return;
    await Clipboard.setStringAsync(toCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleShare = async () => {
    try {
      const link = displayLink || displayCode;
      const message = shareMessage ||
        `Inscrit toi a Elite 2.0 et beneficie jusqu'a 3 Millions de subvention a la fin de ta formation ${link}`;
      await Share.share({ message });
    } catch (error) {
      console.log('Share error:', error);
    }
  };

  const handleCreateProject = async () => {
    if (!projectNom.trim()) {
      Alert.alert('Champ manquant', 'Veuillez saisir un nom de projet.');
      return;
    }
    if (!selectedPackId) {
      Alert.alert('Champ manquant', 'Veuillez sélectionner une formation.');
      return;
    }
    if (!selectedPalier) {
      Alert.alert('Champ manquant', 'Veuillez choisir un palier.');
      return;
    }
    setCreating(true);
    try {
      await createProject(projectNom.trim(), selectedPackId, selectedPalier);
      setShowProjectModal(false);
      setProjectNom('');
      setSelectedPackId(null);
      setSelectedPalier(null);
      Alert.alert('🎯 Projet créé !', 'Votre projet de parrainage est lancé. Partagez votre lien pour commencer !');
    } catch (error: any) {
      Alert.alert('Erreur', error.response?.data?.message || 'Erreur lors de la création du projet.');
    } finally {
      setCreating(false);
    }
  };

  const handleRequestWithdrawal = async () => {
    setRequesting(true);
    try {
      const result = await requestWithdrawal();
      setWithdrawalData(result.data);
      setShowWithdrawalModal(true);
    } catch (error: any) {
      Alert.alert('Impossible', error.response?.data?.message || 'Conditions non remplies pour le retrait.');
    } finally {
      setRequesting(false);
    }
  };

  const handleConfirmAndOpenWhatsApp = async () => {
    if (!withdrawalData) return;
    try {
      await confirmWithdrawal(withdrawalData.goal_id);
      setShowWithdrawalModal(false);
      Linking.openURL(withdrawalData.whatsapp_url);
    } catch (error: any) {
      Alert.alert('Erreur', error.response?.data?.message || 'Erreur lors de la confirmation.');
    }
  };

  const formatFcfa = (n: number) => n.toLocaleString('fr-FR') + ' FCFA';

  // ── Filtrer les packs actifs pour le modal ──────────────────────────────
  const ownedPacks = myPacks.filter(up => up.statut === 'actif' && up.pack);

  // ── Si pas de pack du tout (requiresPack) mais on a quand même le code ──
  // On affiche quand même la section code (avec fallback user.referral_code)
  // et on bloque seulement la création de projet

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container}>
        {/* Header */}
        <LinearGradient
          colors={[COLORS.secondary, COLORS.secondaryLight]}
          style={styles.header}
        >
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color={COLORS.white} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Parrainage</Text>
          <View style={{ width: 24 }} />
        </LinearGradient>

        <ScrollView
          style={styles.content}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        >
          {/* ── Code & Lien ──────────────────────────────────────── */}
          <Card style={styles.codeCard}>
            <Text style={styles.codeLabel}>Mon code d'invitation</Text>

            {displayCode ? (
              <>
                <View style={styles.codeContainer}>
                  <Text style={styles.code}>{displayCode}</Text>
                  <TouchableOpacity style={styles.copyButton} onPress={handleCopy}>
                    <Ionicons
                      name={copied ? 'checkmark-circle' : 'copy'}
                      size={24}
                      color={copied ? COLORS.success : COLORS.primary}
                    />
                  </TouchableOpacity>
                </View>
                {displayLink ? (
                  <Text style={styles.referralLinkText} numberOfLines={2}>{displayLink}</Text>
                ) : null}
                <TouchableOpacity style={styles.shareButton} onPress={handleShare}>
                  <Ionicons name="share-social" size={20} color={COLORS.white} />
                  <Text style={styles.shareText}>Partager mon invitation</Text>
                </TouchableOpacity>
              </>
            ) : (
              <View style={styles.noCodePlaceholder}>
                <ActivityIndicator color={COLORS.primary} />
                <Text style={styles.noCodeText}>Chargement du code...</Text>
              </View>
            )}
          </Card>

          {/* Message si pas encore de pack */}
          {requiresPack && (
            <Card style={styles.infoBanner}>
              <Ionicons name="information-circle" size={22} color={COLORS.warning} />
              <View style={{ flex: 1 }}>
                <Text style={styles.infoBannerTitle}>Parrainage verrouillé</Text>
                <Text style={styles.infoBannerText}>
                  Achetez au moins une formation pour créer un projet de parrainage et encaisser vos gains.
                  Votre code reste valide pour inviter des amis !
                </Text>
                <TouchableOpacity onPress={() => navigation.navigate('Packs')}>
                  <Text style={styles.infoBannerLink}>Voir les formations →</Text>
                </TouchableOpacity>
              </View>
            </Card>
          )}

          {/* ── KPIs ─────────────────────────────────────────────── */}
          <View style={styles.kpiGrid}>
            <View style={styles.kpiCard}>
              <Text style={styles.kpiValue}>{directFilleuls}</Text>
              <Text style={styles.kpiLabel}>Filleuls directs</Text>
            </View>
            <View style={styles.kpiCard}>
              <Text style={[styles.kpiValue, { color: COLORS.success }]}>{directFilleulsWithPack}</Text>
              <Text style={styles.kpiLabel}>Ont acheté</Text>
            </View>
            <View style={styles.kpiCard}>
              <Text style={[styles.kpiValue, { color: COLORS.secondary }]}>{treeDepth}</Text>
              <Text style={styles.kpiLabel}>Profondeur</Text>
            </View>
          </View>

          {/* ── Objectif actif ───────────────────────────────────── */}
          {activeGoal ? (
            <Card style={styles.goalCard}>
              <View style={styles.goalHeader}>
                <Ionicons name="trophy" size={26} color={COLORS.warning} />
                <Text style={styles.goalTitle}>Objectif actif</Text>
              </View>
              <Text style={styles.goalProject}>
                Projet : <Text style={styles.bold}>{activeGoal.project.nom}</Text>
              </Text>
              <Text style={styles.goalPalier}>
                Palier cible : <Text style={styles.bold}>Niveau {activeGoal.palier_cible}</Text>
              </Text>
              <Text style={styles.goalGain}>
                Gain visé :{' '}
                <Text style={[styles.bold, { color: COLORS.success }]}>
                  {formatFcfa(activeGoal.gain_fcfa)}
                </Text>
              </Text>

              {/* Progression arbre */}
              <View style={styles.progressSection}>
                <Text style={styles.progressLabel}>Progression de l'arbre</Text>
                <View style={styles.progressBar}>
                  <View
                    style={[
                      styles.progressFill,
                      {
                        width: `${Math.min(
                          100,
                          Math.round((treeDepth / activeGoal.palier_cible) * 100)
                        )}%`,
                      },
                    ]}
                  />
                </View>
                <Text style={styles.progressText}>
                  Profondeur {treeDepth} / {activeGoal.palier_cible}
                </Text>
              </View>

              {palierAtteint && (
                <View style={styles.palierBadge}>
                  <Ionicons name="checkmark-circle" size={20} color={COLORS.success} />
                  <Text style={styles.palierBadgeText}>Palier atteint ! 🎉</Text>
                </View>
              )}

              {/* Bouton retrait */}
              {canRequestWithdrawal && (
                <TouchableOpacity
                  style={[styles.withdrawalBtn, requesting && { opacity: 0.6 }]}
                  onPress={handleRequestWithdrawal}
                  disabled={requesting}
                >
                  <LinearGradient
                    colors={['#10B981', '#059669']}
                    style={styles.withdrawalBtnGradient}
                  >
                    {requesting ? (
                      <ActivityIndicator color={COLORS.white} />
                    ) : (
                      <>
                        <Ionicons name="logo-whatsapp" size={22} color={COLORS.white} />
                        <Text style={styles.withdrawalBtnText}>Demander mon retrait</Text>
                      </>
                    )}
                  </LinearGradient>
                </TouchableOpacity>
              )}
            </Card>
          ) : (
            /* ── Créer un projet ── */
            <Card style={styles.noGoalCard}>
              <Ionicons name="flag" size={36} color={COLORS.primary} />
              <Text style={styles.noGoalTitle}>Démarrez votre parrainage</Text>
              <Text style={styles.noGoalText}>
                Choisissez un palier et liez-le à une formation déjà achetée pour commencer à gagner.
              </Text>
              {requiresPack ? (
                <TouchableOpacity
                  style={[styles.createGoalBtn, { backgroundColor: COLORS.gray300 }]}
                  onPress={() => navigation.navigate('Packs')}
                >
                  <Text style={styles.createGoalBtnText}>Acheter une formation d'abord</Text>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity
                  style={styles.createGoalBtn}
                  onPress={() => setShowProjectModal(true)}
                >
                  <Text style={styles.createGoalBtnText}>Créer mon projet</Text>
                </TouchableOpacity>
              )}
            </Card>
          )}

          {/* ── Paliers info ─────────────────────────────────────── */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Les paliers de gain</Text>
            {paliersInfo.length === 0
              ? /* Paliers par défaut si pas encore chargés */
                [
                  { palier: 2, description: '5 filleuls × 5 filleuls (25 au total)', gain_fcfa: 50000, unlocks_all: false },
                  { palier: 3, description: 'Profondeur 3 complète (125 personnes)', gain_fcfa: 100000, unlocks_all: false },
                  { palier: 4, description: 'Profondeur 4 (625 personnes)', gain_fcfa: 500000, unlocks_all: true },
                  { palier: 5, description: 'Profondeur 5 (3 125 personnes)', gain_fcfa: 3000000, unlocks_all: true },
                ].map((p) => (
                  <Card
                    key={p.palier}
                    style={[
                      styles.palierCard,
                      activeGoal?.palier_cible === p.palier && styles.palierCardActive,
                    ]}
                  >
                    <View style={styles.palierRow}>
                      <View style={styles.palierLevel}>
                        <Text style={styles.palierLevelText}>N.{p.palier}</Text>
                      </View>
                      <View style={styles.palierInfo}>
                        <Text style={styles.palierDesc}>{p.description}</Text>
                        <Text style={styles.palierGain}>{formatFcfa(p.gain_fcfa)}</Text>
                        {p.unlocks_all && (
                          <Text style={styles.palierBonus}>✨ + Toutes formations débloquées</Text>
                        )}
                      </View>
                    </View>
                  </Card>
                ))
              : paliersInfo.map((p: PalierInfo) => (
                  <Card
                    key={p.palier}
                    style={[
                      styles.palierCard,
                      activeGoal?.palier_cible === p.palier && styles.palierCardActive,
                    ]}
                  >
                    <View style={styles.palierRow}>
                      <View style={styles.palierLevel}>
                        <Text style={styles.palierLevelText}>N.{p.palier}</Text>
                      </View>
                      <View style={styles.palierInfo}>
                        <Text style={styles.palierDesc}>{p.description}</Text>
                        <Text style={styles.palierGain}>{formatFcfa(p.gain_fcfa)}</Text>
                        {p.unlocks_all && (
                          <Text style={styles.palierBonus}>✨ + Toutes formations débloquées</Text>
                        )}
                      </View>
                    </View>
                  </Card>
                ))}
          </View>

          {/* ── Parrain ──────────────────────────────────────────── */}
          {parrain && (
            <Card style={styles.parrainCard}>
              <Text style={styles.sectionTitle}>Mon Inviteur</Text>
              <View style={styles.parrainInfo}>
                <View style={styles.parrainAvatar}>
                  <Text style={styles.parrainInitials}>
                    {(parrain.prenom ?? '?').charAt(0)}
                    {(parrain.nom ?? '').charAt(0)}
                  </Text>
                </View>
                <View>
                  <Text style={styles.parrainName}>{parrain.prenom} {parrain.nom}</Text>
                  <Text style={styles.parrainCity}>{parrain.ville}</Text>
                </View>
              </View>
            </Card>
          )}

          {/* ── Historique filleuls ──────────────────────────────── */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Mes filleuls directs ({directFilleuls})</Text>
            {isLoading && history.length === 0 ? (
              <ActivityIndicator color={COLORS.primary} style={{ marginTop: 20 }} />
            ) : history.length === 0 ? (
              <Card style={styles.emptyCard}>
                <Ionicons name="people-outline" size={48} color={COLORS.gray300} />
                <Text style={styles.emptyText}>Aucun filleul pour le moment</Text>
                <Text style={styles.emptyHint}>Partagez votre lien pour inviter des amis !</Text>
              </Card>
            ) : (
              history.map((item, index) => (
                <Card key={index} style={styles.filleulCard}>
                  <View style={styles.filleulAvatar}>
                    <Text style={styles.filleulInitials}>
                      {(item.filleul.prenom ?? '?').charAt(0)}
                      {(item.filleul.nom ?? '').charAt(0)}
                    </Text>
                  </View>
                  <View style={styles.filleulInfo}>
                    <Text style={styles.filleulName}>
                      {item.filleul.prenom} {item.filleul.nom}
                    </Text>
                    <Text style={styles.filleulCity}>{item.filleul.ville}</Text>
                    <Text style={styles.filleulDate}>
                      {new Date(item.date_inscription).toLocaleDateString('fr-FR')}
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.packBadge,
                      {
                        backgroundColor: item.has_purchased_pack
                          ? `${COLORS.success}15`
                          : `${COLORS.gray300}30`,
                      },
                    ]}
                  >
                    <Ionicons
                      name={item.has_purchased_pack ? 'checkmark-circle' : 'time-outline'}
                      size={16}
                      color={item.has_purchased_pack ? COLORS.success : COLORS.gray400}
                    />
                    <Text
                      style={[
                        styles.packBadgeText,
                        { color: item.has_purchased_pack ? COLORS.success : COLORS.gray400 },
                      ]}
                    >
                      {item.has_purchased_pack ? 'Pack acheté' : 'En attente'}
                    </Text>
                  </View>
                </Card>
              ))
            )}
          </View>

          {/* ── Comment ça marche ────────────────────────────────── */}
          <Card style={styles.infoCard}>
            <View style={styles.infoHeader}>
              <Ionicons name="gift" size={24} color={COLORS.secondary} />
              <Text style={styles.infoTitle}>Comment ça marche ?</Text>
            </View>
            <Text style={styles.infoText}>
              {'1. Achetez au moins une formation (10 000 FCFA)\n' +
                '2. Créez un projet et choisissez votre palier cible\n' +
                '3. Partagez votre lien d\'invitation\n' +
                '4. Chaque filleul doit acheter un pack pour compter\n' +
                '5. Atteignez votre palier + 100% de votre formation\n' +
                '6. Demandez votre retrait via WhatsApp !\n\n' +
                '⚠️ Max 5 filleuls directs. L\'arbre se remplit niveau par niveau.'}
            </Text>
          </Card>

          <View style={{ height: 40 }} />
        </ScrollView>

        {/* ────────── MODAL CRÉATION PROJET ────────── */}
        <Modal
          visible={showProjectModal}
          transparent
          animationType="slide"
          onRequestClose={() => setShowProjectModal(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalCard}>
              <View style={styles.modalDragBar} />
              <Text style={styles.modalTitle}>Créer mon projet de parrainage</Text>

              {/* Nom du projet */}
              <Text style={styles.fieldLabel}>Nom du projet *</Text>
              <TextInput
                style={styles.textInput}
                value={projectNom}
                onChangeText={setProjectNom}
                placeholder="Ex: Mon projet audiovisuel"
                placeholderTextColor={COLORS.gray400}
                returnKeyType="done"
              />

              {/* Formation liée */}
              <Text style={styles.fieldLabel}>Formation liée (déjà achetée) *</Text>
              {ownedPacks.length === 0 ? (
                <View style={styles.noPacksWarning}>
                  <Ionicons name="alert-circle" size={18} color={COLORS.warning} />
                  <Text style={styles.noPacksWarningText}>
                    Vous devez d'abord acheter une formation.
                  </Text>
                </View>
              ) : (
                <ScrollView style={{ maxHeight: 140 }} nestedScrollEnabled>
                  {ownedPacks.map((up) => (
                    <TouchableOpacity
                      key={up.pack.id}
                      style={[
                        styles.packOption,
                        selectedPackId === up.pack.id && styles.packOptionActive,
                      ]}
                      onPress={() => setSelectedPackId(up.pack.id)}
                    >
                      <Text
                        style={[
                          styles.packOptionText,
                          selectedPackId === up.pack.id && { color: COLORS.primary, fontWeight: '700' },
                        ]}
                      >
                        {up.pack.nom}
                      </Text>
                      {selectedPackId === up.pack.id && (
                        <Ionicons name="checkmark-circle" size={18} color={COLORS.primary} />
                      )}
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              )}

              {/* Palier */}
              <Text style={styles.fieldLabel}>Palier à atteindre *</Text>
              <View style={styles.paliersGrid}>
                {([2, 3, 4, 5] as const).map((p) => (
                  <TouchableOpacity
                    key={p}
                    style={[
                      styles.palierBtn,
                      selectedPalier === p && styles.palierBtnActive,
                    ]}
                    onPress={() => setSelectedPalier(p)}
                  >
                    <Text
                      style={[
                        styles.palierBtnLevel,
                        selectedPalier === p && { color: COLORS.white },
                      ]}
                    >
                      Niveau {p}
                    </Text>
                    <Text
                      style={[
                        styles.palierBtnGain,
                        selectedPalier === p && { color: 'rgba(255,255,255,0.9)' },
                      ]}
                    >
                      {PALIER_GAINS[p]}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Actions */}
              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={styles.cancelBtn}
                  onPress={() => {
                    setShowProjectModal(false);
                    setProjectNom('');
                    setSelectedPackId(null);
                    setSelectedPalier(null);
                  }}
                >
                  <Text style={styles.cancelBtnText}>Annuler</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.confirmBtn,
                    (creating || ownedPacks.length === 0) && { opacity: 0.5 },
                  ]}
                  onPress={handleCreateProject}
                  disabled={creating || ownedPacks.length === 0}
                >
                  {creating ? (
                    <ActivityIndicator color={COLORS.white} size="small" />
                  ) : (
                    <Text style={styles.confirmBtnText}>Créer le projet</Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

        {/* ────────── MODAL CONFIRMATION RETRAIT ────────── */}
        <Modal
          visible={showWithdrawalModal}
          transparent
          animationType="fade"
          onRequestClose={() => setShowWithdrawalModal(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalCard}>
              <Ionicons
                name="checkmark-circle"
                size={56}
                color={COLORS.success}
                style={{ alignSelf: 'center', marginBottom: 12 }}
              />
              <Text style={styles.modalTitle}>Confirmer le retrait</Text>

              {withdrawalData && (
                <>
                  <View style={styles.withdrawalSummary}>
                    <Text style={styles.withdrawalSummaryLabel}>Gain à percevoir</Text>
                    <Text style={styles.withdrawalSummaryValue}>
                      {formatFcfa(withdrawalData.gain_fcfa)}
                    </Text>
                  </View>
                  {withdrawalData.unlocks_all && (
                    <View style={styles.withdrawalBonus}>
                      <Ionicons name="sparkles" size={18} color={COLORS.secondary} />
                      <Text style={styles.withdrawalBonusText}>
                        Toutes vos formations seront débloquées !
                      </Text>
                    </View>
                  )}
                  <Text style={styles.withdrawalWarning}>
                    ⚠️ Après confirmation, votre progression de parrainage sera réinitialisée et vous
                    serez redirigé(e) vers WhatsApp pour finaliser le retrait.
                  </Text>
                </>
              )}

              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={styles.cancelBtn}
                  onPress={() => setShowWithdrawalModal(false)}
                >
                  <Text style={styles.cancelBtnText}>Annuler</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.confirmBtn, { backgroundColor: COLORS.success }]}
                  onPress={handleConfirmAndOpenWhatsApp}
                >
                  <Ionicons name="logo-whatsapp" size={16} color={COLORS.white} />
                  <Text style={styles.confirmBtnText}>Confirmer & WhatsApp</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: SPACING.lg,
  },
  backButton: { padding: SPACING.xs },
  headerTitle: { fontSize: FONTS.sizes.xl, fontWeight: 'bold', color: COLORS.white },
  content: { flex: 1, padding: SPACING.lg },

  // Code card
  codeCard: {
    alignItems: 'center',
    paddingVertical: SPACING.xl,
    marginBottom: SPACING.lg,
  },
  codeLabel: { fontSize: FONTS.sizes.md, color: COLORS.gray500, marginBottom: SPACING.sm },
  codeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.gray100,
    borderRadius: RADIUS.xl,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.xl,
    marginBottom: SPACING.sm,
  },
  code: {
    fontSize: FONTS.sizes.xxxl ?? 28,
    fontWeight: 'bold',
    color: COLORS.primary,
    letterSpacing: 3,
    marginRight: SPACING.md,
    flex: 1,
    textAlign: 'center',
  },
  copyButton: { padding: SPACING.sm },
  referralLinkText: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.gray400,
    marginBottom: SPACING.md,
    paddingHorizontal: SPACING.md,
    textAlign: 'center',
  },
  shareButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.secondary,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.xl,
    borderRadius: RADIUS.full,
    gap: SPACING.sm,
  },
  shareText: { fontSize: FONTS.sizes.md, fontWeight: '600', color: COLORS.white },
  noCodePlaceholder: { alignItems: 'center', gap: SPACING.sm, paddingVertical: SPACING.md },
  noCodeText: { fontSize: FONTS.sizes.md, color: COLORS.gray400 },

  // Info banner
  infoBanner: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginBottom: SPACING.lg,
    backgroundColor: `${COLORS.warning}10`,
    borderWidth: 1,
    borderColor: `${COLORS.warning}40`,
  },
  infoBannerTitle: { fontSize: FONTS.sizes.md, fontWeight: '700', color: COLORS.warning },
  infoBannerText: { fontSize: FONTS.sizes.sm, color: COLORS.gray600, lineHeight: 18, marginTop: 2 },
  infoBannerLink: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '700',
    color: COLORS.primary,
    marginTop: SPACING.sm,
  },

  // KPIs
  kpiGrid: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  kpiCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    alignItems: 'center',
    ...SHADOWS.small,
  },
  kpiValue: {
    fontSize: FONTS.sizes.xxl,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  kpiLabel: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.gray500,
    textAlign: 'center',
    marginTop: 2,
  },

  // Goal card
  goalCard: { marginBottom: SPACING.lg },
  goalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  goalTitle: { fontSize: FONTS.sizes.lg, fontWeight: 'bold', color: COLORS.black },
  goalProject: { fontSize: FONTS.sizes.md, color: COLORS.gray600, marginBottom: 4 },
  goalPalier: { fontSize: FONTS.sizes.md, color: COLORS.gray600, marginBottom: 4 },
  goalGain: { fontSize: FONTS.sizes.md, color: COLORS.gray600, marginBottom: SPACING.md },
  bold: { fontWeight: 'bold', color: COLORS.black },
  progressSection: { marginBottom: SPACING.md },
  progressLabel: { fontSize: FONTS.sizes.sm, color: COLORS.gray500, marginBottom: SPACING.xs },
  progressBar: {
    height: 8,
    backgroundColor: COLORS.gray100,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.secondary,
    borderRadius: 4,
  },
  progressText: { fontSize: FONTS.sizes.xs, color: COLORS.gray500, marginTop: 4 },
  palierBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: `${COLORS.success}15`,
    padding: SPACING.sm,
    borderRadius: RADIUS.md,
    marginBottom: SPACING.md,
  },
  palierBadgeText: { fontSize: FONTS.sizes.md, fontWeight: '600', color: COLORS.success },
  withdrawalBtn: { borderRadius: RADIUS.lg, overflow: 'hidden', marginTop: SPACING.sm },
  withdrawalBtnGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.md,
    gap: SPACING.sm,
  },
  withdrawalBtnText: { color: COLORS.white, fontWeight: 'bold', fontSize: FONTS.sizes.md },

  // No goal
  noGoalCard: {
    alignItems: 'center',
    paddingVertical: SPACING.xl,
    marginBottom: SPACING.lg,
  },
  noGoalTitle: {
    fontSize: FONTS.sizes.lg,
    fontWeight: 'bold',
    color: COLORS.black,
    marginTop: SPACING.md,
    marginBottom: SPACING.sm,
  },
  noGoalText: {
    fontSize: FONTS.sizes.md,
    color: COLORS.gray500,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: SPACING.lg,
    paddingHorizontal: SPACING.md,
  },
  createGoalBtn: {
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.xl,
    borderRadius: RADIUS.lg,
  },
  createGoalBtnText: { color: COLORS.white, fontWeight: '700', fontSize: FONTS.sizes.md },

  // Paliers
  section: { marginBottom: SPACING.xl },
  sectionTitle: {
    fontSize: FONTS.sizes.lg,
    fontWeight: 'bold',
    color: COLORS.black,
    marginBottom: SPACING.md,
  },
  palierCard: { marginBottom: SPACING.sm },
  palierCardActive: { borderWidth: 2, borderColor: COLORS.primary },
  palierRow: { flexDirection: 'row', alignItems: 'center' },
  palierLevel: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  palierLevelText: { color: COLORS.white, fontWeight: 'bold', fontSize: FONTS.sizes.sm },
  palierInfo: { flex: 1 },
  palierDesc: { fontSize: FONTS.sizes.sm, color: COLORS.gray600 },
  palierGain: { fontSize: FONTS.sizes.lg, fontWeight: 'bold', color: COLORS.success },
  palierBonus: { fontSize: FONTS.sizes.xs, color: COLORS.secondary, fontStyle: 'italic' },

  // Parrain
  parrainCard: { marginBottom: SPACING.lg },
  parrainInfo: { flexDirection: 'row', alignItems: 'center' },
  parrainAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: COLORS.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  parrainInitials: { fontSize: FONTS.sizes.lg, fontWeight: 'bold', color: COLORS.white },
  parrainName: { fontSize: FONTS.sizes.lg, fontWeight: '600', color: COLORS.black },
  parrainCity: { fontSize: FONTS.sizes.sm, color: COLORS.gray500 },

  // Filleuls
  emptyCard: { alignItems: 'center', paddingVertical: SPACING.xxl },
  emptyText: { fontSize: FONTS.sizes.lg, color: COLORS.gray500, marginTop: SPACING.md },
  emptyHint: { fontSize: FONTS.sizes.sm, color: COLORS.gray400, marginTop: SPACING.xs },
  filleulCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  filleulAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  filleulInitials: { fontSize: FONTS.sizes.md, fontWeight: 'bold', color: COLORS.white },
  filleulInfo: { flex: 1 },
  filleulName: { fontSize: FONTS.sizes.md, fontWeight: '600', color: COLORS.black },
  filleulCity: { fontSize: FONTS.sizes.sm, color: COLORS.gray500 },
  filleulDate: { fontSize: FONTS.sizes.xs, color: COLORS.gray400 },
  packBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: RADIUS.md,
  },
  packBadgeText: { fontSize: FONTS.sizes.xs, fontWeight: '600' },

  // Info
  infoCard: {
    backgroundColor: `${COLORS.secondary}10`,
    borderWidth: 1,
    borderColor: `${COLORS.secondary}30`,
    marginBottom: SPACING.xl,
  },
  infoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
    gap: SPACING.sm,
  },
  infoTitle: { fontSize: FONTS.sizes.lg, fontWeight: 'bold', color: COLORS.secondary },
  infoText: { fontSize: FONTS.sizes.md, color: COLORS.gray600, lineHeight: 24 },

  // Modals
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: SPACING.xl,
    paddingBottom: 36,
    maxHeight: '90%',
  },
  modalDragBar: {
    width: 40,
    height: 4,
    backgroundColor: COLORS.gray200,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: SPACING.lg,
  },
  modalTitle: {
    fontSize: FONTS.sizes.xl,
    fontWeight: 'bold',
    color: COLORS.black,
    marginBottom: SPACING.lg,
    textAlign: 'center',
  },
  fieldLabel: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
    color: COLORS.gray600,
    marginBottom: SPACING.xs,
    marginTop: SPACING.md,
  },
  textInput: {
    backgroundColor: COLORS.gray100,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    fontSize: FONTS.sizes.md,
    color: COLORS.black,
    borderWidth: 1.5,
    borderColor: COLORS.gray200,
  },
  noPacksWarning: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    backgroundColor: `${COLORS.warning}15`,
    padding: SPACING.md,
    borderRadius: RADIUS.lg,
    marginBottom: SPACING.sm,
  },
  noPacksWarningText: { fontSize: FONTS.sizes.sm, color: COLORS.warning, flex: 1 },
  packOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: SPACING.md,
    borderRadius: RADIUS.lg,
    borderWidth: 1.5,
    borderColor: COLORS.gray200,
    marginBottom: SPACING.sm,
    backgroundColor: COLORS.white,
  },
  packOptionActive: {
    borderColor: COLORS.primary,
    backgroundColor: `${COLORS.primary}08`,
  },
  packOptionText: { fontSize: FONTS.sizes.md, color: COLORS.gray700, flex: 1 },
  paliersGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  palierBtn: {
    width: '47%',
    padding: SPACING.md,
    borderRadius: RADIUS.lg,
    borderWidth: 1.5,
    borderColor: COLORS.gray200,
    alignItems: 'center',
    backgroundColor: COLORS.white,
  },
  palierBtnActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  palierBtnLevel: {
    fontSize: FONTS.sizes.md,
    fontWeight: '700',
    color: COLORS.gray700,
  },
  palierBtnGain: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.gray500,
    marginTop: 2,
  },
  modalActions: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginTop: SPACING.xl,
  },
  cancelBtn: {
    flex: 1,
    padding: SPACING.md,
    borderRadius: RADIUS.lg,
    borderWidth: 1.5,
    borderColor: COLORS.gray200,
    alignItems: 'center',
  },
  cancelBtnText: { fontSize: FONTS.sizes.md, fontWeight: '600', color: COLORS.gray600 },
  confirmBtn: {
    flex: 1,
    flexDirection: 'row',
    padding: SPACING.md,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  confirmBtnText: { fontSize: FONTS.sizes.md, fontWeight: '700', color: COLORS.white },

  // Withdrawal modal
  withdrawalSummary: {
    backgroundColor: `${COLORS.success}10`,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  withdrawalSummaryLabel: { fontSize: FONTS.sizes.sm, color: COLORS.gray500 },
  withdrawalSummaryValue: {
    fontSize: FONTS.sizes.xxl,
    fontWeight: 'bold',
    color: COLORS.success,
    marginTop: 4,
  },
  withdrawalBonus: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    backgroundColor: `${COLORS.secondary}15`,
    padding: SPACING.md,
    borderRadius: RADIUS.lg,
    marginBottom: SPACING.md,
  },
  withdrawalBonusText: { fontSize: FONTS.sizes.sm, color: COLORS.secondary, fontWeight: '600' },
  withdrawalWarning: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.gray500,
    textAlign: 'center',
    marginBottom: SPACING.lg,
    lineHeight: 20,
  },
});