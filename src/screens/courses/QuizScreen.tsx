import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  StatusBar,
  Dimensions,
  Animated,
  Modal,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useCourseStore } from '../../store/courseStore';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { quizSound } from '../../utils/quizSound';

const { width: W, height: H } = Dimensions.get('window');

const QUESTION_TIME_LIMIT = 60; // 1 minute par question

const JACKPOT_LADDER: { [key: number]: { label: string; gain: number } } = {
  1: { label: '1 000 FCFA', gain: 1000 },
  2: { label: '5 000 FCFA', gain: 5000 },
  3: { label: '10 000 FCFA', gain: 10000 },
  4: { label: '25 000 FCFA', gain: 25000 },
  5: { label: '50 000 FCFA', gain: 50000 },
  6: { label: '100 000 FCFA', gain: 100000 },
  7: { label: '250 000 FCFA', gain: 250000 }, // SEUIL QUALIFICATION
  8: { label: '500 000 FCFA', gain: 500000 },
  9: { label: '750 000 FCFA', gain: 750000 },
  10: { label: '1 000 000 FCFA', gain: 1000000 }, // LE GRAND JACKPOT
};

interface QuizScreenProps {
  navigation: any;
  route: any;
}

export const QuizScreen: React.FC<QuizScreenProps> = ({ navigation, route }) => {
  const targetId = route.params?.moduleId || route.params?.chapterId;
  const { fetchChapterQuiz, submitQuiz } = useCourseStore();

  const [quiz, setQuiz] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<{ question_id: number; answer_id: number }[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [results, setResults] = useState<any>(null);
  const [submitting, setSubmitting] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [showQuitConfirm, setShowQuitConfirm] = useState(false);

  // État de validation immédiate de la question en cours
  // 'idle' | 'validating' | 'correct' | 'wrong' | 'timeout'
  const [answerState, setAnswerState] = useState<'idle' | 'validating' | 'correct' | 'wrong' | 'timeout'>('idle');
  const [selectedAnswerId, setSelectedAnswerId] = useState<number | null>(null);

  // Chronomètre 60 secondes
  const [timeLeft, setTimeLeft] = useState(QUESTION_TIME_LIMIT);
  const [timerActive, setTimerActive] = useState(false);

  // Animations
  const alertAnim = useRef(new Animated.Value(1)).current;
  const pulseScale = useRef(new Animated.Value(1)).current;
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    quizSound.preloadSounds();
    loadQuiz();

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      quizSound.unloadSounds();
    };
  }, [targetId]);

  const loadQuiz = async () => {
    try {
      setLoading(true);
      const quizData = await fetchChapterQuiz(targetId);
      setQuiz(quizData);
      setCurrentQuestionIndex(0);
      setAnswers([]);
      setAnswerState('idle');
      setSelectedAnswerId(null);
      setTimeLeft(QUESTION_TIME_LIMIT);
      setTimerActive(true);
      quizSound.playBackgroundMusic();
    } catch (error: any) {
      Alert.alert('Erreur', error.message || 'Erreur lors du chargement du quiz');
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  };

  // Gestion du chronomètre 60 secondes
  useEffect(() => {
    if (!timerActive || showResults || loading || !quiz || answerState !== 'idle') {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    if (timerRef.current) clearInterval(timerRef.current);

    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timerRef.current!);
          handleTimeOutElimination();
          return 0;
        }

        const nextVal = prev - 1;

        if (nextVal <= 10 && nextVal > 0) {
          quizSound.playAlert();
        } else if (nextVal > 10) {
          quizSound.playTick();
        }

        return nextVal;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [timerActive, currentQuestionIndex, showResults, loading, quiz, answerState]);

  // Alerte visuelle 10s restantes
  useEffect(() => {
    if (timeLeft <= 10 && timeLeft > 0 && timerActive && answerState === 'idle') {
      Animated.sequence([
        Animated.timing(alertAnim, {
          toValue: 1.15,
          duration: 220,
          useNativeDriver: true,
        }),
        Animated.timing(alertAnim, {
          toValue: 1.0,
          duration: 220,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [timeLeft]);

  // ÉLIMINATION PAR TEMPS ÉCOULÉ (0s)
  const handleTimeOutElimination = () => {
    setTimerActive(false);
    setAnswerState('timeout');
    quizSound.playBuzzer();

    // Arrêt immédiat et soumission des réponses enregistrées
    setTimeout(() => {
      submitQuizResults(answers);
    }, 1500);
  };

  // SÉLECTION ET VALIDATION IMMÉDIATE (RÈGLE QPCL)
  const handleSelectAndValidateAnswer = (question: any, chosenAnswer: any) => {
    if (answerState !== 'idle' || !timerActive) return;

    setTimerActive(false);
    if (timerRef.current) clearInterval(timerRef.current);

    setSelectedAnswerId(chosenAnswer.id);
    setAnswerState('validating');

    // Vérifier si la réponse est correcte
    const isCorrect = Boolean(chosenAnswer.est_correcte);

    const newAnswers = [...answers, { question_id: question.id, answer_id: chosenAnswer.id }];
    setAnswers(newAnswers);

    if (isCorrect) {
      // ✅ BONNE RÉPONSE : Montée de palier !
      setAnswerState('correct');
      quizSound.playCorrect();

      const nextIndex = currentQuestionIndex + 1;
      const totalQuestions = quiz.questions.length;

      if (nextIndex < totalQuestions) {
        // Passage au palier suivant après animation
        setTimeout(() => {
          setCurrentQuestionIndex(nextIndex);
          setSelectedAnswerId(null);
          setAnswerState('idle');
          setTimeLeft(QUESTION_TIME_LIMIT);
          setTimerActive(true);
        }, 1200);
      } else {
        // 🏆 10/10 RÉUSSI ! Le candidat a franchi le palier 10 sans aucune faute
        setTimeout(() => {
          submitQuizResults(newAnswers);
        }, 1400);
      }
    } else {
      // ❌ MAUVAISE RÉPONSE : Élimination directe !
      setAnswerState('wrong');
      quizSound.playBuzzer();

      setTimeout(() => {
        submitQuizResults(newAnswers);
      }, 1800);
    }
  };

  // Soumission finale du résultat au serveur
  const submitQuizResults = async (finalResponses: { question_id: number; answer_id: number }[]) => {
    if (!quiz || submitting) return;
    setSubmitting(true);

    try {
      const result = await submitQuiz(quiz.id, finalResponses || []);
      setResults(result.data);
      setShowResults(true);

      if (result.data?.reussi) {
        quizSound.playFanfare();
      } else {
        quizSound.playBuzzer();
      }
    } catch (error: any) {
      // Fallback gracieux pour afficher l'élimination / fin du quiz même en cas d'erreur
      setShowResults(true);
      setResults({
        reussi: false,
        palier_atteint: finalResponses?.length || 0,
        bonnes_reponses: finalResponses?.length || 0,
        total_questions: quiz?.questions?.length || 10,
        note: 0,
        note_sur_20: 0,
        gain_cagnotte_fcfa: 0,
        options: { peut_recommencer: true },
      });
      quizSound.playBuzzer();
    } finally {
      setSubmitting(false);
    }
  };

  // Recommencer le quiz
  const handleRestart = () => {
    setShowResults(false);
    setResults(null);
    setCurrentQuestionIndex(0);
    setAnswers([]);
    setSelectedAnswerId(null);
    setAnswerState('idle');
    setTimeLeft(QUESTION_TIME_LIMIT);
    setTimerActive(true);
    quizSound.playBackgroundMusic();
  };

  // Formatage secondes mm:ss
  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remainder = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${remainder.toString().padStart(2, '0')}`;
  };

  /* ─────────────────────────────────────────────────────────────
     1. CHARGEMENT
  ────────────────────────────────────────────────────────────── */
  if (loading) {
    return (
      <SafeAreaProvider>
        <StatusBar barStyle="light-content" backgroundColor="#040D24" />
        <SafeAreaView style={s.root}>
          <View style={s.loadingContainer}>
            <ActivityIndicator size="large" color="#F5A623" />
            <Text style={s.loadingText}>Entrée sur le plateau...</Text>
          </View>
        </SafeAreaView>
      </SafeAreaProvider>
    );
  }

  if (!quiz) return null;

  /* ─────────────────────────────────────────────────────────────
     2. ÉCRAN DES RÉSULTATS / VERDICT CHAMPION
  ────────────────────────────────────────────────────────────── */
  if (showResults && results) {
    const success = results.reussi;
    const palierAtteint = results.palier_atteint ?? results.bonnes_reponses ?? 0;
    const gainCagnotte = Number(results.gain_cagnotte_fcfa ?? 0);
    const scoreNote = Number(results.note ?? results.note_sur_20 ?? 0).toFixed(1);
    const isPremierEssaiBonus = results.bonus_premier_essai_100_points || (results.tentative === 1 && palierAtteint === 10);

    return (
      <SafeAreaProvider>
        <StatusBar barStyle="light-content" backgroundColor={success ? '#041F14' : '#240505'} />
        <SafeAreaView style={s.root} edges={['top', 'bottom', 'left', 'right']}>
          {/* Header Verdict */}
          <LinearGradient
            colors={
              success
                ? ['#041F14', '#083B25', '#0E5C3B', '#142E75']
                : ['#240505', '#3E0A0A', '#520D0D', '#040D24']
            }
            style={s.resultsHeader}
          >
            {/* Top Bar */}
            <View style={s.resultsTopBar}>
              <TouchableOpacity
                style={s.minimalCircleBtn}
                onPress={() => navigation.goBack()}
                activeOpacity={0.8}
              >
                <Ionicons name="arrow-back" size={20} color="#FFFFFF" />
              </TouchableOpacity>

              <View style={s.resultsBadgeWrap}>
                <Ionicons
                  name={success ? 'trophy' : 'close-circle'}
                  size={14}
                  color={success ? '#FFD700' : '#FCA5A5'}
                />
                <Text style={[s.resultsBadgeText, { color: success ? '#FFD700' : '#FCA5A5' }]}>
                  {success ? 'MODULE VALIDÉ' : 'ÉLIMINÉ DU PLATEAU'}
                </Text>
              </View>

              <View style={{ width: 36 }} />
            </View>

            {/* Verdict Icon Ring */}
            <View style={s.verdictIconBox}>
              <LinearGradient
                colors={
                  success
                    ? ['#F5A623', '#FFD700', '#B45309']
                    : ['#DC2626', '#EF4444', '#7F1D1D']
                }
                style={s.verdictCircle}
              >
                <Ionicons
                  name={success ? 'trophy' : 'alert-circle'}
                  size={40}
                  color="#FFFFFF"
                />
              </LinearGradient>
            </View>

            <Text style={s.verdictTitle}>
              {success
                ? palierAtteint === 10
                  ? 'GRAND CHELEM 10/10 🏆'
                  : 'FÉLICITATIONS CHAMPION !'
                : 'PARCOURS ARRÊTÉ'}
            </Text>

            <Text style={s.verdictSub}>
              {success
                ? 'Vous avez atteint le Palier 7 et validé avec succès ce chapitre !'
                : 'Une erreur ou le temps imparti a stoppé votre ascension. Palier 7 requis pour valider.'}
            </Text>

            {/* Podium Résumé */}
            <View style={s.podiumRow}>
              <View style={s.podiumStat}>
                <Text style={s.podiumLabel}>PALIER ATTEINT</Text>
                <Text style={[s.podiumVal, { color: success ? '#34D399' : '#F87171' }]}>
                  {palierAtteint}/10
                </Text>
              </View>
              <View style={s.podiumDivider} />
              <View style={s.podiumStat}>
                <Text style={s.podiumLabel}>POINTS GAGNÉS</Text>
                <Text style={[s.podiumVal, { color: '#FFD700' }]}>
                  +{results.points_gagnes ?? (palierAtteint * 500)} pts
                </Text>
              </View>
              <View style={s.podiumDivider} />
              <View style={s.podiumStat}>
                <Text style={s.podiumLabel}>STATUT</Text>
                <Text style={[s.podiumVal, { color: success ? '#34D399' : '#EF4444' }]}>
                  {success ? 'QUALIFIÉ ✓' : 'ÉCHOUÉ ✗'}
                </Text>
              </View>
            </View>
          </LinearGradient>

          <View style={[s.goldDivider, { backgroundColor: success ? '#34D399' : '#EF4444' }]} />

          {/* Contenu Déroulant Résultats */}
          <ScrollView
            style={s.resultsScroll}
            contentContainerStyle={s.resultsScrollContainer}
            showsVerticalScrollIndicator={false}
          >
            {/* CAGNOTTE FCFA GAGNÉE */}
            {gainCagnotte > 0 && (
              <View style={s.cagnotteCard}>
                <View style={s.cagnotteIcon}>
                  <Ionicons name="sparkles" size={22} color="#F5A623" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={s.cagnotteTitle}>Gain Cagnotte Validé</Text>
                  <Text style={s.cagnotteAmount}>+{gainCagnotte.toLocaleString()} FCFA</Text>
                </View>
                <View style={s.cagnotteBadge}>
                  <Text style={s.cagnotteBadgeText}>Palier {palierAtteint}</Text>
                </View>
              </View>
            )}

            {/* INFORMATION RETRAIT EN ARGENT DES POINTS */}
            <View style={s.withdrawalInfoCard}>
              <Ionicons name="wallet-outline" size={20} color="#142E75" />
              <View style={{ flex: 1 }}>
                <Text style={s.withdrawalInfoTitle}>Barème des points & Retrait</Text>
                <Text style={s.withdrawalInfoText}>
                  Chaque bonne réponse rapporte <Text style={{ fontWeight: '800', color: '#142E75' }}>500 points</Text> (10/10 = <Text style={{ fontWeight: '800', color: '#142E75' }}>5 000 points MAX</Text>). Vos points et gains sont convertibles en argent réel dès <Text style={{ fontWeight: '800', color: '#142E75' }}>100 000 FCFA (100k)</Text>.
                </Text>
              </View>
            </View>

            {/* ACTIONS SUIVANTES */}
            {success ? (
              <View style={s.actionCardSuccess}>
                <View style={s.unlockRow}>
                  <Ionicons name="lock-open" size={18} color="#10B981" />
                  <Text style={s.unlockText}>Chapitre / Module suivant débloqué</Text>
                </View>
                <TouchableOpacity
                  style={s.btnPrimary}
                  onPress={() => navigation.goBack()}
                  activeOpacity={0.85}
                >
                  <LinearGradient
                    colors={['#142E75', '#1A3A8F', '#2E6CB8']}
                    style={s.btnPrimaryGradient}
                  >
                    <Text style={s.btnPrimaryText}>Continuer la formation</Text>
                    <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={s.actionCardFailure}>
                <TouchableOpacity
                  style={s.btnPrimary}
                  onPress={handleRestart}
                  activeOpacity={0.85}
                >
                  <LinearGradient
                    colors={['#F5A623', '#E69A10', '#D97706']}
                    style={s.btnPrimaryGradient}
                  >
                    <Ionicons name="refresh" size={18} color="#040D24" />
                    <Text style={[s.btnPrimaryText, { color: '#040D24' }]}>Recommencer le défi</Text>
                  </LinearGradient>
                </TouchableOpacity>

                {results.options?.parrainage_requis && (
                  <TouchableOpacity
                    style={s.btnSecondary}
                    onPress={() => navigation.navigate('Referral')}
                    activeOpacity={0.85}
                  >
                    <Ionicons name="people" size={18} color="#142E75" />
                    <Text style={s.btnSecondaryText}>
                      Débloquer par parrainage ({results.options.parrainages_manquants || 0} manquant(s))
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            )}

            <View style={{ height: 40 }} />
          </ScrollView>
        </SafeAreaView>
      </SafeAreaProvider>
    );
  }

  /* ─────────────────────────────────────────────────────────────
     3. PLATEAU DE JEU ÉPURÉ STYLE « QUESTIONS POUR UN CHAMPION »
  ────────────────────────────────────────────────────────────── */
  const question = quiz.questions[currentQuestionIndex];
  const questionNumber = currentQuestionIndex + 1;
  const currentPalierGain = JACKPOT_LADDER[questionNumber]?.label || '';
  const isWarningTime = timeLeft <= 10;
  const isQualifQuestion = questionNumber >= 7;

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="light-content" backgroundColor="#040D24" />
      <SafeAreaView style={s.root} edges={['top', 'bottom', 'left', 'right']}>
        <LinearGradient
          colors={
            answerState === 'wrong' || answerState === 'timeout'
              ? ['#260404', '#170606', '#040D24']
              : answerState === 'correct'
              ? ['#032614', '#06170E', '#040D24']
              : isWarningTime
              ? ['#1C0707', '#0A1229', '#040D24']
              : ['#040D24', '#08163E', '#040D24']
          }
          style={s.qpclStage}
        >
          {/* ── BARRE DU HAUT ÉPURÉE ── */}
          <View style={s.topBarMinimal}>
            {/* Abandonner */}
            <TouchableOpacity
              style={s.minimalCircleBtn}
              onPress={() => setShowQuitConfirm(true)}
              activeOpacity={0.7}
            >
              <Ionicons name="close" size={20} color="#FFFFFF" />
            </TouchableOpacity>

            {/* Titre du module */}
            <View style={s.moduleHeaderBox}>
              <Text style={s.moduleSubtitle} numberOfLines={1}>
                {quiz.titre || 'Quiz du Champion'}
              </Text>
            </View>

            {/* Mute/Unmute */}
            <TouchableOpacity
              style={[s.minimalCircleBtn, isMuted && s.minimalCircleBtnMuted]}
              onPress={() => {
                const muted = quizSound.toggleMute();
                setIsMuted(muted);
              }}
              activeOpacity={0.7}
            >
              <Ionicons
                name={isMuted ? 'volume-mute' : 'volume-high'}
                size={18}
                color={isMuted ? '#94A3B8' : '#F5A623'}
              />
            </TouchableOpacity>
          </View>

          {/* ── EN-TÊTE ÉPURÉ DE LA QUESTION & CHRONO ── */}
          <View style={s.stageCenterHeader}>
            {/* Badge Question & Palier */}
            <View style={s.palierBadgeRow}>
              <View style={[s.questionTagBadge, isQualifQuestion && s.questionTagBadgeQualif]}>
                <Text style={[s.questionTagText, isQualifQuestion && s.questionTagTextQualif]}>
                  QUESTION {questionNumber} / 10
                </Text>
              </View>

              <View style={s.gainPillBadge}>
                <Ionicons name="trophy" size={12} color="#FFD700" />
                <Text style={s.gainPillText}>Palier {questionNumber} : {currentPalierGain}</Text>
              </View>
            </View>

            {/* CHRONOMÈTRE 60 SECONDES AVEC ALERTE 10S */}
            <Animated.View
              style={[
                s.chronoBox,
                isWarningTime && s.chronoBoxAlert,
                { transform: [{ scale: alertAnim }] },
              ]}
            >
              <Ionicons
                name="timer"
                size={18}
                color={isWarningTime ? '#EF4444' : '#F5A623'}
              />
              <Text
                style={[
                  s.chronoDigits,
                  isWarningTime && s.chronoDigitsAlert,
                ]}
              >
                {formatTime(timeLeft)}
              </Text>
            </Animated.View>

            {/* Bannière Alerte 10 secondes */}
            {isWarningTime && answerState === 'idle' && (
              <Animated.View style={[s.alertBanner, { transform: [{ scale: alertAnim }] }]}>
                <Ionicons name="warning" size={14} color="#FFFFFF" />
                <Text style={s.alertBannerText}>PLUS QUE {timeLeft} SECONDES !</Text>
              </Animated.View>
            )}

            {/* Bannière Feedback Immédiat */}
            {answerState === 'correct' && (
              <View style={s.feedbackBannerCorrect}>
                <Ionicons name="checkmark-circle" size={16} color="#FFFFFF" />
                <Text style={s.feedbackBannerText}>BONNE RÉPONSE ! PALIER {questionNumber} VALIDÉ</Text>
              </View>
            )}

            {answerState === 'wrong' && (
              <View style={s.feedbackBannerWrong}>
                <Ionicons name="close-circle" size={16} color="#FFFFFF" />
                <Text style={s.feedbackBannerText}>MAUVAISE RÉPONSE - ÉLIMINATION</Text>
              </View>
            )}

            {answerState === 'timeout' && (
              <View style={s.feedbackBannerWrong}>
                <Ionicons name="time" size={16} color="#FFFFFF" />
                <Text style={s.feedbackBannerText}>TEMPS ÉCOULÉ - ÉLIMINATION</Text>
              </View>
            )}
          </View>

          {/* ── CADRE DE LA QUESTION EN GRAND FORMAT ── */}
          <View style={s.questionFrame}>
            <LinearGradient
              colors={['#0F1F4D', '#0A1535']}
              style={s.questionFrameGradient}
            >
              <Text style={s.questionTitleText}>
                {question.enonce}
              </Text>
            </LinearGradient>
          </View>

          {/* ── LES 4 RÉPONSES DU CANDIDAT (A, B, C, D) ── */}
          <View style={s.answersList}>
            {question.answers.map((ans: any, idx: number) => {
              const letters = ['A', 'B', 'C', 'D'];
              const letter = letters[idx] || String(idx + 1);

              const isChosen = selectedAnswerId === ans.id;
              const isCorrectAnswer = Boolean(ans.est_correcte);

              let itemStyle = s.ansCard;
              let gradientColors: [string, string, ...string[]] = ['#0A1535', '#08122D'];
              let letterBoxBg = 'rgba(255,255,255,0.08)';
              let letterColor = '#38BDF8';

              if (answerState === 'correct' && isChosen) {
                // Flash Vert Succès
                itemStyle = s.ansCardCorrect;
                gradientColors = ['#065F46', '#10B981'];
                letterBoxBg = '#047857';
                letterColor = '#FFFFFF';
              } else if (answerState === 'wrong') {
                if (isChosen) {
                  // Flash Rouge Échec
                  itemStyle = s.ansCardWrong;
                  gradientColors = ['#7F1D1D', '#EF4444'];
                  letterBoxBg = '#991B1B';
                  letterColor = '#FFFFFF';
                } else if (isCorrectAnswer) {
                  // Révélation de la bonne réponse
                  itemStyle = s.ansCardCorrect;
                  gradientColors = ['#065F46', '#10B981'];
                  letterBoxBg = '#047857';
                  letterColor = '#FFFFFF';
                }
              } else if (answerState === 'validating' && isChosen) {
                itemStyle = s.ansCardSelected;
                gradientColors = ['#1E3A8A', '#2563EB'];
                letterBoxBg = '#1E40AF';
                letterColor = '#FFFFFF';
              }

              return (
                <TouchableOpacity
                  key={ans.id}
                  style={[s.ansButton, itemStyle]}
                  onPress={() => handleSelectAndValidateAnswer(question, ans)}
                  disabled={answerState !== 'idle'}
                  activeOpacity={0.8}
                >
                  <LinearGradient
                    colors={gradientColors}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={s.ansGradient}
                  >
                    <View style={[s.ansLetterBox, { backgroundColor: letterBoxBg }]}>
                      {answerState === 'correct' && isChosen ? (
                        <Ionicons name="checkmark" size={16} color="#FFFFFF" />
                      ) : answerState === 'wrong' && isChosen ? (
                        <Ionicons name="close" size={16} color="#FFFFFF" />
                      ) : (
                        <Text style={[s.ansLetterText, { color: letterColor }]}>{letter}</Text>
                      )}
                    </View>

                    <Text style={s.ansText} numberOfLines={3}>
                      {ans.texte}
                    </Text>
                  </LinearGradient>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* ── BAS DE PAGE / INDICATEUR QUALIFICATION ── */}
          <View style={s.stageFooter}>
            <View style={s.qualificationThresholdIndicator}>
              <Ionicons name="flag" size={14} color={questionNumber >= 7 ? '#10B981' : '#F5A623'} />
              <Text style={s.qualificationThresholdText}>
                {questionNumber >= 7
                  ? 'ZONE DE QUALIFICATION ATTEINTE ⭐'
                  : 'OBJECTIF : VALIDER LE PALIER 7 (250 000 FCFA)'}
              </Text>
            </View>
          </View>
        </LinearGradient>

        {/* ── MODAL ABANDON CONFIRMATION ── */}
        <Modal
          visible={showQuitConfirm}
          transparent
          animationType="fade"
          onRequestClose={() => setShowQuitConfirm(false)}
        >
          <View style={s.modalOverlay}>
            <View style={s.quitModalBox}>
              <LinearGradient colors={['#0F172A', '#1E293B']} style={s.quitModalGradient}>
                <Ionicons name="warning" size={32} color="#F59E0B" style={{ marginBottom: 10 }} />
                <Text style={s.quitModalTitle}>Abandonner le quiz ?</Text>
                <Text style={s.quitModalText}>
                  Toute sortie du quiz équivaut à un arrêt de session. Votre palier actuel sera clôturé.
                </Text>
                <View style={s.quitModalBtnRow}>
                  <TouchableOpacity
                    style={s.quitCancelBtn}
                    onPress={() => setShowQuitConfirm(false)}
                  >
                    <Text style={s.quitCancelText}>Poursuivre</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={s.quitConfirmBtn}
                    onPress={() => {
                      setShowQuitConfirm(false);
                      navigation.goBack();
                    }}
                  >
                    <Text style={s.quitConfirmText}>Quitter</Text>
                  </TouchableOpacity>
                </View>
              </LinearGradient>
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    </SafeAreaProvider>
  );
};

/* ─────────────────────────────────────────────────────────────
   STYLES ÉPURÉS & MINIMALISTES - QUESTIONS POUR UN CHAMPION
────────────────────────────────────────────────────────────── */
const s = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#040D24',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#040D24',
  },
  loadingText: {
    marginTop: 14,
    color: '#94A3B8',
    fontSize: 14,
    fontWeight: '600',
  },

  /* ── Stage Principal ── */
  qpclStage: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 6,
    paddingBottom: Platform.OS === 'ios' ? 10 : 16,
  },

  /* ── Top Bar ── */
  topBarMinimal: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  minimalCircleBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  minimalCircleBtnMuted: {
    backgroundColor: 'rgba(239,68,68,0.15)',
    borderColor: 'rgba(239,68,68,0.3)',
  },
  moduleHeaderBox: {
    flex: 1,
    alignItems: 'center',
    marginHorizontal: 10,
  },
  moduleSubtitle: {
    fontSize: 13,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.8)',
    letterSpacing: 0.3,
  },

  /* ── En-tête Question & Chrono ── */
  stageCenterHeader: {
    alignItems: 'center',
    marginBottom: 10,
  },
  palierBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  questionTagBadge: {
    backgroundColor: 'rgba(245,166,35,0.15)',
    borderWidth: 1,
    borderColor: '#F5A623',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  questionTagBadgeQualif: {
    backgroundColor: 'rgba(16,185,129,0.15)',
    borderColor: '#10B981',
  },
  questionTagText: {
    fontSize: 12,
    fontWeight: '900',
    color: '#F5A623',
    letterSpacing: 0.5,
  },
  questionTagTextQualif: {
    color: '#10B981',
  },
  gainPillBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255,255,255,0.08)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  gainPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#FFD700',
  },

  /* Chrono */
  chronoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(245,166,35,0.12)',
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#F5A623',
  },
  chronoBoxAlert: {
    backgroundColor: 'rgba(239,68,68,0.25)',
    borderColor: '#EF4444',
  },
  chronoDigits: {
    fontSize: 18,
    fontWeight: '900',
    color: '#F5A623',
    fontVariant: ['tabular-nums'],
    letterSpacing: 0.5,
  },
  chronoDigitsAlert: {
    color: '#EF4444',
  },
  alertBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#DC2626',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 4,
    marginTop: 6,
  },
  alertBannerText: {
    fontSize: 11,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.6,
  },
  feedbackBannerCorrect: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#059669',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 4,
    marginTop: 6,
  },
  feedbackBannerWrong: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#DC2626',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 4,
    marginTop: 6,
  },
  feedbackBannerText: {
    fontSize: 11,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },

  /* ── Cadre Question ── */
  questionFrame: {
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: 'rgba(245,166,35,0.3)',
    marginBottom: 12,
  },
  questionFrameGradient: {
    padding: 16,
    minHeight: 90,
    justifyContent: 'center',
  },
  questionTitleText: {
    fontSize: 17,
    fontWeight: '800',
    color: '#FFFFFF',
    textAlign: 'center',
    lineHeight: 24,
  },

  /* ── 4 Réponses A, B, C, D ── */
  answersList: {
    gap: 10,
    marginBottom: 10,
  },
  ansButton: {
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  ansCard: {},
  ansCardSelected: {
    borderColor: '#38BDF8',
    borderWidth: 2,
  },
  ansCardCorrect: {
    borderColor: '#34D399',
    borderWidth: 2,
  },
  ansCardWrong: {
    borderColor: '#EF4444',
    borderWidth: 2,
  },
  ansGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 13,
    paddingHorizontal: 14,
    gap: 12,
  },
  ansLetterBox: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  ansLetterText: {
    fontSize: 15,
    fontWeight: '900',
  },
  ansText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
    lineHeight: 20,
  },

  /* ── Footer Épuré ── */
  stageFooter: {
    alignItems: 'center',
    paddingTop: 4,
  },
  qualificationThresholdIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.06)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  qualificationThresholdText: {
    fontSize: 11,
    fontWeight: '800',
    color: 'rgba(255,255,255,0.8)',
    letterSpacing: 0.4,
  },

  /* ── Modal Quit ── */
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  quitModalBox: {
    width: '100%',
    maxWidth: 320,
    borderRadius: 18,
    overflow: 'hidden',
  },
  quitModalGradient: {
    padding: 20,
    alignItems: 'center',
  },
  quitModalTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  quitModalText: {
    fontSize: 13,
    color: '#94A3B8',
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 18,
  },
  quitModalBtnRow: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
  },
  quitCancelBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: '#1E293B',
    alignItems: 'center',
  },
  quitCancelText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  quitConfirmBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: '#DC2626',
    alignItems: 'center',
  },
  quitConfirmText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  /* ── Écran Résultats ── */
  resultsHeader: {
    paddingTop: 16,
    paddingBottom: 20,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  resultsTopBar: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  resultsBadgeWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.12)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  resultsBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  verdictIconBox: {
    marginBottom: 10,
  },
  verdictCircle: {
    width: 76,
    height: 76,
    borderRadius: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  verdictTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.5,
    marginBottom: 4,
    textAlign: 'center',
  },
  verdictSub: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.75)',
    textAlign: 'center',
    marginBottom: 16,
    paddingHorizontal: 16,
  },
  podiumRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 16,
    width: '100%',
    justifyContent: 'space-around',
  },
  podiumStat: {
    alignItems: 'center',
  },
  podiumLabel: {
    fontSize: 9,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.5)',
    marginBottom: 2,
  },
  podiumVal: {
    fontSize: 16,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  podiumDivider: {
    width: 1,
    height: 28,
    backgroundColor: 'rgba(255,255,255,0.15)',
  },
  goldDivider: {
    height: 3,
    backgroundColor: '#F5A623',
    width: '100%',
  },

  /* Scroll Résultats */
  resultsScroll: {
    flex: 1,
    backgroundColor: '#F4F8FF',
  },
  resultsScrollContainer: {
    padding: 16,
  },
  bonusCard: {
    borderRadius: 14,
    overflow: 'hidden',
    marginBottom: 14,
  },
  bonusGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    gap: 12,
  },
  bonusTitle: {
    fontSize: 11,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.6,
  },
  bonusAmount: {
    fontSize: 16,
    fontWeight: '900',
    color: '#FFD700',
  },
  bonusSub: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.85)',
  },

  cagnotteCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0F172A',
    borderRadius: 14,
    padding: 14,
    gap: 12,
    marginBottom: 14,
  },
  cagnotteIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(245,166,35,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cagnotteTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: '#F5A623',
  },
  cagnotteAmount: {
    fontSize: 18,
    fontWeight: '900',
    color: '#34D399',
  },
  cagnotteBadge: {
    backgroundColor: 'rgba(52,211,153,0.15)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  cagnotteBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#34D399',
  },

  withdrawalInfoCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#E8F0FE',
    borderRadius: 12,
    padding: 14,
    gap: 10,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#C2D9FC',
  },
  withdrawalInfoTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#142E75',
    marginBottom: 2,
  },
  withdrawalInfoText: {
    fontSize: 12,
    color: '#334155',
    lineHeight: 18,
  },

  actionCardSuccess: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
  },
  unlockRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(16,185,129,0.1)',
    padding: 12,
    borderRadius: 10,
    marginBottom: 14,
  },
  unlockText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#065F46',
  },
  btnPrimary: {
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 8,
  },
  btnPrimaryGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 12,
  },
  btnPrimaryText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#FFFFFF',
  },

  actionCardFailure: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
  },
  btnSecondary: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    backgroundColor: '#F1F5F9',
    borderRadius: 12,
    marginTop: 6,
  },
  btnSecondaryText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#142E75',
  },
});
