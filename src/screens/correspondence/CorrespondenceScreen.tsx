import React, { useEffect, useRef, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  ActivityIndicator, Dimensions,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { SPACING } from '../../constants/theme';
import { Button, AlertModal } from '../../components';
import { useCorrespondenceStore } from '../../store/correspondenceStore';
import { useAuthStore } from '../../store/authStore';

const { width: W, height: H } = Dimensions.get('window');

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

interface Props { navigation: any }

export const CorrespondenceScreen: React.FC<Props> = ({ navigation }) => {
  const {
    questionCategories, currentCategoryIndex, responses, isLoading,
    fetchQuestions, setResponse, nextCategory, prevCategory, submitResponses,
  } = useCorrespondenceStore();
  const { refreshProfile } = useAuthStore();

  const [alert, setAlert] = useState<{
    visible: boolean; type: 'success' | 'error'; title: string; message: string;
  }>({ visible: false, type: 'error', title: '', message: '' });

  const isSubmittingRef = useRef(false);
  const scrollRef = useRef<ScrollView>(null);

  useEffect(() => { fetchQuestions(); }, []);
  useEffect(() => { scrollRef.current?.scrollTo({ y: 0, animated: false }); }, [currentCategoryIndex]);

  const currentCategory = questionCategories[currentCategoryIndex];
  const isLastCategory  = currentCategoryIndex === questionCategories.length - 1;

  const getSelectedAnswer = (questionId: number) =>
    responses.find((r) => r.question_id === questionId)?.answer_id;

  const canProceed = () =>
    currentCategory?.questions.every((q) => responses.some((r) => r.question_id === q.id)) ?? false;

  const handleNext = async () => {
    if (!canProceed()) {
      setAlert({ visible: true, type: 'error', title: 'Questions requises', message: 'Veuillez répondre à toutes les questions avant de continuer.' });
      return;
    }
    if (isLastCategory) {
      if (isSubmittingRef.current) return;
      isSubmittingRef.current = true;
      try {
        await submitResponses();
        navigation.replace('CorrespondenceResults');
        refreshProfile().catch((e) => console.warn('refreshProfile error:', e));
      } catch (error: any) {
        isSubmittingRef.current = false;
        setAlert({ visible: true, type: 'error', title: 'Erreur', message: error.message || 'Erreur lors de la soumission.' });
      }
    } else {
      nextCategory();
    }
  };

  if (isLoading || !currentCategory) {
    return (
      <View style={s.loadingContainer}>
        <ActivityIndicator size="large" color="#2E6CB8" />
        <Text style={s.loadingText}>Chargement des questions...</Text>
      </View>
    );
  }

  const progress = ((currentCategoryIndex + 1) / questionCategories.length) * 100;

  return (
    <SafeAreaProvider>
      <SafeAreaView style={s.root}>

        {/* ── Fond bleu nuit ── */}
        <LinearGradient
          colors={['#040D24', '#0A1535', '#0D2060', '#1A3A8F']}
          start={{ x: 0.5, y: 1 }} end={{ x: 0.5, y: 0 }}
          style={StyleSheet.absoluteFill}
        />
        <View style={s.diagLeft} />
        <View style={s.diagRight} />
        <View style={s.centerGlow} />

        {/* ── Header ── */}
        <View style={s.header}>

          {/* Afrique filigrane */}
          <View style={s.africaWrap} pointerEvents="none">
            {AFRICA_DOTS.map(([col, row], i) => (
              <View key={i} style={[s.africaDot, { left: col * 10 + 10, top: row * 9 }]} />
            ))}
          </View>

          {/* Logo */}
          <View style={s.logoRing}>
            <LinearGradient colors={['#1A3A8F', '#2E6CB8', '#4A90D9']} style={s.logoCircle}>
              <Ionicons name="document-text-outline" size={30} color="#FFFFFF" />
            </LinearGradient>
          </View>

          <Text style={s.headerTitle}>Formulaire de Correspondance</Text>
          <Text style={s.headerSub}>Découvrez votre profil idéal</Text>

          {/* Pilule catégorie */}
          <View style={s.catPill}>
            <Ionicons name="help-circle-outline" size={13} color="#4A90D9" />
            <Text style={s.catPillText}>{currentCategory.nom}</Text>
          </View>

          {/* Barre de progression */}
          <View style={s.progressRow}>
            <View style={s.progressBar}>
              <View style={[s.progressFill, { width: `${progress}%` }]} />
            </View>
            <Text style={s.progressText}>
              {currentCategoryIndex + 1} / {questionCategories.length}
            </Text>
          </View>
        </View>

        {/* Liseré bleu */}
        <View style={s.cardLine} />

        {/* ── Carte blanche ── */}
        <ScrollView ref={scrollRef} style={s.card} showsVerticalScrollIndicator={false}>

          {currentCategory.description && (
            <Text style={s.catDesc}>{currentCategory.description}</Text>
          )}

          {currentCategory.questions.map((question, index) => (
            <View key={question.id} style={s.questionCard}>
              <View style={s.questionHead}>
                <LinearGradient colors={['#1A3A8F', '#2E6CB8']} style={s.questionNum}>
                  <Text style={s.questionNumText}>{index + 1}</Text>
                </LinearGradient>
                <Text style={s.questionText}>
                  {question.question}<Text style={s.required}> *</Text>
                </Text>
              </View>

              <View style={s.answersContainer}>
                {question.answers.map((answer) => {
                  const isSelected = getSelectedAnswer(question.id) === answer.id;
                  return (
                    <TouchableOpacity
                      key={answer.id}
                      style={[s.answerOption, isSelected && s.answerOptionSelected]}
                      onPress={() => setResponse(question.id, answer.id)}
                      activeOpacity={0.75}
                    >
                      <View style={[s.radio, isSelected && s.radioSelected]}>
                        {isSelected && <View style={s.radioInner} />}
                      </View>
                      <Text style={[s.answerText, isSelected && s.answerTextSelected]}>
                        {answer.texte}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          ))}

          <View style={s.actions}>
            {currentCategoryIndex > 0 && (
              <TouchableOpacity style={[s.btn, s.btnOutline]} onPress={prevCategory}>
                <Ionicons name="arrow-back" size={15} color="#1A3A8F" />
                <Text style={s.btnOutlineText}>Précédent</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity
              style={[s.btn, s.btnPrimary, !canProceed() && s.btnDisabled]}
              onPress={handleNext}
              disabled={!canProceed() || isLoading}
              activeOpacity={0.85}
            >
              {isLoading
                ? <ActivityIndicator color="#fff" size="small" />
                : <>
                    <Text style={s.btnPrimaryText}>{isLastCategory ? 'Terminer' : 'Suivant'}</Text>
                    <Ionicons name={isLastCategory ? 'checkmark' : 'arrow-forward'} size={15} color="#fff" />
                  </>
              }
            </TouchableOpacity>
          </View>

          <View style={{ height: 32 }} />
        </ScrollView>

        {/* Points de progression */}
        <View style={s.progressHint}>
          {questionCategories.map((_, i) => (
            <View
              key={i}
              style={[
                s.progressDot,
                i < currentCategoryIndex && s.progressDotDone,
                i === currentCategoryIndex && s.progressDotActive,
              ]}
            />
          ))}
        </View>

        <AlertModal
          visible={alert.visible} type={alert.type}
          title={alert.title} message={alert.message}
          onClose={() => setAlert({ ...alert, visible: false })}
        />
      </SafeAreaView>
    </SafeAreaProvider>
  );
};

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#040D24' },

  /* Décors */
  diagLeft:   { position: 'absolute', top: 0, left: -80, width: W * 0.55, height: H * 0.55, backgroundColor: 'rgba(46,108,184,0.12)', transform: [{ skewX: '18deg' }], zIndex: 0 },
  diagRight:  { position: 'absolute', top: 0, right: -80, width: W * 0.55, height: H * 0.55, backgroundColor: 'rgba(46,108,184,0.12)', transform: [{ skewX: '-18deg' }], zIndex: 0 },
  centerGlow: { position: 'absolute', top: H * 0.04, left: W / 2 - 100, width: 200, height: 200, borderRadius: 100, backgroundColor: 'rgba(74,144,217,0.08)', zIndex: 0 },

  /* Loading */
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#040D24' },
  loadingText: { marginTop: 16, fontSize: 15, color: '#4A90D9' },

  /* Header */
  header: { paddingTop: 28, paddingBottom: 16, paddingHorizontal: 20, alignItems: 'center', position: 'relative', zIndex: 1 },

  /* Afrique */
  africaWrap: { position: 'absolute', top: 20, left: W / 2 - 55, width: 110, height: 100, opacity: 0.06, zIndex: 0 },
  africaDot:  { position: 'absolute', width: 4, height: 4, borderRadius: 2, backgroundColor: '#FFFFFF' },

  /* Logo */
  logoRing:   { width: 76, height: 76, borderRadius: 38, backgroundColor: 'rgba(255,255,255,0.08)', borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.14)', alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  logoCircle: { width: 60, height: 60, borderRadius: 30, alignItems: 'center', justifyContent: 'center' },

  headerTitle: { fontSize: 20, fontWeight: '800', color: '#FFFFFF', letterSpacing: 0.3, textAlign: 'center', marginBottom: 4 },
  headerSub:   { fontSize: 12, color: 'rgba(255,255,255,0.50)', textAlign: 'center', marginBottom: 10 },

  /* Pilule catégorie */
  catPill:     { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(255,255,255,0.09)', paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.14)', marginBottom: 14 },
  catPillText: { fontSize: 12, fontWeight: '600', color: 'rgba(255,255,255,0.80)', letterSpacing: 0.2 },

  /* Progression */
  progressRow:  { flexDirection: 'row', alignItems: 'center', gap: 10, width: '100%' },
  progressBar:  { flex: 1, height: 7, backgroundColor: 'rgba(255,255,255,0.20)', borderRadius: 99, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: '#FFFFFF', borderRadius: 99 },
  progressText: { fontSize: 12, color: '#FFFFFF', fontWeight: '600' },

  /* Liseré */
  cardLine: { height: 3, backgroundColor: '#2E6CB8', shadowColor: '#4A90D9', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.7, shadowRadius: 8, elevation: 6, zIndex: 2 },

  /* Carte */
  card: { flex: 1, backgroundColor: '#FFFFFF', zIndex: 2, paddingHorizontal: 20, paddingTop: 20 },

  catDesc: { fontSize: 13, color: '#4A6FA8', lineHeight: 20, marginBottom: 16 },

  /* Question */
  questionCard: { backgroundColor: '#F8FAFF', borderRadius: 14, padding: 14, marginBottom: 12, borderWidth: 1, borderColor: '#D4E3F5' },
  questionHead: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, marginBottom: 10 },
  questionNum:  { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  questionNumText: { fontSize: 11, fontWeight: '800', color: '#FFFFFF' },
  questionText: { flex: 1, fontSize: 14, fontWeight: '700', color: '#0A1535', lineHeight: 20 },
  required: { color: '#E24B4A' },

  /* Réponses */
  answersContainer:    { gap: 6 },
  answerOption:        { flexDirection: 'row', alignItems: 'center', padding: 10, backgroundColor: '#FFFFFF', borderRadius: 10, borderWidth: 2, borderColor: 'transparent' },
  answerOptionSelected:{ backgroundColor: 'rgba(26,58,143,0.06)', borderColor: '#1A3A8F' },
  radio:              { width: 18, height: 18, borderRadius: 9, borderWidth: 2, borderColor: '#D4E3F5', alignItems: 'center', justifyContent: 'center', marginRight: 10, flexShrink: 0 },
  radioSelected:      { borderColor: '#1A3A8F' },
  radioInner:         { width: 9, height: 9, borderRadius: 5, backgroundColor: '#1A3A8F' },
  answerText:         { flex: 1, fontSize: 13, color: '#4A6FA8' },
  answerTextSelected: { color: '#1A3A8F', fontWeight: '700' },

  /* Boutons */
  actions:       { flexDirection: 'row', gap: 8, marginTop: 16 },
  btn:           { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 13, borderRadius: 12, overflow: 'hidden' },
  btnOutline:    { backgroundColor: '#F0F5FF', borderWidth: 2, borderColor: '#D4E3F5' },
  btnOutlineText:{ fontSize: 14, fontWeight: '700', color: '#1A3A8F' },
  btnPrimary:    { backgroundColor: '#1A3A8F', shadowColor: '#1A3A8F', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.28, shadowRadius: 10, elevation: 6 },
  btnPrimaryText:{ fontSize: 14, fontWeight: '700', color: '#FFFFFF' },
  btnDisabled:   { backgroundColor: '#D4E3F5', shadowOpacity: 0, elevation: 0 },

  /* Dots progression */
  progressHint:      { flexDirection: 'row', justifyContent: 'center', gap: 5, paddingVertical: 12, backgroundColor: '#FFFFFF', zIndex: 2 },
  progressDot:       { width: 6, height: 6, borderRadius: 3, backgroundColor: '#D4E3F5' },
  progressDotDone:   { backgroundColor: '#1A3A8F' },
  progressDotActive: { backgroundColor: '#2E6CB8', width: 18 },
});