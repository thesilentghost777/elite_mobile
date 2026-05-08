import React, { useEffect, useState } from 'react';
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
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../../constants/theme';
import { Button, Card } from '../../components';
import { useCourseStore } from '../../store/courseStore';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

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

interface QuizScreenProps {
  navigation: any;
  route: any;
}

export const QuizScreen: React.FC<QuizScreenProps> = ({ navigation, route }) => {
  const { chapterId } = route.params;
  const { fetchChapterQuiz, submitQuiz } = useCourseStore();
  const [quiz, setQuiz] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<{ question_id: number; answer_id: number }[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [results, setResults] = useState<any>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => { loadQuiz(); }, [chapterId]);

  const loadQuiz = async () => {
    try {
      setLoading(true);
      const quizData = await fetchChapterQuiz(chapterId);
      setQuiz(quizData);
    } catch (error: any) {
      Alert.alert('Erreur', error.message || 'Erreur lors du chargement du quiz');
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  };

  const handleSelectAnswer = (questionId: number, answerId: number) => {
    setAnswers(prev => {
      const existing = prev.findIndex(a => a.question_id === questionId);
      if (existing >= 0) {
        const updated = [...prev];
        updated[existing] = { question_id: questionId, answer_id: answerId };
        return updated;
      }
      return [...prev, { question_id: questionId, answer_id: answerId }];
    });
  };

  const getSelectedAnswer = (questionId: number) =>
    answers.find(a => a.question_id === questionId)?.answer_id;

  const handleSubmit = async () => {
    if (!quiz) return;
    if (answers.length < quiz.questions.length) {
      Alert.alert('Attention', 'Veuillez répondre à toutes les questions');
      return;
    }
    setSubmitting(true);
    try {
      const result = await submitQuiz(quiz.id, answers);
      setResults(result.data);
      setShowResults(true);
    } catch (error: any) {
      Alert.alert('Erreur', error.response?.data?.message || 'Erreur lors de la soumission');
    } finally {
      setSubmitting(false);
    }
  };

  /* ── LOADING ── */
  if (loading) {
    return (
      <SafeAreaProvider>
        <StatusBar barStyle="light-content" />
        <SafeAreaView style={s.root}>
          <LinearGradient
            colors={['#040D24', '#0A1535', '#0D2060', '#1A3A8F']}
            start={{ x: 0.5, y: 1 }} end={{ x: 0.5, y: 0 }}
            style={s.header}
          >
            <TouchableOpacity style={s.backButton} onPress={() => navigation.goBack()} activeOpacity={0.7}>
              <View style={s.backCircle}>
                <Ionicons name="close" size={18} color="#FFFFFF" />
              </View>
            </TouchableOpacity>
            <Text style={s.headerSuper}>Quiz</Text>
            <Text style={s.headerTitle}>Chargement...</Text>
          </LinearGradient>
          <View style={s.cardLine} />
          <View style={s.loadingContainer}>
            <ActivityIndicator size="large" color="#1A3A8F" />
            <Text style={s.loadingText}>Préparation du quiz...</Text>
          </View>
        </SafeAreaView>
      </SafeAreaProvider>
    );
  }

  if (!quiz) return null;

  /* ── RESULTS ── */
  if (showResults && results) {
    const success = results.reussi;
    return (
      <SafeAreaProvider>
        <StatusBar barStyle="light-content" />
        <SafeAreaView style={s.root}>
          <LinearGradient
            colors={success
              ? ['#040D24', '#0A1535', '#0D3020', '#1A6A3F']
              : ['#040D24', '#0A1535', '#2D0A0A', '#8B1A1A']}
            start={{ x: 0.5, y: 1 }} end={{ x: 0.5, y: 0 }}
            style={s.header}
          >
            <View style={s.diagLeft} />
            <View style={s.diagRight} />
            <View style={s.africaWrap} pointerEvents="none">
              {AFRICA_DOTS.map(([col, row], i) => (
                <View key={i} style={[s.africaDot, { left: col * 10 + 10, top: row * 9 }]} />
              ))}
            </View>

            <TouchableOpacity style={s.backButton} onPress={() => navigation.goBack()} activeOpacity={0.7}>
              <View style={s.backCircle}>
                <Ionicons name="arrow-back" size={18} color="#FFFFFF" />
              </View>
            </TouchableOpacity>

            <Text style={s.headerSuper}>Résultats du quiz</Text>
            <Text style={s.headerTitle}>{success ? 'Félicitations !' : 'Quiz terminé'}</Text>

            {/* Score circle */}
            <View style={[s.scoreCircle, { borderColor: success ? '#34D399' : '#F87171' }]}>
              <Text style={[s.scoreValue, { color: success ? '#34D399' : '#F87171' }]}>
                {results.note.toFixed(1)}
              </Text>
              <Text style={s.scoreMax}>/{results.note_sur}</Text>
            </View>

            <View style={s.scoreStatRow}>
              <View style={s.scoreStat}>
                <Text style={s.scoreStatVal}>{results.bonnes_reponses}</Text>
                <Text style={s.scoreStatLabel}>Bonnes rép.</Text>
              </View>
              <View style={s.scoreStatDivider} />
              <View style={s.scoreStat}>
                <Text style={s.scoreStatVal}>{results.total_questions}</Text>
                <Text style={s.scoreStatLabel}>Questions</Text>
              </View>
              <View style={s.scoreStatDivider} />
              <View style={s.scoreStat}>
                <Text style={[s.scoreStatVal, { color: success ? '#34D399' : '#F87171' }]}>
                  {success ? '✓' : '✗'}
                </Text>
                <Text style={s.scoreStatLabel}>{success ? 'Validé' : 'Échoué'}</Text>
              </View>
            </View>
          </LinearGradient>

          <View style={[s.cardLine, { backgroundColor: success ? '#34D399' : '#F87171' }]} />

          <ScrollView style={s.resultsScroll} showsVerticalScrollIndicator={false}>
            <View style={s.whiteCard}>

              {/* Success card */}
              {success ? (
                <View style={s.resultCard}>
                  <View style={[s.resultIconBox, { backgroundColor: 'rgba(52,211,153,0.12)' }]}>
                    <Ionicons name="checkmark-circle" size={36} color="#34D399" />
                  </View>
                  <Text style={[s.resultTitle, { color: '#1A6A3F' }]}>Chapitre validé !</Text>
                  {results.chapitre_suivant_debloque && (
                    <View style={s.nextChapterBanner}>
                      <Ionicons name="lock-open-outline" size={14} color="#4A90D9" />
                      <Text style={s.nextChapterText}>Le chapitre suivant a été débloqué</Text>
                    </View>
                  )}
                  <TouchableOpacity style={s.primaryBtn} onPress={() => navigation.goBack()} activeOpacity={0.8}>
                    <LinearGradient colors={['#1A3A8F', '#2E6CB8']} style={s.primaryBtnGradient}>
                      <Text style={s.primaryBtnText}>Continuer</Text>
                      <Ionicons name="arrow-forward" size={16} color="#FFFFFF" />
                    </LinearGradient>
                  </TouchableOpacity>
                </View>
              ) : (
                <View style={s.resultCard}>
                  <View style={[s.resultIconBox, { backgroundColor: 'rgba(248,113,113,0.12)' }]}>
                    <Ionicons name="close-circle" size={36} color="#F87171" />
                  </View>
                  <Text style={[s.resultTitle, { color: '#8B1A1A' }]}>Quiz non validé</Text>
                  <Text style={s.resultSub}>
                    Vous devez obtenir au moins 14/20 pour valider ce chapitre.
                  </Text>

                  {results.options && (
                    <View style={s.optionsWrap}>
                      <TouchableOpacity
                        style={s.optionRow}
                        onPress={() => {
                          setShowResults(false);
                          setAnswers([]);
                          setCurrentQuestion(0);
                        }}
                        activeOpacity={0.75}
                      >
                        <View style={[s.optionIconBox, { backgroundColor: 'rgba(74,144,217,0.12)' }]}>
                          <Ionicons name="refresh" size={20} color="#4A90D9" />
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text style={s.optionTitle}>Recommencer le quiz</Text>
                          <Text style={s.optionHint}>Réessayez pour améliorer votre score</Text>
                        </View>
                        <Ionicons name="chevron-forward" size={16} color="#7FA5D0" />
                      </TouchableOpacity>

                      {results.note >= 10 && results.options.parrainage_requis && (
                        <TouchableOpacity
                          style={s.optionRow}
                          onPress={() => navigation.navigate('Referral')}
                          activeOpacity={0.75}
                        >
                          <View style={[s.optionIconBox, { backgroundColor: 'rgba(245,166,35,0.12)' }]}>
                            <Ionicons name="people" size={20} color="#F5A623" />
                          </View>
                          <View style={{ flex: 1 }}>
                            <Text style={s.optionTitle}>
                              Parrainer {results.options.parrainage_requis} personnes
                            </Text>
                            <Text style={s.optionHint}>
                              {results.options.filleuls_actuels} filleuls actuellement
                            </Text>
                          </View>
                          <Ionicons name="chevron-forward" size={16} color="#7FA5D0" />
                        </TouchableOpacity>
                      )}
                    </View>
                  )}
                </View>
              )}

              {/* Corrections */}
              {results.corrections && results.corrections.length > 0 && (
                <View style={s.correctionsSection}>
                  <Text style={s.correctionsTitle}>Corrections</Text>
                  {results.corrections.map((correction: any, index: number) => (
                    <View
                      key={index}
                      style={[
                        s.correctionCard,
                        { borderLeftColor: correction.correct ? '#34D399' : '#F87171' },
                      ]}
                    >
                      <View style={s.correctionHeader}>
                        <View style={[
                          s.correctionIconBox,
                          { backgroundColor: correction.correct ? 'rgba(52,211,153,0.10)' : 'rgba(248,113,113,0.10)' },
                        ]}>
                          <Ionicons
                            name={correction.correct ? 'checkmark' : 'close'}
                            size={14}
                            color={correction.correct ? '#34D399' : '#F87171'}
                          />
                        </View>
                        <Text style={s.correctionQ}>Question {index + 1}</Text>
                      </View>
                      {correction.explication && (
                        <Text style={s.correctionExp}>{correction.explication}</Text>
                      )}
                    </View>
                  ))}
                </View>
              )}

              <View style={{ height: 32 }} />
            </View>
          </ScrollView>
        </SafeAreaView>
      </SafeAreaProvider>
    );
  }

  /* ── QUIZ ── */
  const question = quiz.questions[currentQuestion];
  const progress = ((currentQuestion + 1) / quiz.questions.length) * 100;
  const answeredCount = answers.length;

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="light-content" />
      <SafeAreaView style={s.root}>
        {/* Header */}
        <LinearGradient
          colors={['#040D24', '#0A1535', '#0D2060', '#1A3A8F']}
          start={{ x: 0.5, y: 1 }} end={{ x: 0.5, y: 0 }}
          style={s.header}
        >
          <View style={s.diagLeft} />
          <View style={s.diagRight} />
          <View style={s.africaWrap} pointerEvents="none">
            {AFRICA_DOTS.map(([col, row], i) => (
              <View key={i} style={[s.africaDot, { left: col * 10 + 10, top: row * 9 }]} />
            ))}
          </View>

          <View style={s.quizHeaderRow}>
            <TouchableOpacity
              onPress={() => {
                Alert.alert(
                  'Quitter le quiz',
                  'Êtes-vous sûr de vouloir quitter ? Votre progression sera perdue.',
                  [
                    { text: 'Annuler', style: 'cancel' },
                    { text: 'Quitter', style: 'destructive', onPress: () => navigation.goBack() },
                  ]
                );
              }}
              activeOpacity={0.7}
            >
              <View style={s.backCircle}>
                <Ionicons name="close" size={18} color="#FFFFFF" />
              </View>
            </TouchableOpacity>

            <View style={s.quizHeaderMid}>
              <Text style={s.quizHeaderTitle} numberOfLines={1}>{quiz.titre}</Text>
            </View>

            <View style={s.quizCountBadge}>
              <Text style={s.quizCountText}>
                {currentQuestion + 1}/{quiz.questions.length}
              </Text>
            </View>
          </View>

          {/* Answered pills */}
          <View style={s.quizAnsweredRow}>
            <View style={s.answeredPill}>
              <Ionicons name="checkmark-circle" size={12} color="#34D399" />
              <Text style={s.answeredText}>{answeredCount} répondu(s)</Text>
            </View>
            <View style={s.answeredPill}>
              <Ionicons name="help-circle-outline" size={12} color="rgba(255,255,255,0.6)" />
              <Text style={s.answeredText}>
                {quiz.questions.length - answeredCount} restant(s)
              </Text>
            </View>
          </View>
        </LinearGradient>

        {/* Progress bar */}
        <View style={s.progressWrap}>
          <View style={s.progressTrack}>
            <View style={[s.progressFill, { width: `${progress}%` }]} />
          </View>
          <Text style={s.progressLabel}>{Math.round(progress)}%</Text>
        </View>

        <ScrollView style={s.quizScroll} showsVerticalScrollIndicator={false}>
          <View style={s.whiteCard}>

            {/* Question card */}
            <View style={s.questionCard}>
              <View style={s.questionNumRow}>
                <View style={s.questionNumBadge}>
                  <Text style={s.questionNumText}>Q{currentQuestion + 1}</Text>
                </View>
                <View style={s.questionTypeBadge}>
                  <Text style={s.questionTypeText}>Choix unique</Text>
                </View>
              </View>
              <Text style={s.questionText}>{question.enonce}</Text>
            </View>

            {/* Answers */}
            <View style={s.answersWrap}>
              {question.answers.map((answer: any, ai: number) => {
                const isSelected = getSelectedAnswer(question.id) === answer.id;
                const letters = ['A', 'B', 'C', 'D', 'E'];
                return (
                  <TouchableOpacity
                    key={answer.id}
                    style={[s.answerRow, isSelected && s.answerRowSelected]}
                    onPress={() => handleSelectAnswer(question.id, answer.id)}
                    activeOpacity={0.75}
                  >
                    {isSelected
                      ? <LinearGradient
                          colors={['#1A3A8F', '#2E6CB8']}
                          style={s.answerLetterBox}
                        >
                          <Ionicons name="checkmark" size={14} color="#FFFFFF" />
                        </LinearGradient>
                      : <View style={s.answerLetterBoxEmpty}>
                          <Text style={s.answerLetter}>{letters[ai] || (ai + 1)}</Text>
                        </View>
                    }
                    <Text style={[s.answerText, isSelected && s.answerTextSelected]}>
                      {answer.texte}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Navigation */}
            <View style={s.navRow}>
              {currentQuestion > 0 ? (
                <TouchableOpacity
                  style={s.navBtnOutline}
                  onPress={() => setCurrentQuestion(p => p - 1)}
                  activeOpacity={0.75}
                >
                  <Ionicons name="arrow-back" size={16} color="#4A90D9" />
                  <Text style={s.navBtnOutlineText}>Précédent</Text>
                </TouchableOpacity>
              ) : <View style={{ flex: 1 }} />}

              <View style={{ flex: 1 }} />

              {currentQuestion < quiz.questions.length - 1 ? (
                <TouchableOpacity
                  style={[s.navBtnPrimary, !getSelectedAnswer(question.id) && s.navBtnDisabled]}
                  onPress={() => setCurrentQuestion(p => p + 1)}
                  disabled={!getSelectedAnswer(question.id)}
                  activeOpacity={0.8}
                >
                  <LinearGradient
                    colors={getSelectedAnswer(question.id) ? ['#1A3A8F', '#2E6CB8'] : ['#CBD5E1', '#CBD5E1']}
                    style={s.navBtnGradient}
                  >
                    <Text style={s.navBtnText}>Suivant</Text>
                    <Ionicons name="arrow-forward" size={16} color="#FFFFFF" />
                  </LinearGradient>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity
                  style={[s.navBtnPrimary, answers.length < quiz.questions.length && s.navBtnDisabled]}
                  onPress={handleSubmit}
                  disabled={answers.length < quiz.questions.length || submitting}
                  activeOpacity={0.8}
                >
                  <LinearGradient
                    colors={answers.length >= quiz.questions.length ? ['#1A6A3F', '#34D399'] : ['#CBD5E1', '#CBD5E1']}
                    style={s.navBtnGradient}
                  >
                    {submitting
                      ? <ActivityIndicator size="small" color="#FFFFFF" />
                      : <>
                          <Text style={s.navBtnText}>Terminer</Text>
                          <Ionicons name="checkmark-circle" size={16} color="#FFFFFF" />
                        </>
                    }
                  </LinearGradient>
                </TouchableOpacity>
              )}
            </View>

            {/* Questions dots */}
            <View style={s.dotsRow}>
              {quiz.questions.map((_: any, i: number) => (
                <TouchableOpacity
                  key={i}
                  onPress={() => setCurrentQuestion(i)}
                  style={[
                    s.dot,
                    i === currentQuestion && s.dotActive,
                    answers.find(a => a.question_id === quiz.questions[i].id) && s.dotAnswered,
                  ]}
                />
              ))}
            </View>

            <View style={{ height: 32 }} />
          </View>
        </ScrollView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
};

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#040D24' },

  /* Header */
  header: {
    paddingTop: 20, paddingBottom: 20,
    paddingHorizontal: 20,
    position: 'relative', overflow: 'hidden',
  },
  diagLeft: {
    position: 'absolute', top: 0, left: -80,
    width: W * 0.55, height: H * 0.3,
    backgroundColor: 'rgba(46,108,184,0.12)',
    transform: [{ skewX: '18deg' }], zIndex: 0,
  },
  diagRight: {
    position: 'absolute', top: 0, right: -80,
    width: W * 0.55, height: H * 0.3,
    backgroundColor: 'rgba(46,108,184,0.12)',
    transform: [{ skewX: '-18deg' }], zIndex: 0,
  },
  africaWrap: {
    position: 'absolute', top: 16, right: 24,
    width: 100, height: 100, opacity: 0.07, zIndex: 0,
  },
  africaDot: {
    position: 'absolute', width: 4, height: 4,
    borderRadius: 2, backgroundColor: '#FFFFFF',
  },
  backButton: { alignSelf: 'flex-start', marginBottom: 12, zIndex: 2 },
  backCircle: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.10)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center', justifyContent: 'center',
  },
  headerSuper: {
    fontSize: 11, fontWeight: '600', color: 'rgba(255,255,255,0.45)',
    letterSpacing: 1.5, textTransform: 'uppercase', marginBottom: 4,
  },
  headerTitle: {
    fontSize: 24, fontWeight: '800', color: '#FFFFFF', letterSpacing: 0.3,
  },

  /* Loading */
  loadingContainer: {
    flex: 1, backgroundColor: '#F4F8FF',
    justifyContent: 'center', alignItems: 'center',
  },
  loadingText: { marginTop: 12, fontSize: 14, color: '#7FA5D0', fontWeight: '500' },

  /* Liseré */
  cardLine: { height: 3, backgroundColor: '#2E6CB8' },

  /* Shared white card */
  whiteCard: { flex: 1, backgroundColor: '#F4F8FF', padding: 20 },

  /* Quiz header */
  quizHeaderRow: {
    flexDirection: 'row', alignItems: 'center', zIndex: 1,
  },
  quizHeaderMid: { flex: 1, marginHorizontal: 12 },
  quizHeaderTitle: {
    fontSize: 16, fontWeight: '700', color: '#FFFFFF',
  },
  quizCountBadge: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 10, paddingHorizontal: 10, paddingVertical: 4,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.20)',
  },
  quizCountText: { fontSize: 12, fontWeight: '700', color: '#FFFFFF' },
  quizAnsweredRow: {
    flexDirection: 'row', gap: 10, marginTop: 12, zIndex: 1,
  },
  answeredPill: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: 'rgba(255,255,255,0.08)',
    paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)',
  },
  answeredText: { fontSize: 11, fontWeight: '600', color: 'rgba(255,255,255,0.75)' },

  /* Progress */
  progressWrap: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#0A1535', paddingHorizontal: 20, paddingVertical: 10, gap: 10,
  },
  progressTrack: {
    flex: 1, height: 6, backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 3, overflow: 'hidden',
  },
  progressFill: {
    height: '100%', backgroundColor: '#F5A623', borderRadius: 3,
  },
  progressLabel: { fontSize: 11, fontWeight: '700', color: '#F5A623', width: 34 },

  quizScroll: { flex: 1 },

  /* Question */
  questionCard: {
    backgroundColor: '#FFFFFF', borderRadius: 16,
    padding: 20, marginBottom: 16,
    shadowColor: '#1A3A8F', shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.10, shadowRadius: 8, elevation: 4,
  },
  questionNumRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 14 },
  questionNumBadge: {
    backgroundColor: '#1A3A8F', borderRadius: 8,
    paddingHorizontal: 10, paddingVertical: 4,
  },
  questionNumText: { fontSize: 11, fontWeight: '800', color: '#FFFFFF' },
  questionTypeBadge: {
    backgroundColor: 'rgba(74,144,217,0.10)',
    borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4,
  },
  questionTypeText: { fontSize: 11, fontWeight: '600', color: '#4A90D9' },
  questionText: {
    fontSize: 17, fontWeight: '700', color: '#0A1535', lineHeight: 26,
  },

  /* Answers */
  answersWrap: { gap: 10, marginBottom: 24 },
  answerRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#FFFFFF', borderRadius: 14,
    padding: 14, borderWidth: 2, borderColor: 'transparent',
    shadowColor: '#1A3A8F', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06, shadowRadius: 5, elevation: 2,
    gap: 12,
  },
  answerRowSelected: {
    borderColor: '#1A3A8F', backgroundColor: 'rgba(26,58,143,0.05)',
  },
  answerLetterBox: {
    width: 32, height: 32, borderRadius: 10,
    alignItems: 'center', justifyContent: 'center',
  },
  answerLetterBoxEmpty: {
    width: 32, height: 32, borderRadius: 10,
    backgroundColor: '#F0F5FF', borderWidth: 1.5, borderColor: '#D4E3F5',
    alignItems: 'center', justifyContent: 'center',
  },
  answerLetter: { fontSize: 13, fontWeight: '800', color: '#4A6FA8' },
  answerText: { flex: 1, fontSize: 14, color: '#334155', lineHeight: 20 },
  answerTextSelected: { color: '#1A3A8F', fontWeight: '600' },

  /* Navigation */
  navRow: {
    flexDirection: 'row', alignItems: 'center', marginBottom: 20,
  },
  navBtnOutline: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    borderWidth: 2, borderColor: '#D4E3F5', borderRadius: 12,
    paddingHorizontal: 16, paddingVertical: 12,
    backgroundColor: '#FFFFFF',
  },
  navBtnOutlineText: { fontSize: 14, fontWeight: '700', color: '#4A90D9' },
  navBtnPrimary: { borderRadius: 12, overflow: 'hidden' },
  navBtnDisabled: {},
  navBtnGradient: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 20, paddingVertical: 12, borderRadius: 12,
  },
  navBtnText: { fontSize: 14, fontWeight: '700', color: '#FFFFFF' },

  /* Dots */
  dotsRow: {
    flexDirection: 'row', flexWrap: 'wrap', gap: 6, justifyContent: 'center',
  },
  dot: {
    width: 10, height: 10, borderRadius: 5,
    backgroundColor: '#D4E3F5',
  },
  dotActive: {
    backgroundColor: '#1A3A8F', width: 22, borderRadius: 5,
  },
  dotAnswered: { backgroundColor: '#34D399' },

  /* Score (results header) */
  scoreCircle: {
    width: 110, height: 110, borderRadius: 55,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 3, borderColor: '#34D399',
    alignItems: 'center', justifyContent: 'center',
    alignSelf: 'center', marginTop: 16, marginBottom: 16,
  },
  scoreValue: {
    fontSize: 34, fontWeight: '800', color: '#34D399',
  },
  scoreMax: {
    fontSize: 14, color: 'rgba(255,255,255,0.50)',
  },
  scoreStatRow: {
    flexDirection: 'row', alignItems: 'center',
    alignSelf: 'center', gap: 0, marginBottom: 4,
  },
  scoreStat: { alignItems: 'center', paddingHorizontal: 20 },
  scoreStatVal: { fontSize: 20, fontWeight: '800', color: '#FFFFFF' },
  scoreStatLabel: { fontSize: 11, color: 'rgba(255,255,255,0.50)', marginTop: 2 },
  scoreStatDivider: {
    width: 1, height: 30, backgroundColor: 'rgba(255,255,255,0.15)',
  },

  /* Results white card */
  resultsScroll: { flex: 1 },
  resultCard: {
    backgroundColor: '#FFFFFF', borderRadius: 20,
    padding: 24, alignItems: 'center', marginBottom: 20,
    shadowColor: '#1A3A8F', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.10, shadowRadius: 12, elevation: 5,
  },
  resultIconBox: {
    width: 72, height: 72, borderRadius: 20,
    alignItems: 'center', justifyContent: 'center', marginBottom: 14,
  },
  resultTitle: { fontSize: 22, fontWeight: '800', marginBottom: 8 },
  resultSub: {
    fontSize: 13, color: '#7FA5D0', textAlign: 'center', lineHeight: 20, marginBottom: 16,
  },
  nextChapterBanner: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: 'rgba(74,144,217,0.10)',
    borderRadius: 10, paddingHorizontal: 14, paddingVertical: 8, marginBottom: 20,
  },
  nextChapterText: { fontSize: 13, fontWeight: '600', color: '#4A90D9' },
  primaryBtn: { borderRadius: 14, overflow: 'hidden', width: '100%' },
  primaryBtnGradient: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    paddingVertical: 14, paddingHorizontal: 24, borderRadius: 14,
  },
  primaryBtnText: { fontSize: 15, fontWeight: '800', color: '#FFFFFF' },

  /* Retry options */
  optionsWrap: { width: '100%', gap: 10 },
  optionRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#F8FAFF', borderRadius: 14,
    padding: 14, gap: 12, borderWidth: 1, borderColor: '#EBF2FF',
  },
  optionIconBox: {
    width: 44, height: 44, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center',
  },
  optionTitle: { fontSize: 14, fontWeight: '700', color: '#0A1535', marginBottom: 2 },
  optionHint: { fontSize: 12, color: '#7FA5D0' },

  /* Corrections */
  correctionsSection: { marginTop: 4, marginBottom: 4 },
  correctionsTitle: {
    fontSize: 16, fontWeight: '800', color: '#0A1535', marginBottom: 12,
  },
  correctionCard: {
    backgroundColor: '#FFFFFF', borderRadius: 12,
    padding: 14, marginBottom: 8, borderLeftWidth: 4,
    shadowColor: '#1A3A8F', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06, shadowRadius: 4, elevation: 2,
  },
  correctionHeader: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
  },
  correctionIconBox: {
    width: 26, height: 26, borderRadius: 8,
    alignItems: 'center', justifyContent: 'center',
  },
  correctionQ: { fontSize: 14, fontWeight: '700', color: '#0A1535' },
  correctionExp: {
    fontSize: 12, color: '#7FA5D0', marginTop: 8, lineHeight: 18,
    paddingLeft: 34,
  },
});