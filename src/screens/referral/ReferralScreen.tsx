// screens/referral/ReferralScreen.tsx
// Identité visuelle cohérente : bleu profond & blanc · palette OTP

import React, { useEffect, useState } from 'react';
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
  StatusBar,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { useReferralStore, PalierInfo } from '../../store/referralStore';
import { useCourseStore } from '../../store/courseStore';
import { useAuthStore } from '../../store/authStore';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

const { width: W, height: H } = Dimensions.get('window');

interface ReferralScreenProps {
  navigation: any;
}

const PALIER_GAINS: Record<number, string> = {
  2: '50 000 FCFA',
  3: '100 000 FCFA',
  4: '500 000 FCFA',
  5: '3 000 000 FCFA',
};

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

  const [projectNom, setProjectNom]         = useState('');
  const [selectedPackId, setSelectedPackId] = useState<number | null>(null);
  const [selectedPalier, setSelectedPalier] = useState<number | null>(null);
  const [creating, setCreating]             = useState(false);
  const [requesting, setRequesting]         = useState(false);
  const [projectNomFocused, setProjectNomFocused] = useState(false);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    await Promise.all([
      fetchMyCode(), fetchStats(), fetchHistory(), fetchMyParrain(), fetchMyPacks(),
    ]);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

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
      const link    = displayLink || displayCode;
      const message = shareMessage ||
        `Inscrit toi a Elite 2.0 et beneficie jusqu'a 3 Millions de subvention a la fin de ta formation ${link}`;
      await Share.share({ message });
    } catch (error) { console.log('Share error:', error); }
  };

  const handleCreateProject = async () => {
    if (!projectNom.trim())  { Alert.alert('Champ manquant', 'Veuillez saisir un nom de projet.');   return; }
    if (!selectedPackId)     { Alert.alert('Champ manquant', 'Veuillez sélectionner une formation.'); return; }
    if (!selectedPalier)     { Alert.alert('Champ manquant', 'Veuillez choisir un palier.');          return; }
    setCreating(true);
    try {
      await createProject(projectNom.trim(), selectedPackId, selectedPalier);
      setShowProjectModal(false);
      setProjectNom(''); setSelectedPackId(null); setSelectedPalier(null);
      Alert.alert('🎯 Projet créé !', 'Votre projet de parrainage est lancé. Partagez votre lien pour commencer !');
    } catch (error: any) {
      Alert.alert('Erreur', error.response?.data?.message || 'Erreur lors de la création du projet.');
    } finally { setCreating(false); }
  };

  const handleRequestWithdrawal = async () => {
    setRequesting(true);
    try {
      const result = await requestWithdrawal();
      setWithdrawalData(result.data);
      setShowWithdrawalModal(true);
    } catch (error: any) {
      Alert.alert('Impossible', error.response?.data?.message || 'Conditions non remplies pour le retrait.');
    } finally { setRequesting(false); }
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
  const ownedPacks = myPacks.filter(up => up.statut === 'actif' && up.pack);

  const DEFAULT_PALIERS = [
    { palier: 2, description: '5 filleuls × 5 filleuls (25 au total)', gain_fcfa: 50000,   unlocks_all: false },
    { palier: 3, description: 'Profondeur 3 complète (125 personnes)', gain_fcfa: 100000,  unlocks_all: false },
    { palier: 4, description: 'Profondeur 4 (625 personnes)',          gain_fcfa: 500000,  unlocks_all: true  },
    { palier: 5, description: 'Profondeur 5 (3 125 personnes)',        gain_fcfa: 3000000, unlocks_all: true  },
  ];
  const paliersDisplay = paliersInfo.length > 0 ? paliersInfo : DEFAULT_PALIERS;

  return (
    <SafeAreaProvider>
      <SafeAreaView style={s.root}>
        <StatusBar barStyle="light-content" />

        {/* ── FOND bleu profond ── */}
        <LinearGradient
          colors={['#040D24', '#0A1535', '#0D2060', '#1A3A8F']}
          start={{ x: 0.5, y: 1 }}
          end={{ x: 0.5, y: 0 }}
          style={StyleSheet.absoluteFill}
        />
        <View style={s.diagLeft} />
        <View style={s.diagRight} />
        <View style={s.centerGlow} />

        
        {/* ── HEADER ── */}
        <View style={s.header}>
          <TouchableOpacity style={s.backBtn} onPress={() => navigation.goBack()}>
            <View style={s.backCircle}>
              <Ionicons name="arrow-back" size={19} color="#FFFFFF" />
            </View>
          </TouchableOpacity>

          <View style={s.africaWrap} pointerEvents="none">
            {AFRICA_DOTS.map(([col, row], i) => (
              <View key={i} style={[s.africaDot, { left: col * 10 + 10, top: row * 9 }]} />
            ))}
          </View>

          <View style={s.headerContent}>
            <View style={s.logoRing}>
              <LinearGradient colors={['#1A3A8F', '#2E6CB8', '#4A90D9']} style={s.logoCircle}>
                <Ionicons name="people-outline" size={32} color="#FFFFFF" />
              </LinearGradient>
            </View>
            <Text style={s.headerTitle}>Parrainage</Text>
            <Text style={s.headerSub}>Invitez et gagnez jusqu'à 3M FCFA</Text>
            <View style={s.statPill}>
              <Ionicons name="people-outline" size={13} color="#4A90D9" />
              <Text style={s.statPillText}>{directFilleuls} filleul{directFilleuls !== 1 ? 's' : ''} direct{directFilleuls !== 1 ? 's' : ''}</Text>
            </View>
          </View>
        </View>

        {/* ── Liseré ── */}
        <View style={s.cardLine} />

        {/* ── CARTE BLANCHE ── */}
        <ScrollView
          style={s.card}
          contentContainerStyle={s.cardContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#2E6CB8']} tintColor="#2E6CB8" />
          }
        >

          {/* ── Code & Lien ── */}
          <View style={s.codeBlock}>
            <Text style={s.hint}>
              Votre code <Text style={s.hintBold}>d'invitation</Text>
            </Text>

            {displayCode ? (
              <>
                <TouchableOpacity style={s.codeBox} onPress={handleCopy} activeOpacity={0.85}>
                  <Text style={s.codeText}>{displayCode}</Text>
                  <View style={s.copyBadge}>
                    <Ionicons
                      name={copied ? 'checkmark-circle' : 'copy-outline'}
                      size={18}
                      color={copied ? '#1A6B3C' : '#2E6CB8'}
                    />
                    <Text style={[s.copyBadgeText, copied && { color: '#1A6B3C' }]}>
                      {copied ? 'Copié !' : 'Copier'}
                    </Text>
                  </View>
                </TouchableOpacity>

                {displayLink ? (
                  <Text style={s.linkText} numberOfLines={2}>{displayLink}</Text>
                ) : null}

                <TouchableOpacity style={s.shareBtn} onPress={handleShare} activeOpacity={0.8}>
                  <Ionicons name="share-social-outline" size={18} color="#FFFFFF" />
                  <Text style={s.shareBtnText}>Partager mon invitation</Text>
                </TouchableOpacity>
              </>
            ) : (
              <View style={s.loadingCode}>
                <ActivityIndicator color="#2E6CB8" />
                <Text style={s.loadingCodeText}>Chargement du code…</Text>
              </View>
            )}
          </View>

          <View style={s.sep} />

          {/* ── Bandeau "Pack requis" ── */}
          {requiresPack && (
            <View style={s.warningBanner}>
              <View style={s.warningBannerIcon}>
                <Ionicons name="lock-closed-outline" size={17} color="#C0730A" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={s.warningBannerTitle}>Parrainage verrouillé</Text>
                <Text style={s.warningBannerText}>
                  Achetez au moins une formation pour créer un projet et encaisser vos gains. Votre code reste valide.
                </Text>
                
              </View>
            </View>
          )}

          {/* ── KPIs ── */}
          <View style={s.kpiRow}>
            {[
              { value: directFilleuls,         label: 'Filleuls directs', color: '#1A3A8F' },
              { value: directFilleulsWithPack, label: 'Ont acheté',       color: '#1A6B3C' },
              { value: treeDepth,              label: 'Profondeur',       color: '#6B1A8F' },
            ].map((kpi, i) => (
              <View key={i} style={s.kpiCard}>
                <Text style={[s.kpiValue, { color: kpi.color }]}>{kpi.value}</Text>
                <Text style={s.kpiLabel}>{kpi.label}</Text>
              </View>
            ))}
          </View>

          <View style={s.sep} />

          {/* ── Objectif actif ── */}
          {activeGoal ? (
            <View style={s.goalBlock}>
              <View style={s.goalHeader}>
                <View style={s.goalIconWrap}>
                  <Ionicons name="trophy-outline" size={22} color="#C0730A" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={s.goalTitle}>Objectif actif</Text>
                  <Text style={s.goalProject}>{activeGoal.project.nom}</Text>
                </View>
                <View style={s.goalPalierBadge}>
                  <Text style={s.goalPalierBadgeText}>Niv. {activeGoal.palier_cible}</Text>
                </View>
              </View>

              <View style={s.goalDetailsRow}>
                <View style={s.goalDetail}>
                  <Text style={s.goalDetailLabel}>Gain visé</Text>
                  <Text style={s.goalDetailValue}>{formatFcfa(activeGoal.gain_fcfa)}</Text>
                </View>
                <View style={s.goalDetailDivider} />
                <View style={s.goalDetail}>
                  <Text style={s.goalDetailLabel}>Palier cible</Text>
                  <Text style={s.goalDetailValue}>Niveau {activeGoal.palier_cible}</Text>
                </View>
              </View>

              {/* Barre de progression */}
              <View style={s.progressSection}>
                <View style={s.progressLabelRow}>
                  <Text style={s.progressLabel}>Progression de l'arbre</Text>
                  <Text style={s.progressPct}>
                    {Math.min(100, Math.round((treeDepth / activeGoal.palier_cible) * 100))}%
                  </Text>
                </View>
                <View style={s.progressBarBg}>
                  <LinearGradient
                    colors={['#2E6CB8', '#4A90D9']}
                    start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                    style={[
                      s.progressBarFill,
                      { width: `${Math.min(100, Math.round((treeDepth / activeGoal.palier_cible) * 100))}%` },
                    ]}
                  />
                </View>
                <Text style={s.progressSub}>
                  Profondeur {treeDepth} / {activeGoal.palier_cible}
                </Text>
              </View>

              {palierAtteint && (
                <View style={s.palierReachedBadge}>
                  <Ionicons name="checkmark-circle" size={18} color="#1A6B3C" />
                  <Text style={s.palierReachedText}>Palier atteint ! 🎉</Text>
                </View>
              )}

              {canRequestWithdrawal && (
                <TouchableOpacity
                  style={[s.withdrawBtn, requesting && { opacity: 0.6 }]}
                  onPress={handleRequestWithdrawal}
                  disabled={requesting}
                  activeOpacity={0.8}
                >
                  <LinearGradient
                    colors={['#1A6B3C', '#10B981']}
                    start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                    style={s.withdrawBtnGradient}
                  >
                    {requesting ? (
                      <ActivityIndicator color="#FFFFFF" size="small" />
                    ) : (
                      <>
                        <Ionicons name="logo-whatsapp" size={20} color="#FFFFFF" />
                        <Text style={s.withdrawBtnText}>Demander mon retrait</Text>
                      </>
                    )}
                  </LinearGradient>
                </TouchableOpacity>
              )}
            </View>
          ) : (
            /* ── Créer un projet ── */
            <View style={s.noGoalBlock}>
              <View style={s.noGoalIconWrap}>
                <Ionicons name="flag-outline" size={32} color="#2E6CB8" />
              </View>
              <Text style={s.noGoalTitle}>Démarrez votre parrainage</Text>
              <Text style={s.noGoalText}>
                Choisissez un palier et liez-le à une formation pour commencer à gagner.
              </Text>
              <TouchableOpacity
                style={[s.createGoalBtn, requiresPack && s.createGoalBtnLocked]}
                onPress={requiresPack ? () => navigation.navigate('Packs') : () => setShowProjectModal(true)}
                activeOpacity={0.8}
              >
                <Ionicons
                  name={requiresPack ? 'cart-outline' : 'add-circle-outline'}
                  size={18}
                  color="#FFFFFF"
                />
                <Text style={s.createGoalBtnText}>
                  {requiresPack ? 'Acheter une formation d\'abord' : 'Créer mon projet'}
                </Text>
              </TouchableOpacity>
            </View>
          )}

          <View style={s.sep} />

          {/* ── Paliers ── */}
          <Text style={s.sectionTitle}>Les paliers de gain</Text>
          {paliersDisplay.map((p: any) => {
            const isActive = activeGoal?.palier_cible === p.palier;
            return (
              <View key={p.palier} style={[s.palierRow, isActive && s.palierRowActive]}>
                <View style={[s.palierBadge, isActive && s.palierBadgeActive]}>
                  <Text style={[s.palierBadgeText, isActive && { color: '#FFFFFF' }]}>
                    N.{p.palier}
                  </Text>
                </View>
                <View style={s.palierInfo}>
                  <Text style={s.palierDesc}>{p.description}</Text>
                  <Text style={s.palierGain}>{formatFcfa(p.gain_fcfa)}</Text>
                  {p.unlocks_all && (
                    <Text style={s.palierBonus}>✨ + Toutes formations débloquées</Text>
                  )}
                </View>
                {isActive && (
                  <View style={s.palierActiveDot}>
                    <Ionicons name="checkmark" size={12} color="#FFFFFF" />
                  </View>
                )}
              </View>
            );
          })}

          <View style={s.sep} />

          {/* ── Parrain ── */}
          {parrain && (
            <>
              <Text style={s.sectionTitle}>Mon Inviteur</Text>
              <View style={s.parrainCard}>
                <View style={s.parrainAvatar}>
                  <Text style={s.parrainInitials}>
                    {(parrain.prenom ?? '?').charAt(0)}{(parrain.nom ?? '').charAt(0)}
                  </Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={s.parrainName}>{parrain.prenom} {parrain.nom}</Text>
                  <Text style={s.parrainCity}>{parrain.ville}</Text>
                </View>
                <View style={s.parrainVerified}>
                  <Ionicons name="checkmark" size={13} color="#FFFFFF" />
                </View>
              </View>
              <View style={s.sep} />
            </>
          )}

          {/* ── Filleuls ── */}
          <Text style={s.sectionTitle}>Mes filleuls directs ({directFilleuls})</Text>
          {isLoading && history.length === 0 ? (
            <View style={s.loadingWrap}>
              <ActivityIndicator color="#2E6CB8" />
            </View>
          ) : history.length === 0 ? (
            <View style={s.emptyWrap}>
              <View style={s.emptyIconWrap}>
                <Ionicons name="people-outline" size={28} color="#A0B8D8" />
              </View>
              <Text style={s.emptyTitle}>Aucun filleul pour le moment</Text>
              <Text style={s.emptySub}>Partagez votre lien pour inviter des amis !</Text>
            </View>
          ) : (
            history.map((item, index) => (
              <View key={index} style={[s.filleulRow, index > 0 && s.filleulRowBorder]}>
                <View style={s.filleulAvatar}>
                  <Text style={s.filleulInitials}>
                    {(item.filleul.prenom ?? '?').charAt(0)}{(item.filleul.nom ?? '').charAt(0)}
                  </Text>
                </View>
                <View style={s.filleulInfo}>
                  <Text style={s.filleulName}>{item.filleul.prenom} {item.filleul.nom}</Text>
                  <Text style={s.filleulCity}>{item.filleul.ville}</Text>
                  <Text style={s.filleulDate}>
                    {new Date(item.date_inscription).toLocaleDateString('fr-FR')}
                  </Text>
                </View>
                <View style={[
                  s.packStatusBadge,
                  item.has_purchased_pack ? s.packStatusBought : s.packStatusPending,
                ]}>
                  <Ionicons
                    name={item.has_purchased_pack ? 'checkmark-circle' : 'time-outline'}
                    size={13}
                    color={item.has_purchased_pack ? '#1A6B3C' : '#7FA5D0'}
                  />
                  <Text style={[
                    s.packStatusText,
                    { color: item.has_purchased_pack ? '#1A6B3C' : '#7FA5D0' },
                  ]}>
                    {item.has_purchased_pack ? 'Pack acheté' : 'En attente'}
                  </Text>
                </View>
              </View>
            ))
          )}

          <View style={s.sep} />

          {/* ── Comment ça marche ── */}
          <View style={s.howItWorks}>
            <View style={s.howItWorksHeader}>
              <View style={s.howItWorksIcon}>
                <Ionicons name="gift-outline" size={18} color="#2E6CB8" />
              </View>
              <Text style={s.howItWorksTitle}>Comment ça marche ?</Text>
            </View>
            {[
              'Achetez au moins une formation (10 000 FCFA)',
              'Créez un projet et choisissez votre palier cible',
              'Partagez votre lien d\'invitation',
              'Chaque filleul doit acheter un pack pour compter',
              'Atteignez votre palier + 100% de votre formation',
              'Demandez votre retrait via WhatsApp !',
            ].map((step, i) => (
              <View key={i} style={s.howStep}>
                <View style={s.howStepNum}>
                  <Text style={s.howStepNumText}>{i + 1}</Text>
                </View>
                <Text style={s.howStepText}>{step}</Text>
              </View>
            ))}
            <View style={s.howWarning}>
              <Ionicons name="warning-outline" size={15} color="#C0730A" />
              <Text style={s.howWarningText}>
                Max 5 filleuls directs. L'arbre se remplit niveau par niveau.
              </Text>
            </View>
          </View>

          <View style={{ height: 40 }} />
        </ScrollView>

        {/* ────────── MODAL CRÉATION PROJET ────────── */}
        <Modal
          visible={showProjectModal}
          transparent
          animationType="slide"
          onRequestClose={() => setShowProjectModal(false)}
        >
          <View style={s.modalOverlay}>
            <View style={s.modalSheet}>
              <View style={s.modalDragBar} />

              <View style={s.modalTitleRow}>
                <View style={s.modalTitleIcon}>
                  <Ionicons name="flag-outline" size={19} color="#2E6CB8" />
                </View>
                <Text style={s.modalTitle}>Créer mon projet</Text>
              </View>

              <View style={s.modalCardLine} />

              <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">

                {/* Nom */}
                <Text style={s.fieldLabel}>Nom du projet *</Text>
                <View style={[
                  s.fieldInput,
                  projectNomFocused && !projectNom && s.fieldInputFocused,
                  !!projectNom && s.fieldInputFilled,
                ]}>
                  <Ionicons name="pencil-outline" size={17} color={!!projectNom ? '#1A3A8F' : projectNomFocused ? '#F5A623' : '#A0B8D8'} />
                  <TextInput
                    style={s.fieldTextInput}
                    value={projectNom}
                    onChangeText={setProjectNom}
                    placeholder="Ex: Mon projet audiovisuel"
                    placeholderTextColor="#A0B8D8"
                    onFocus={() => setProjectNomFocused(true)}
                    onBlur={() => setProjectNomFocused(false)}
                  />
                </View>

                {/* Formation */}
                <Text style={s.fieldLabel}>Formation liée (déjà achetée) *</Text>
                {ownedPacks.length === 0 ? (
                  <View style={s.noPackWarn}>
                    <Ionicons name="alert-circle-outline" size={17} color="#C0730A" />
                    <Text style={s.noPackWarnText}>Vous devez d'abord acheter une formation.</Text>
                  </View>
                ) : (
                  <ScrollView style={{ maxHeight: 140 }} nestedScrollEnabled showsVerticalScrollIndicator={false}>
                    {ownedPacks.map((up) => {
                      const active = selectedPackId === up.pack.id;
                      return (
                        <TouchableOpacity
                          key={up.pack.id}
                          style={[s.packOption, active && s.packOptionActive]}
                          onPress={() => setSelectedPackId(up.pack.id)}
                          activeOpacity={0.8}
                        >
                          <Text style={[s.packOptionText, active && s.packOptionTextActive]}>
                            {up.pack.nom}
                          </Text>
                          {active && <Ionicons name="checkmark-circle" size={18} color="#1A3A8F" />}
                        </TouchableOpacity>
                      );
                    })}
                  </ScrollView>
                )}

                {/* Palier */}
                <Text style={s.fieldLabel}>Palier à atteindre *</Text>
                <View style={s.paliersGrid}>
                  {([2, 3, 4, 5] as const).map((p) => {
                    const active = selectedPalier === p;
                    return (
                      <TouchableOpacity
                        key={p}
                        style={[s.palierBtn, active && s.palierBtnActive]}
                        onPress={() => setSelectedPalier(p)}
                        activeOpacity={0.8}
                      >
                        <Text style={[s.palierBtnLevel, active && { color: '#FFFFFF' }]}>
                          Niveau {p}
                        </Text>
                        <Text style={[s.palierBtnGain, active && { color: 'rgba(255,255,255,0.80)' }]}>
                          {PALIER_GAINS[p]}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                {/* Actions */}
                <View style={s.modalActions}>
                  <TouchableOpacity
                    style={s.modalCancelBtn}
                    onPress={() => {
                      setShowProjectModal(false);
                      setProjectNom(''); setSelectedPackId(null); setSelectedPalier(null);
                    }}
                  >
                    <Text style={s.modalCancelBtnText}>Annuler</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[s.modalConfirmBtn, (creating || ownedPacks.length === 0) && { opacity: 0.5 }]}
                    onPress={handleCreateProject}
                    disabled={creating || ownedPacks.length === 0}
                    activeOpacity={0.8}
                  >
                    {creating ? (
                      <ActivityIndicator color="#FFFFFF" size="small" />
                    ) : (
                      <>
                        <Ionicons name="checkmark-circle-outline" size={17} color="#FFFFFF" />
                        <Text style={s.modalConfirmBtnText}>Créer le projet</Text>
                      </>
                    )}
                  </TouchableOpacity>
                </View>

              </ScrollView>
            </View>
          </View>
        </Modal>

        {/* ────────── MODAL RETRAIT ────────── */}
        <Modal
          visible={showWithdrawalModal}
          transparent
          animationType="fade"
          onRequestClose={() => setShowWithdrawalModal(false)}
        >
          <View style={s.modalOverlay}>
            <View style={s.modalSheet}>
              <View style={s.modalDragBar} />

              <View style={s.withdrawalSuccessIcon}>
                <LinearGradient colors={['#1A6B3C', '#10B981']} style={s.withdrawalSuccessGradient}>
                  <Ionicons name="checkmark-circle-outline" size={36} color="#FFFFFF" />
                </LinearGradient>
              </View>

              <Text style={s.modalTitle}>Confirmer le retrait</Text>

              {withdrawalData && (
                <>
                  <View style={s.withdrawalAmountBox}>
                    <Text style={s.withdrawalAmountLabel}>Gain à percevoir</Text>
                    <Text style={s.withdrawalAmountValue}>{formatFcfa(withdrawalData.gain_fcfa)}</Text>
                  </View>

                  {withdrawalData.unlocks_all && (
                    <View style={s.withdrawalBonusBox}>
                      <Ionicons name="sparkles" size={17} color="#6B1A8F" />
                      <Text style={s.withdrawalBonusText}>Toutes vos formations seront débloquées !</Text>
                    </View>
                  )}

                  <View style={s.withdrawalWarningBox}>
                    <Ionicons name="warning-outline" size={16} color="#C0730A" />
                    <Text style={s.withdrawalWarningText}>
                      Après confirmation, votre progression sera réinitialisée et vous serez redirigé(e) vers WhatsApp.
                    </Text>
                  </View>
                </>
              )}

              <View style={s.modalActions}>
                <TouchableOpacity style={s.modalCancelBtn} onPress={() => setShowWithdrawalModal(false)}>
                  <Text style={s.modalCancelBtnText}>Annuler</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[s.modalConfirmBtn, { backgroundColor: '#1A6B3C' }]}
                  onPress={handleConfirmAndOpenWhatsApp}
                  activeOpacity={0.8}
                >
                  <Ionicons name="logo-whatsapp" size={17} color="#FFFFFF" />
                  <Text style={s.modalConfirmBtnText}>Confirmer & WhatsApp</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

      </SafeAreaView>
    </SafeAreaProvider>
  );
};

// ─────────────────────────────────────────────────────────────────
//  STYLES
// ─────────────────────────────────────────────────────────────────
const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#040D24' },

  diagLeft: {
    position: 'absolute', top: 0, left: -80, width: W * 0.55, height: H * 0.55,
    backgroundColor: 'rgba(46,108,184,0.12)',
    transform: [{ skewX: '18deg' }], zIndex: 0,
  },
  diagRight: {
    position: 'absolute', top: 0, right: -80, width: W * 0.55, height: H * 0.55,
    backgroundColor: 'rgba(46,108,184,0.12)',
    transform: [{ skewX: '-18deg' }], zIndex: 0,
  },
  centerGlow: {
    position: 'absolute', top: H * 0.04, left: W / 2 - 110, width: 220, height: 200,
    borderRadius: 120, backgroundColor: 'rgba(74,144,217,0.08)', zIndex: 0,
  },

  /* Header */
  header: {
    paddingTop: 1, paddingBottom: 1,
    alignItems: 'center', position: 'relative', zIndex: 1,
  },
  backBtn:    { position: 'absolute', top: 52, left: 16, zIndex: 20 },
  backCircle: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.10)',
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.18)',
  },
  africaWrap: {
    position: 'absolute', top: 50, left: W / 2 - 55,
    width: 110, height: 100, opacity: 0.06, zIndex: 0,
  },
  africaDot: {
    position: 'absolute', width: 4, height: 4,
    borderRadius: 2, backgroundColor: '#FFFFFF',
  },
  headerContent: { alignItems: 'center', zIndex: 1 },
  logoRing: {
    width: 78, height: 78, borderRadius: 39,
    backgroundColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 12, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.14)',
  },
  logoCircle: {
    width: 60, height: 60, borderRadius: 30,
    alignItems: 'center', justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 22, fontWeight: '800', color: '#FFFFFF', letterSpacing: 0.3, marginBottom: 3,
  },
  headerSub: { fontSize: 13, color: 'rgba(255,255,255,0.45)', marginBottom: 10 },
  statPill: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: 'rgba(255,255,255,0.09)',
    paddingHorizontal: 14, paddingVertical: 6,
    borderRadius: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.14)',
  },
  statPillText: { fontSize: 13, fontWeight: '600', color: 'rgba(255,255,255,0.80)', letterSpacing: 0.2 },

  /* Liseré + carte */
  cardLine: {
    height: 3, backgroundColor: '#2E6CB8',
    shadowColor: '#4A90D9', shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.70, shadowRadius: 8, elevation: 6, zIndex: 2,
  },
  card: { flex: 1, backgroundColor: '#FFFFFF', zIndex: 2 },
  cardContent: { paddingHorizontal: 22, paddingTop: 26, paddingBottom: 20 },

  /* Séparateur */
  sep: { height: 1, backgroundColor: '#EBF2FF', marginVertical: 20 },

  /* Instruction */
  hint: { fontSize: 14, color: '#4A6FA8', marginBottom: 14 },
  hintBold: { fontWeight: '800', color: '#1A3A8F' },

  /* ── Code block ── */
  codeBlock: { width: '100%' },
  codeBox: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: '#EBF2FF', borderRadius: 16,
    paddingVertical: 16, paddingHorizontal: 20,
    borderWidth: 1.5, borderColor: '#D4E3F5',
    marginBottom: 10,
  },
  codeText: { fontSize: 24, fontWeight: '800', color: '#0A1535', letterSpacing: 4 },
  copyBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: '#FFFFFF', borderRadius: 20,
    paddingVertical: 6, paddingHorizontal: 12,
    borderWidth: 1.5, borderColor: '#D4E3F5',
  },
  copyBadgeText: { fontSize: 12, fontWeight: '700', color: '#2E6CB8' },
  linkText: {
    fontSize: 11, color: '#A0B8D8', textAlign: 'center',
    marginBottom: 14, paddingHorizontal: 4,
  },
  shareBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    backgroundColor: '#1A3A8F', borderRadius: 14,
    paddingVertical: 14, paddingHorizontal: 20,
    shadowColor: '#1A3A8F', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.30, shadowRadius: 10, elevation: 6,
  },
  shareBtnText: { fontSize: 15, fontWeight: '700', color: '#FFFFFF' },
  loadingCode: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 16 },
  loadingCodeText: { fontSize: 14, color: '#7FA5D0' },

  /* ── Warning banner ── */
  warningBanner: {
    flexDirection: 'row', gap: 12,
    backgroundColor: 'rgba(192,115,10,0.08)',
    borderRadius: 14, padding: 14,
    borderWidth: 1.5, borderColor: 'rgba(192,115,10,0.25)',
    marginBottom: 20,
  },
  warningBannerIcon: {
    width: 34, height: 34, borderRadius: 17,
    backgroundColor: 'rgba(192,115,10,0.12)',
    alignItems: 'center', justifyContent: 'center',
    alignSelf: 'flex-start', marginTop: 2,
  },
  warningBannerTitle: { fontSize: 13, fontWeight: '800', color: '#C0730A', marginBottom: 4 },
  warningBannerText:  { fontSize: 12, color: '#7A5518', lineHeight: 17, marginBottom: 8 },
  warningBannerLink: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  warningBannerLinkText: { fontSize: 13, fontWeight: '700', color: '#2E6CB8' },

  /* ── KPIs ── */
  kpiRow: { flexDirection: 'row', gap: 10 },
  kpiCard: {
    flex: 1, backgroundColor: '#F8FAFF',
    borderRadius: 14, padding: 14, alignItems: 'center',
    borderWidth: 1.5, borderColor: '#D4E3F5',
  },
  kpiValue: { fontSize: 26, fontWeight: '800', marginBottom: 4 },
  kpiLabel: { fontSize: 11, color: '#7FA5D0', textAlign: 'center', fontWeight: '600' },

  /* ── Goal block ── */
  goalBlock: {
    backgroundColor: '#F8FAFF', borderRadius: 18, padding: 18,
    borderWidth: 1.5, borderColor: '#D4E3F5',
  },
  goalHeader: {
    flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16,
  },
  goalIconWrap: {
    width: 42, height: 42, borderRadius: 21,
    backgroundColor: 'rgba(192,115,10,0.10)',
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5, borderColor: 'rgba(192,115,10,0.20)',
  },
  goalTitle:   { fontSize: 15, fontWeight: '800', color: '#0A1535' },
  goalProject: { fontSize: 12, color: '#7FA5D0', marginTop: 2 },
  goalPalierBadge: {
    backgroundColor: '#1A3A8F', borderRadius: 10,
    paddingVertical: 4, paddingHorizontal: 10,
  },
  goalPalierBadgeText: { fontSize: 12, fontWeight: '800', color: '#FFFFFF' },

  goalDetailsRow: {
    flexDirection: 'row', marginBottom: 18,
    backgroundColor: '#EBF2FF', borderRadius: 12,
    borderWidth: 1, borderColor: '#D4E3F5',
    overflow: 'hidden',
  },
  goalDetail: { flex: 1, alignItems: 'center', paddingVertical: 12 },
  goalDetailLabel: { fontSize: 11, color: '#7FA5D0', marginBottom: 4 },
  goalDetailValue: { fontSize: 14, fontWeight: '800', color: '#0A1535' },
  goalDetailDivider: { width: 1, backgroundColor: '#D4E3F5' },

  progressSection: { marginBottom: 14 },
  progressLabelRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  progressLabel: { fontSize: 12, color: '#7FA5D0' },
  progressPct:   { fontSize: 12, fontWeight: '800', color: '#1A3A8F' },
  progressBarBg: {
    height: 8, backgroundColor: '#D4E3F5', borderRadius: 4, overflow: 'hidden',
  },
  progressBarFill: { height: '100%', borderRadius: 4 },
  progressSub: { fontSize: 11, color: '#A0B8D8', marginTop: 6 },

  palierReachedBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 7,
    backgroundColor: 'rgba(26,107,60,0.10)',
    borderRadius: 10, padding: 10, marginBottom: 12,
    borderWidth: 1, borderColor: 'rgba(26,107,60,0.20)',
  },
  palierReachedText: { fontSize: 13, fontWeight: '700', color: '#1A6B3C' },

  withdrawBtn: { borderRadius: 14, overflow: 'hidden', marginTop: 4 },
  withdrawBtnGradient: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    paddingVertical: 14, gap: 8,
  },
  withdrawBtnText: { fontSize: 15, fontWeight: '700', color: '#FFFFFF' },

  /* ── No goal ── */
  noGoalBlock: {
    alignItems: 'center', paddingVertical: 24,
    backgroundColor: '#F8FAFF', borderRadius: 18,
    borderWidth: 1.5, borderColor: '#D4E3F5',
  },
  noGoalIconWrap: {
    width: 68, height: 68, borderRadius: 34,
    backgroundColor: '#EBF2FF',
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5, borderColor: '#D4E3F5',
    marginBottom: 14,
  },
  noGoalTitle: { fontSize: 16, fontWeight: '800', color: '#0A1535', marginBottom: 8 },
  noGoalText: {
    fontSize: 13, color: '#7FA5D0', textAlign: 'center',
    lineHeight: 19, marginBottom: 20, paddingHorizontal: 20,
  },
  createGoalBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 7,
    backgroundColor: '#1A3A8F', borderRadius: 14,
    paddingVertical: 13, paddingHorizontal: 24,
    shadowColor: '#1A3A8F', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25, shadowRadius: 8, elevation: 5,
  },
  createGoalBtnLocked: { backgroundColor: '#7FA5D0' },
  createGoalBtnText: { fontSize: 14, fontWeight: '700', color: '#FFFFFF' },

  /* ── Paliers list ── */
  sectionTitle: { fontSize: 15, fontWeight: '800', color: '#0A1535', marginBottom: 14 },

  palierRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1, borderBottomColor: '#EBF2FF',
    position: 'relative',
  },
  palierRowActive: {
    backgroundColor: '#EBF2FF', borderRadius: 12,
    paddingHorizontal: 10, marginHorizontal: -10,
    borderBottomColor: 'transparent',
  },
  palierBadge: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: '#EBF2FF',
    alignItems: 'center', justifyContent: 'center',
    marginRight: 14,
    borderWidth: 1.5, borderColor: '#D4E3F5',
  },
  palierBadgeActive: {
    backgroundColor: '#1A3A8F', borderColor: '#1A3A8F',
    shadowColor: '#1A3A8F', shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.30, shadowRadius: 6, elevation: 4,
  },
  palierBadgeText: { fontSize: 12, fontWeight: '800', color: '#4A6FA8' },
  palierInfo: { flex: 1 },
  palierDesc: { fontSize: 12, color: '#7FA5D0', marginBottom: 3 },
  palierGain: { fontSize: 15, fontWeight: '800', color: '#1A6B3C' },
  palierBonus: { fontSize: 11, color: '#6B1A8F', fontStyle: 'italic', marginTop: 2 },
  palierActiveDot: {
    width: 22, height: 22, borderRadius: 11,
    backgroundColor: '#1A6B3C',
    alignItems: 'center', justifyContent: 'center',
  },

  /* ── Parrain ── */
  parrainCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#EBF2FF', borderRadius: 14,
    padding: 14, marginBottom: 4,
    borderWidth: 1.5, borderColor: '#D4E3F5',
  },
  parrainAvatar: {
    width: 46, height: 46, borderRadius: 23,
    backgroundColor: '#1A3A8F',
    alignItems: 'center', justifyContent: 'center',
    marginRight: 12,
  },
  parrainInitials: { fontSize: 16, fontWeight: '800', color: '#FFFFFF' },
  parrainName: { fontSize: 14, fontWeight: '800', color: '#0A1535' },
  parrainCity: { fontSize: 12, color: '#7FA5D0', marginTop: 2 },
  parrainVerified: {
    width: 26, height: 26, borderRadius: 13,
    backgroundColor: '#1A6B3C',
    alignItems: 'center', justifyContent: 'center',
  },

  /* ── Filleuls ── */
  loadingWrap: { alignItems: 'center', paddingVertical: 30 },
  emptyWrap: {
    alignItems: 'center', paddingVertical: 28,
    backgroundColor: '#F8FAFF', borderRadius: 16,
    borderWidth: 1.5, borderColor: '#D4E3F5', gap: 8,
  },
  emptyIconWrap: {
    width: 56, height: 56, borderRadius: 28,
    backgroundColor: '#EBF2FF',
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5, borderColor: '#D4E3F5',
  },
  emptyTitle: { fontSize: 14, fontWeight: '700', color: '#4A6FA8' },
  emptySub:   { fontSize: 12, color: '#A0B8D8' },

  filleulRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12 },
  filleulRowBorder: { borderTopWidth: 1, borderTopColor: '#EBF2FF' },
  filleulAvatar: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: '#1A3A8F',
    alignItems: 'center', justifyContent: 'center', marginRight: 12,
  },
  filleulInitials: { fontSize: 14, fontWeight: '800', color: '#FFFFFF' },
  filleulInfo: { flex: 1 },
  filleulName: { fontSize: 13, fontWeight: '700', color: '#0A1535' },
  filleulCity: { fontSize: 11, color: '#7FA5D0', marginTop: 1 },
  filleulDate: { fontSize: 10, color: '#A0B8D8', marginTop: 1 },

  packStatusBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingVertical: 4, paddingHorizontal: 9, borderRadius: 10,
    borderWidth: 1,
  },
  packStatusBought: {
    backgroundColor: 'rgba(26,107,60,0.08)', borderColor: 'rgba(26,107,60,0.20)',
  },
  packStatusPending: {
    backgroundColor: 'rgba(127,165,208,0.10)', borderColor: 'rgba(127,165,208,0.25)',
  },
  packStatusText: { fontSize: 11, fontWeight: '700' },

  /* ── How it works ── */
  howItWorks: {
    backgroundColor: '#F8FAFF', borderRadius: 16, padding: 16,
    borderWidth: 1.5, borderColor: '#D4E3F5',
  },
  howItWorksHeader: {
    flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 16,
  },
  howItWorksIcon: {
    width: 34, height: 34, borderRadius: 17,
    backgroundColor: '#EBF2FF',
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5, borderColor: '#D4E3F5',
  },
  howItWorksTitle: { fontSize: 15, fontWeight: '800', color: '#0A1535' },
  howStep: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 12, marginBottom: 10,
  },
  howStepNum: {
    width: 24, height: 24, borderRadius: 12,
    backgroundColor: '#1A3A8F',
    alignItems: 'center', justifyContent: 'center',
    marginTop: 1,
  },
  howStepNumText: { fontSize: 11, fontWeight: '800', color: '#FFFFFF' },
  howStepText: { flex: 1, fontSize: 13, color: '#4A6FA8', lineHeight: 19 },
  howWarning: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 8,
    backgroundColor: 'rgba(192,115,10,0.08)', borderRadius: 10,
    padding: 11, marginTop: 8,
    borderWidth: 1, borderColor: 'rgba(192,115,10,0.20)',
  },
  howWarningText: { flex: 1, fontSize: 12, color: '#7A5518', lineHeight: 17 },

  /* ── Modals ── */
  modalOverlay: {
    flex: 1, backgroundColor: 'rgba(4,13,36,0.65)', justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 26, borderTopRightRadius: 26,
    paddingHorizontal: 24, paddingTop: 14, paddingBottom: 36,
    maxHeight: '92%',
  },
  modalDragBar: {
    width: 40, height: 4, backgroundColor: '#D4E3F5',
    borderRadius: 2, alignSelf: 'center', marginBottom: 18,
  },
  modalCardLine: {
    height: 2, backgroundColor: '#2E6CB8',
    marginHorizontal: -24, marginBottom: 20,
    shadowColor: '#4A90D9', shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.50, shadowRadius: 6, elevation: 4,
  },
  modalTitleRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 18,
  },
  modalTitleIcon: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: '#EBF2FF',
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5, borderColor: '#D4E3F5',
  },
  modalTitle: { fontSize: 17, fontWeight: '800', color: '#0A1535', flex: 1 },

  /* Champs modal */
  fieldLabel: { fontSize: 12, fontWeight: '700', color: '#4A6FA8', marginBottom: 8, marginTop: 16 },
  fieldInput: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    borderRadius: 12, borderWidth: 2, borderColor: '#D4E3F5',
    backgroundColor: '#F8FAFF',
    paddingVertical: 12, paddingHorizontal: 14, marginBottom: 4,
  },
  fieldInputFocused: { borderColor: '#F5A623', backgroundColor: '#FFFBF0' },
  fieldInputFilled:  { borderColor: '#1A3A8F', backgroundColor: '#EBF2FF' },
  fieldTextInput: { flex: 1, fontSize: 14, fontWeight: '600', color: '#0A1535' },

  noPackWarn: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: 'rgba(192,115,10,0.08)', borderRadius: 10,
    padding: 12, marginBottom: 4,
    borderWidth: 1, borderColor: 'rgba(192,115,10,0.20)',
  },
  noPackWarnText: { flex: 1, fontSize: 12, color: '#C0730A' },

  packOption: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    padding: 13, borderRadius: 12,
    borderWidth: 1.5, borderColor: '#D4E3F5',
    marginBottom: 8, backgroundColor: '#FFFFFF',
  },
  packOptionActive: { borderColor: '#1A3A8F', backgroundColor: '#EBF2FF' },
  packOptionText: { flex: 1, fontSize: 13, color: '#4A6FA8' },
  packOptionTextActive: { fontWeight: '700', color: '#0A1535' },

  paliersGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  palierBtn: {
    width: '47%', padding: 14, borderRadius: 12,
    borderWidth: 1.5, borderColor: '#D4E3F5',
    alignItems: 'center', backgroundColor: '#F8FAFF',
  },
  palierBtnActive: {
    backgroundColor: '#1A3A8F', borderColor: '#1A3A8F',
    shadowColor: '#1A3A8F', shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25, shadowRadius: 6, elevation: 4,
  },
  palierBtnLevel: { fontSize: 14, fontWeight: '800', color: '#0A1535', marginBottom: 3 },
  palierBtnGain:  { fontSize: 11, color: '#7FA5D0' },

  modalActions: { flexDirection: 'row', gap: 12, marginTop: 22 },
  modalCancelBtn: {
    flex: 1, paddingVertical: 13, borderRadius: 12,
    borderWidth: 1.5, borderColor: '#D4E3F5',
    alignItems: 'center',
  },
  modalCancelBtnText: { fontSize: 14, fontWeight: '700', color: '#7FA5D0' },
  modalConfirmBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    paddingVertical: 13, borderRadius: 12,
    backgroundColor: '#1A3A8F', gap: 6,
    shadowColor: '#1A3A8F', shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25, shadowRadius: 8, elevation: 5,
  },
  modalConfirmBtnText: { fontSize: 14, fontWeight: '700', color: '#FFFFFF' },

  /* Withdrawal modal */
  withdrawalSuccessIcon: {
    alignSelf: 'center', marginBottom: 16,
    borderRadius: 40,
    shadowColor: '#10B981', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.30, shadowRadius: 10, elevation: 6,
  },
  withdrawalSuccessGradient: {
    width: 72, height: 72, borderRadius: 36,
    alignItems: 'center', justifyContent: 'center',
  },
  withdrawalAmountBox: {
    backgroundColor: 'rgba(26,107,60,0.08)', borderRadius: 14,
    padding: 16, alignItems: 'center', marginBottom: 12,
    borderWidth: 1.5, borderColor: 'rgba(26,107,60,0.20)',
  },
  withdrawalAmountLabel: { fontSize: 12, color: '#7FA5D0', marginBottom: 4 },
  withdrawalAmountValue: { fontSize: 26, fontWeight: '800', color: '#1A6B3C' },
  withdrawalBonusBox: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: 'rgba(107,26,143,0.08)', borderRadius: 12,
    padding: 12, marginBottom: 12,
    borderWidth: 1, borderColor: 'rgba(107,26,143,0.20)',
  },
  withdrawalBonusText: { flex: 1, fontSize: 13, fontWeight: '700', color: '#6B1A8F' },
  withdrawalWarningBox: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 8,
    backgroundColor: 'rgba(192,115,10,0.08)', borderRadius: 12,
    padding: 12, marginBottom: 8,
    borderWidth: 1, borderColor: 'rgba(192,115,10,0.20)',
  },
  withdrawalWarningText: { flex: 1, fontSize: 12, color: '#7A5518', lineHeight: 17 },
});