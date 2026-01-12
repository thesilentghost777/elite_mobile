import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../../constants/theme';
import { Button, Card } from '../../components';
import { useCourseStore } from '../../store/courseStore';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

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

  useEffect(() => {
    loadQuiz();
  }, [chapterId]);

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
        const newAnswers = [...prev];
        newAnswers[existing] = { question_id: questionId, answer_id: answerId };
        return newAnswers;
      }
      return [...prev, { question_id: questionId, answer_id: answerId }];
    });
  };

  const getSelectedAnswer = (questionId: number) => {
    return answers.find(a => a.question_id === questionId)?.answer_id;
  };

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

  if (loading) {
    return (
      <View style={styles.container}>
        <LinearGradient colors={[COLORS.warning, '#FFB347']} style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color={COLORS.white} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Chargement...</Text>
          <View style={{ width: 24 }} />
        </LinearGradient>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      </View>
    );
  }

  if (!quiz) {
    return null;
  }

  if (showResults && results) {
    return (
      <View style={styles.container}>
        <LinearGradient 
          colors={results.reussi ? [COLORS.success, '#4CAF50'] : [COLORS.error, '#E57373']} 
          style={styles.header}
        >
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color={COLORS.white} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Résultats</Text>
          <View style={{ width: 24 }} />
        </LinearGradient>

        <ScrollView style={styles.content} contentContainerStyle={styles.resultsContent}>
          <Card style={styles.scoreCard}>
            <View style={[
              styles.scoreCircle,
              { backgroundColor: results.reussi ? COLORS.success : COLORS.error }
            ]}>
              <Text style={styles.scoreValue}>{results.note.toFixed(1)}</Text>
              <Text style={styles.scoreMax}>/{results.note_sur}</Text>
            </View>
            <Text style={[
              styles.scoreMessage,
              { color: results.reussi ? COLORS.success : COLORS.error }
            ]}>
              {results.reussi ? 'Félicitations !' : 'Échec'}
            </Text>
            <Text style={styles.scoreDetails}>
              {results.bonnes_reponses} bonnes réponses sur {results.total_questions}
            </Text>
          </Card>

          {results.reussi ? (
            <Card style={styles.successCard}>
              <Ionicons name="checkmark-circle" size={48} color={COLORS.success} />
              <Text style={styles.successTitle}>Chapitre validé !</Text>
              {results.chapitre_suivant_debloque && (
                <Text style={styles.successText}>
                  Le chapitre suivant a été débloqué.
                </Text>
              )}
              <Button
                title="Continuer"
                onPress={() => navigation.goBack()}
                style={styles.successButton}
              />
            </Card>
          ) : (
            <Card style={styles.failCard}>
              <Ionicons name="close-circle" size={48} color={COLORS.error} />
              <Text style={styles.failTitle}>Quiz non validé</Text>
              <Text style={styles.failText}>
                Vous devez obtenir au moins 14/20 pour valider ce chapitre.
              </Text>
              
              {results.options && (
                <View style={styles.optionsContainer}>
                  <TouchableOpacity
                    style={styles.optionButton}
                    onPress={() => {
                      setShowResults(false);
                      setAnswers([]);
                      setCurrentQuestion(0);
                    }}
                  >
                    <Ionicons name="refresh" size={24} color={COLORS.primary} />
                    <Text style={styles.optionText}>Recommencer le quiz</Text>
                  </TouchableOpacity>
                  
                  {results.note >= 10 && results.options.parrainage_requis && (
                    <TouchableOpacity
                      style={[styles.optionButton, styles.optionButtonAlt]}
                      onPress={() => navigation.navigate('Referral')}
                    >
                      <Ionicons name="people" size={24} color={COLORS.secondary} />
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.optionText, { color: COLORS.secondary }]}>
                          Parrainer {results.options.parrainage_requis} personnes pour débloquer
                        </Text>
                        <Text style={styles.optionHint}>
                          ({results.options.filleuls_actuels} filleuls actuellement)
                        </Text>
                      </View>
                    </TouchableOpacity>
                  )}
                </View>
              )}
            </Card>
          )}

          {/* Corrections */}
          {results.corrections && results.corrections.length > 0 && (
            <View style={styles.correctionsSection}>
              <Text style={styles.correctionsTitle}>Corrections</Text>
              {results.corrections.map((correction: any, index: number) => (
                <Card 
                  key={index} 
                  style={[
                    styles.correctionCard,
                    correction.correct ? styles.correctionCorrect : styles.correctionWrong
                  ]}
                >
                  <View style={styles.correctionHeader}>
                    <Ionicons 
                      name={correction.correct ? 'checkmark-circle' : 'close-circle'} 
                      size={20} 
                      color={correction.correct ? COLORS.success : COLORS.error} 
                    />
                    <Text style={styles.correctionQuestion}>
                      Question {index + 1}
                    </Text>
                  </View>
                  {correction.explication && (
                    <Text style={styles.correctionExplanation}>
                      {correction.explication}
                    </Text>
                  )}
                </Card>
              ))}
            </View>
          )}
        </ScrollView>
      </View>
    );
  }

  const question = quiz.questions[currentQuestion];

  return (
    <SafeAreaProvider>
        <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={[COLORS.warning, '#FFB347']}
        style={styles.header}
      >
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => {
            Alert.alert(
              'Quitter le quiz',
              'Êtes-vous sûr de vouloir quitter ? Votre progression sera perdue.',
              [
                { text: 'Annuler', style: 'cancel' },
                { text: 'Quitter', style: 'destructive', onPress: () => navigation.goBack() }
              ]
            );
          }}
        >
          <Ionicons name="close" size={24} color={COLORS.white} />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>{quiz.titre}</Text>
          <Text style={styles.headerSubtitle}>
            Question {currentQuestion + 1}/{quiz.questions.length}
          </Text>
        </View>
        <View style={{ width: 24 }} />
      </LinearGradient>

      {/* Progress */}
      <View style={styles.progressContainer}>
        <View style={styles.progressBar}>
          <View 
            style={[
              styles.progressFill, 
              { width: `${((currentQuestion + 1) / quiz.questions.length) * 100}%` }
            ]} 
          />
        </View>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <Card style={styles.questionCard}>
          <Text style={styles.questionNumber}>Question {currentQuestion + 1}</Text>
          <Text style={styles.questionText}>{question.enonce}</Text>
        </Card>

        <View style={styles.answersContainer}>
          {question.answers.map((answer: any) => (
            <TouchableOpacity
              key={answer.id}
              style={[
                styles.answerCard,
                getSelectedAnswer(question.id) === answer.id && styles.answerCardSelected
              ]}
              onPress={() => handleSelectAnswer(question.id, answer.id)}
            >
              <View style={[
                styles.answerRadio,
                getSelectedAnswer(question.id) === answer.id && styles.answerRadioSelected
              ]}>
                {getSelectedAnswer(question.id) === answer.id && (
                  <Ionicons name="checkmark" size={16} color={COLORS.white} />
                )}
              </View>
              <Text style={[
                styles.answerText,
                getSelectedAnswer(question.id) === answer.id && styles.answerTextSelected
              ]}>
                {answer.texte}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Navigation */}
        <View style={styles.quizNavigation}>
          {currentQuestion > 0 && (
            <Button
              title="Précédent"
              variant="outline"
              onPress={() => setCurrentQuestion(prev => prev - 1)}
              style={styles.navButtonQuiz}
            />
          )}
          <View style={{ flex: 1 }} />
          {currentQuestion < quiz.questions.length - 1 ? (
            <Button
              title="Suivant"
              onPress={() => setCurrentQuestion(prev => prev + 1)}
              disabled={!getSelectedAnswer(question.id)}
              style={styles.navButtonQuiz}
            />
          ) : (
            <Button
              title="Terminer"
              onPress={handleSubmit}
              loading={submitting}
              disabled={answers.length < quiz.questions.length}
              style={styles.navButtonQuiz}
            />
          )}
        </View>
      </ScrollView>
   </SafeAreaView>
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: SPACING.lg,
  },
  backButton: {
    padding: SPACING.xs,
  },
  headerContent: {
    flex: 1,
    marginHorizontal: SPACING.md,
  },
  headerTitle: {
    fontSize: FONTS.sizes.lg,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  headerSubtitle: {
    fontSize: FONTS.sizes.sm,
    color: 'rgba(255,255,255,0.8)',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  progressContainer: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.white,
    ...SHADOWS.medium,
  },
  progressBar: {
    height: 6,
    backgroundColor: COLORS.gray200,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.warning,
    borderRadius: 3,
  },
  content: {
    flex: 1,
    padding: SPACING.lg,
  },
  questionCard: {
    marginBottom: SPACING.lg,
  },
  questionNumber: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.warning,
    fontWeight: '600',
    marginBottom: SPACING.sm,
  },
  questionText: {
    fontSize: FONTS.sizes.lg,
    fontWeight: '600',
    color: COLORS.black,
    lineHeight: 26,
  },
  answersContainer: {
    gap: SPACING.sm,
  },
  answerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    borderWidth: 2,
    borderColor: 'transparent',
    ...SHADOWS.medium,
  },
  answerCardSelected: {
    borderColor: COLORS.primary,
    backgroundColor: `${COLORS.primary}10`,
  },
  answerRadio: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: COLORS.gray300,
    marginRight: SPACING.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  answerRadioSelected: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primary,
  },
  answerText: {
    flex: 1,
    fontSize: FONTS.sizes.md,
    color: COLORS.gray700,
  },
  answerTextSelected: {
    color: COLORS.primary,
    fontWeight: '500',
  },
  quizNavigation: {
    flexDirection: 'row',
    marginTop: SPACING.xl,
    marginBottom: SPACING.xxl,
  },
  navButtonQuiz: {
    minWidth: 120,
  },
  resultsContent: {
    paddingBottom: SPACING.xxl,
  },
  scoreCard: {
    alignItems: 'center',
    paddingVertical: SPACING.xxl,
  },
  scoreCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.lg,
  },
  scoreValue: {
    fontSize: 36,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  scoreMax: {
    fontSize: FONTS.sizes.lg,
    color: 'rgba(255,255,255,0.8)',
  },
  scoreMessage: {
    fontSize: FONTS.sizes.xxl,
    fontWeight: 'bold',
    marginBottom: SPACING.xs,
  },
  scoreDetails: {
    fontSize: FONTS.sizes.md,
    color: COLORS.gray600,
  },
  successCard: {
    alignItems: 'center',
    paddingVertical: SPACING.xl,
  },
  successTitle: {
    fontSize: FONTS.sizes.xl,
    fontWeight: 'bold',
    color: COLORS.success,
    marginTop: SPACING.md,
  },
  successText: {
    fontSize: FONTS.sizes.md,
    color: COLORS.gray600,
    marginTop: SPACING.sm,
    textAlign: 'center',
  },
  successButton: {
    marginTop: SPACING.xl,
    paddingHorizontal: SPACING.xxl,
  },
  failCard: {
    alignItems: 'center',
    paddingVertical: SPACING.xl,
  },
  failTitle: {
    fontSize: FONTS.sizes.xl,
    fontWeight: 'bold',
    color: COLORS.error,
    marginTop: SPACING.md,
  },
  failText: {
    fontSize: FONTS.sizes.md,
    color: COLORS.gray600,
    marginTop: SPACING.sm,
    textAlign: 'center',
  },
  optionsContainer: {
    width: '100%',
    marginTop: SPACING.xl,
    gap: SPACING.md,
  },
  optionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.lg,
    backgroundColor: `${COLORS.primary}10`,
    borderRadius: RADIUS.xl,
    gap: SPACING.md,
  },
  optionButtonAlt: {
    backgroundColor: `${COLORS.secondary}10`,
  },
  optionText: {
    flex: 1,
    fontSize: FONTS.sizes.md,
    color: COLORS.primary,
    fontWeight: '500',
  },
  optionHint: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.gray500,
    marginTop: SPACING.xs,
  },
  correctionsSection: {
    marginTop: SPACING.xl,
  },
  correctionsTitle: {
    fontSize: FONTS.sizes.lg,
    fontWeight: 'bold',
    color: COLORS.black,
    marginBottom: SPACING.md,
  },
  correctionCard: {
    marginBottom: SPACING.sm,
    borderLeftWidth: 4,
  },
  correctionCorrect: {
    borderLeftColor: COLORS.success,
  },
  correctionWrong: {
    borderLeftColor: COLORS.error,
  },
  correctionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  correctionQuestion: {
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    color: COLORS.black,
  },
  correctionExplanation: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.gray600,
    marginTop: SPACING.sm,
    paddingLeft: SPACING.lg + SPACING.sm,
  },
});