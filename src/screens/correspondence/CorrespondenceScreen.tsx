import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, SPACING, RADIUS } from '../../constants/theme';
import { Button, AlertModal } from '../../components';
import { useCorrespondenceStore } from '../../store/correspondenceStore';
import { useAuthStore } from '../../store/authStore';

interface CorrespondenceScreenProps {
  navigation: any;
}

export const CorrespondenceScreen: React.FC<CorrespondenceScreenProps> = ({ navigation }) => {
  const {
    questionCategories,
    currentCategoryIndex,
    responses,
    isLoading,
    fetchQuestions,
    setResponse,
    nextCategory,
    prevCategory,
    submitResponses,
  } = useCorrespondenceStore();
  const { refreshProfile } = useAuthStore();

  const [alert, setAlert] = useState<{
    visible: boolean;
    type: 'success' | 'error';
    title: string;
    message: string;
  }>({ visible: false, type: 'error', title: '', message: '' });

  // ✅ FIX: Guard contre le double submit
  const isSubmittingRef = useRef(false);
  const scrollRef = useRef<ScrollView>(null);

  useEffect(() => {
    fetchQuestions();
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  }, [currentCategoryIndex]);

  const currentCategory = questionCategories[currentCategoryIndex];
  const isLastCategory = currentCategoryIndex === questionCategories.length - 1;

  const getSelectedAnswer = (questionId: number) => {
    const response = responses.find((r) => r.question_id === questionId);
    return response?.answer_id;
  };

  const canProceed = () => {
    if (!currentCategory) return false;
    return currentCategory.questions.every((q) =>
      responses.some((r) => r.question_id === q.id)
    );
  };

  const handleNext = async () => {
    if (!canProceed()) {
      setAlert({
        visible: true,
        type: 'error',
        title: 'Questions requises',
        message: 'Veuillez répondre à toutes les questions avant de continuer.',
      });
      return;
    }

    if (isLastCategory) {
      // ✅ FIX: Bloquer tout double appel
      if (isSubmittingRef.current) {
        console.log('Soumission déjà en cours, ignoré');
        return;
      }
      isSubmittingRef.current = true;

      try {
        await submitResponses();

        // ✅ FIX: Naviguer AVANT refreshProfile pour que l'écran change immédiatement
        // et que l'utilisateur ne puisse plus retapper "Terminer"
        navigation.replace('CorrespondenceResults');

        // refreshProfile en arrière-plan pour mettre à jour le state global
        refreshProfile().catch((e) => console.warn('refreshProfile error:', e));
      } catch (error: any) {
        // ✅ FIX: Reset le guard seulement en cas d'erreur
        isSubmittingRef.current = false;
        setAlert({
          visible: true,
          type: 'error',
          title: 'Erreur',
          message: error.message || 'Erreur lors de la soumission.',
        });
      }
    } else {
      nextCategory();
    }
  };

  if (isLoading || !currentCategory) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Chargement des questions...</Text>
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container}>
        <LinearGradient
          colors={[COLORS.primary, COLORS.primaryLight]}
          style={styles.header}
        >
          <Text style={styles.title}>Formulaire de Correspondance</Text>
          <Text style={styles.subtitle}>Découvrez votre profil idéal</Text>
          <View style={styles.progressContainer}>
            <View style={styles.progressBar}>
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${((currentCategoryIndex + 1) / questionCategories.length) * 100}%`,
                  },
                ]}
              />
            </View>
            <Text style={styles.progressText}>
              {currentCategoryIndex + 1} / {questionCategories.length}
            </Text>
          </View>
        </LinearGradient>

        <ScrollView
          ref={scrollRef}
          style={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.categoryHeader}>
            <Ionicons name="help-circle" size={24} color={COLORS.primary} />
            <Text style={styles.categoryTitle}>{currentCategory.nom}</Text>
          </View>

          {currentCategory.description && (
            <Text style={styles.categoryDescription}>{currentCategory.description}</Text>
          )}

          {currentCategory.questions.map((question, index) => (
            <View key={question.id} style={styles.questionCard}>
              <View style={styles.questionHeader}>
                <View style={styles.questionNumber}>
                  <Text style={styles.questionNumberText}>{index + 1}</Text>
                </View>
                <Text style={styles.questionText}>
                  {question.question}
                  <Text style={styles.required}> *</Text>
                </Text>
              </View>
              <View style={styles.answersContainer}>
                {question.answers.map((answer) => {
                  const isSelected = getSelectedAnswer(question.id) === answer.id;
                  return (
                    <TouchableOpacity
                      key={answer.id}
                      style={[
                        styles.answerOption,
                        isSelected && styles.answerOptionSelected,
                      ]}
                      onPress={() => setResponse(question.id, answer.id)}
                    >
                      <View style={[styles.radio, isSelected && styles.radioSelected]}>
                        {isSelected && <View style={styles.radioInner} />}
                      </View>
                      <Text
                        style={[
                          styles.answerText,
                          isSelected && styles.answerTextSelected,
                        ]}
                      >
                        {answer.texte}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          ))}

          <View style={styles.actions}>
            {currentCategoryIndex > 0 && (
              <Button
                title="Précédent"
                variant="outline"
                onPress={prevCategory}
                style={{ flex: 1, marginRight: SPACING.sm }}
              />
            )}
            <Button
              title={isLastCategory ? 'Terminer' : 'Suivant'}
              onPress={handleNext}
              loading={isLoading}
              gradient
              disabled={!canProceed()}
              style={{ flex: 1 }}
            />
          </View>
        </ScrollView>

        <AlertModal
          visible={alert.visible}
          type={alert.type}
          title={alert.title}
          message={alert.message}
          onClose={() => setAlert({ ...alert, visible: false })}
        />
      </SafeAreaView>
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
  },
  loadingText: {
    marginTop: SPACING.lg,
    fontSize: FONTS.sizes.lg,
    color: COLORS.gray500,
  },
  header: {
    paddingTop: 30,
    paddingBottom: SPACING.xs,
    paddingHorizontal: SPACING.lg,
    borderBottomLeftRadius: RADIUS.xxl,
    borderBottomRightRadius: RADIUS.xxl,
  },
  title: {
    fontSize: FONTS.sizes.xxl,
    fontWeight: 'bold',
    color: COLORS.white,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: FONTS.sizes.md,
    color: 'rgba(255,255,255,0.8)',
    textAlign: 'center',
    marginTop: SPACING.xs,
    marginBottom: SPACING.lg,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  progressBar: {
    flex: 1,
    height: 8,
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderRadius: RADIUS.full,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.full,
  },
  progressText: {
    fontSize: FONTS.sizes.md,
    color: COLORS.white,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    padding: SPACING.lg,
  },
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  categoryTitle: {
    fontSize: FONTS.sizes.xl,
    fontWeight: 'bold',
    color: COLORS.black,
    marginLeft: SPACING.sm,
  },
  categoryDescription: {
    fontSize: FONTS.sizes.md,
    color: COLORS.gray600,
    marginBottom: SPACING.lg,
    lineHeight: 20,
  },
  questionCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  questionHeader: {
    flexDirection: 'row',
    marginBottom: SPACING.md,
  },
  questionNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.sm,
  },
  questionNumberText: {
    fontSize: FONTS.sizes.sm,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  questionText: {
    flex: 1,
    fontSize: FONTS.sizes.lg,
    fontWeight: '600',
    color: COLORS.black,
    lineHeight: 24,
  },
  required: {
    color: COLORS.error,
  },
  answersContainer: {
    gap: SPACING.sm,
  },
  answerOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    backgroundColor: COLORS.gray50,
    borderRadius: RADIUS.lg,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  answerOptionSelected: {
    backgroundColor: `${COLORS.primary}10`,
    borderColor: COLORS.primary,
  },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: COLORS.gray300,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  radioSelected: {
    borderColor: COLORS.primary,
  },
  radioInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: COLORS.primary,
  },
  answerText: {
    flex: 1,
    fontSize: FONTS.sizes.md,
    color: COLORS.gray600,
  },
  answerTextSelected: {
    color: COLORS.primary,
    fontWeight: '600',
  },
  actions: {
    flexDirection: 'row',
    marginTop: SPACING.lg,
    marginBottom: SPACING.xxl,
  },
});