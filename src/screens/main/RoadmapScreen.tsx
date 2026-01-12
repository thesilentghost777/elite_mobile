// screens/main/RoadmapScreen.tsx
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  RefreshControl,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS } from '../../constants/theme';
import { useAuthStore } from '../../store/authStore';
import { api } from '../../services/api';

interface Pack {
  id: number;
  nom: string;
  prix_points: number;
}

interface RoadmapStep {
  id: number;
  ordre: number;
  titre: string;
  description: string;
  type: 'formation' | 'certification' | 'stage' | 'experience' | 'diplome' | 'projet';
  duree_semaines?: number;
  obligatoire: boolean;
  pack_recommande?: Pack;
}

interface Roadmap {
  id: number;
  titre: string;
  description: string;
  niveau_depart: string;
  duree_estimee_mois?: number;
  steps: RoadmapStep[];
}

interface RoadmapData {
  profile: {
    id: number;
    nom: string;
    secteur: string;
  };
  roadmap: Roadmap;
}

export const RoadmapScreen = ({ navigation }: any) => {
  const { user } = useAuthStore();
  const [roadmapData, setRoadmapData] = useState<RoadmapData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadRoadmap = async () => {
    try {
      const response = await api.getMyRoadmap();
      setRoadmapData(response.data.data);
    } catch (error: any) {
      if (error.response?.status === 422) {
        Alert.alert(
          'Aucune roadmap',
          'Vous devez d\'abord choisir un profil de carrière.',
          [
            {
              text: 'Choisir un profil',
              onPress: () => navigation.navigate('Correspondence'),
            },
            { text: 'Plus tard', style: 'cancel' },
          ]
        );
      } else {
        Alert.alert('Erreur', 'Impossible de charger votre roadmap.');
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadRoadmap();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    loadRoadmap();
  };

  const getStepIcon = (type: string) => {
    switch (type) {
      case 'formation':
        return 'school';
      case 'certification':
        return 'ribbon';
      case 'stage':
        return 'briefcase';
      case 'experience':
        return 'business';
      case 'diplome':
        return 'medal';
      case 'projet':
        return 'construct';
      default:
        return 'checkmark-circle';
    }
  };

  const getStepColor = (type: string) => {
    switch (type) {
      case 'formation':
        return ['#667eea', '#764ba2'];
      case 'certification':
        return ['#f093fb', '#f5576c'];
      case 'stage':
        return ['#4facfe', '#00f2fe'];
      case 'experience':
        return ['#ffd89b', '#19547b'];
      case 'diplome':
        return ['#a8edea', '#fed6e3'];
      case 'projet':
        return ['#fa709a', '#fee140'];
      default:
        return [COLORS.gray400, COLORS.gray400];
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centerContent}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>Chargement de votre roadmap...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!roadmapData) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centerContent}>
          <View style={styles.emptyIconContainer}>
            <Ionicons name="map-outline" size={80} color={COLORS.primary} />
          </View>
          <Text style={styles.emptyTitle}>Aucune roadmap</Text>
          <Text style={styles.emptyText}>
            Complétez le formulaire de correspondance pour obtenir votre parcours personnalisé.
          </Text>
          <TouchableOpacity
            style={styles.button}
            onPress={() => navigation.navigate('Correspondence')}
          >
            <Text style={styles.buttonText}>Commencer</Text>
            <Ionicons name="arrow-forward" size={20} color={COLORS.white} />
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const { profile, roadmap } = roadmapData;

  return (
    <SafeAreaProvider>
        <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Header avec gradient */}
        <LinearGradient
          colors={[COLORS.primary, '#667eea']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.header}
        >
          <View>
            <Text style={styles.greeting}>Votre Parcours</Text>
            <Text style={styles.profileName}>{profile.nom}</Text>
            <View style={styles.secteurBadge}>
              <Ionicons name="briefcase" size={14} color={COLORS.white} />
              <Text style={styles.secteur}>{profile.secteur}</Text>
            </View>
          </View>
        </LinearGradient>

        {/* Roadmap Info Card avec shadow amélioré */}
        <View style={styles.infoCard}>
          <View style={styles.cardHeader}>
            <Ionicons name="map" size={24} color={COLORS.primary} />
            <Text style={styles.roadmapTitle}>{roadmap.titre}</Text>
          </View>
          {roadmap.description && (
            <Text style={styles.roadmapDescription}>{roadmap.description}</Text>
          )}
          <View style={styles.infoRow}>
            <View style={styles.infoItem}>
              <View style={styles.infoIconContainer}>
                <Ionicons name="school-outline" size={22} color={COLORS.primary} />
              </View>
              <Text style={styles.infoLabel}>Niveau</Text>
              <Text style={styles.infoValue}>{roadmap.niveau_depart}</Text>
            </View>
            {roadmap.duree_estimee_mois && (
              <View style={styles.infoItem}>
                <View style={styles.infoIconContainer}>
                  <Ionicons name="time-outline" size={22} color={COLORS.primary} />
                </View>
                <Text style={styles.infoLabel}>Durée</Text>
                <Text style={styles.infoValue}>{roadmap.duree_estimee_mois} mois</Text>
              </View>
            )}
            <View style={styles.infoItem}>
              <View style={styles.infoIconContainer}>
                <Ionicons name="list-outline" size={22} color={COLORS.primary} />
              </View>
              <Text style={styles.infoLabel}>Étapes</Text>
              <Text style={styles.infoValue}>{roadmap.steps.length}</Text>
            </View>
          </View>
        </View>

        {/* Steps Timeline avec design moderne */}
        <View style={styles.stepsContainer}>
          <Text style={styles.sectionTitle}>
            <Ionicons name="git-commit" size={20} color={COLORS.primary} /> Étapes du parcours
          </Text>
          {roadmap.steps.map((step, index) => (
            <View key={step.id} style={styles.stepWrapper}>
              {/* Timeline connector avec style amélioré */}
              {index < roadmap.steps.length - 1 && (
                <View style={styles.timelineConnector}>
                  <View style={styles.timelineDot} />
                </View>
              )}

              <View style={styles.stepCard}>
                {/* Step Number & Icon avec gradient */}
                <View style={styles.stepHeader}>
                  <LinearGradient
                    colors={getStepColor(step.type)}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.stepIconContainer}
                  >
                    <Ionicons
                      name={getStepIcon(step.type) as any}
                      size={26}
                      color={COLORS.white}
                    />
                  </LinearGradient>
                  <View style={styles.stepHeaderText}>
                    <View>
                      <Text style={styles.stepNumber}>Étape {step.ordre}</Text>
                      <Text style={styles.stepType}>{step.type}</Text>
                    </View>
                    {step.obligatoire && (
                      <View style={styles.obligatoryBadge}>
                        <Ionicons name="star" size={12} color="#F57C00" />
                        <Text style={styles.obligatoryText}>Obligatoire</Text>
                      </View>
                    )}
                  </View>
                </View>

                {/* Step Content */}
                <View style={styles.stepContent}>
                  <Text style={styles.stepTitle}>{step.titre}</Text>
                  <Text style={styles.stepDescription}>{step.description}</Text>

                  {/* Step Meta Info avec icônes */}
                  {step.duree_semaines && (
                    <View style={styles.durationBadge}>
                      <Ionicons name="calendar" size={14} color={COLORS.primary} />
                      <Text style={styles.durationText}>
                        {step.duree_semaines} semaine{step.duree_semaines > 1 ? 's' : ''}
                      </Text>
                    </View>
                  )}

                  {/* Recommended Pack avec design amélioré */}
                  {step.pack_recommande && (
                    <TouchableOpacity
                      style={styles.packCard}
                      onPress={() =>
                        navigation.navigate('PackDetails', {
                          id: step.pack_recommande!.id,
                        })
                      }
                      activeOpacity={0.7}
                    >
                      <View style={styles.packIconWrapper}>
                        <LinearGradient
                          colors={['#667eea', '#764ba2']}
                          style={styles.packIconGradient}
                        >
                          <Ionicons name="book" size={20} color={COLORS.white} />
                        </LinearGradient>
                      </View>
                      <View style={styles.packInfo}>
                        <Text style={styles.packLabel}>Formation recommandée</Text>
                        <Text style={styles.packName}>{step.pack_recommande.nom}</Text>
                      </View>
                      <View style={styles.packAction}>
                        <View style={styles.packPriceContainer}>
                          <Text style={styles.packPrice}>
                            {step.pack_recommande.prix_points}
                          </Text>
                          <Text style={styles.packPriceLabel}>pts</Text>
                        </View>
                        <Ionicons
                          name="chevron-forward"
                          size={20}
                          color={COLORS.primary}
                        />
                      </View>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
  </SafeAreaView>
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyIconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: COLORS.primary + '15',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: COLORS.gray600,
  },
  emptyTitle: {
    fontSize: 26,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 16,
    color: COLORS.gray600,
    textAlign: 'center',
    marginBottom: 32,
    paddingHorizontal: 40,
    lineHeight: 24,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 36,
    paddingVertical: 16,
    borderRadius: 14,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  buttonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '600',
  },
  header: {
    padding: 24,
    paddingTop: 16,
    paddingBottom: 28,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  greeting: {
    fontSize: 14,
    color: COLORS.white,
    opacity: 0.9,
    marginBottom: 6,
    fontWeight: '500',
  },
  profileName: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.white,
    marginBottom: 10,
  },
  secteurBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    alignSelf: 'flex-start',
  },
  secteur: {
    fontSize: 13,
    color: COLORS.white,
    fontWeight: '600',
  },
  infoCard: {
    margin: 20,
    marginTop: -20,
    padding: 20,
    backgroundColor: COLORS.white,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 5,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 10,
  },
  roadmapTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1a1a1a',
    flex: 1,
  },
  roadmapDescription: {
    fontSize: 14,
    color: COLORS.gray600,
    marginBottom: 20,
    lineHeight: 22,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  infoItem: {
    flex: 1,
    alignItems: 'center',
  },
  infoIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.primary + '15',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  infoLabel: {
    fontSize: 12,
    color: COLORS.gray500,
    marginTop: 4,
    fontWeight: '500',
  },
  infoValue: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1a1a1a',
    marginTop: 4,
  },
  stepsContainer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 20,
  },
  stepWrapper: {
    position: 'relative',
    marginBottom: 16,
  },
  timelineConnector: {
    position: 'absolute',
    left: 24,
    top: 64,
    bottom: -16,
    width: 3,
    backgroundColor: '#e8e8e8',
    zIndex: 0,
    borderRadius: 2,
  },
  timelineDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.primary,
    position: 'absolute',
    left: -2.5,
    top: '50%',
  },
  stepCard: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 18,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
    zIndex: 1,
    borderWidth: 1,
    borderColor: '#f5f5f5',
  },
  stepHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  stepIconContainer: {
    width: 52,
    height: 52,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  stepHeaderText: {
    flex: 1,
    marginLeft: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stepNumber: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 2,
  },
  stepType: {
    fontSize: 12,
    color: COLORS.gray500,
    textTransform: 'capitalize',
    fontWeight: '500',
  },
  obligatoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FFF3E0',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  obligatoryText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#F57C00',
  },
  stepContent: {
    paddingLeft: 66,
  },
  stepTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 8,
    lineHeight: 24,
  },
  stepDescription: {
    fontSize: 14,
    color: COLORS.gray600,
    lineHeight: 22,
    marginBottom: 12,
  },
  durationBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.primary + '10',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    alignSelf: 'flex-start',
    marginBottom: 12,
  },
  durationText: {
    fontSize: 13,
    color: COLORS.primary,
    fontWeight: '600',
  },
  packCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    padding: 14,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: COLORS.primary + '25',
  },
  packIconWrapper: {
    marginRight: 12,
  },
  packIconGradient: {
    width: 42,
    height: 42,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  packInfo: {
    flex: 1,
  },
  packLabel: {
    fontSize: 11,
    color: COLORS.gray500,
    marginBottom: 3,
    fontWeight: '500',
  },
  packName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1a1a1a',
  },
  packAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  packPriceContainer: {
    alignItems: 'flex-end',
  },
  packPrice: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.primary,
  },
  packPriceLabel: {
    fontSize: 11,
    color: COLORS.gray500,
    fontWeight: '500',
  },
});