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
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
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
        return COLORS.primary;
      case 'certification':
        return '#FF6B6B';
      case 'stage':
        return '#4ECDC4';
      case 'experience':
        return '#FFD93D';
      case 'diplome':
        return '#95E1D3';
      case 'projet':
        return '#F38181';
      default:
        return COLORS.gray400;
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
          <Ionicons name="map-outline" size={80} color={COLORS.gray400} />
          <Text style={styles.emptyTitle}>Aucune roadmap</Text>
          <Text style={styles.emptyText}>
            Complétez le formulaire de correspondance pour obtenir votre parcours personnalisé.
          </Text>
          <TouchableOpacity
            style={styles.button}
            onPress={() => navigation.navigate('Correspondence')}
          >
            <Text style={styles.buttonText}>Commencer</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const { profile, roadmap } = roadmapData;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Votre Parcours</Text>
            <Text style={styles.profileName}>{profile.nom}</Text>
            <Text style={styles.secteur}>{profile.secteur}</Text>
          </View>
        </View>

        {/* Roadmap Info Card */}
        <View style={styles.infoCard}>
          <Text style={styles.roadmapTitle}>{roadmap.titre}</Text>
          {roadmap.description && (
            <Text style={styles.roadmapDescription}>{roadmap.description}</Text>
          )}
          <View style={styles.infoRow}>
            <View style={styles.infoItem}>
              <Ionicons name="school-outline" size={20} color={COLORS.primary} />
              <Text style={styles.infoLabel}>Niveau de départ</Text>
              <Text style={styles.infoValue}>{roadmap.niveau_depart}</Text>
            </View>
            {roadmap.duree_estimee_mois && (
              <View style={styles.infoItem}>
                <Ionicons name="time-outline" size={20} color={COLORS.primary} />
                <Text style={styles.infoLabel}>Durée estimée</Text>
                <Text style={styles.infoValue}>{roadmap.duree_estimee_mois} mois</Text>
              </View>
            )}
            <View style={styles.infoItem}>
              <Ionicons name="list-outline" size={20} color={COLORS.primary} />
              <Text style={styles.infoLabel}>Étapes</Text>
              <Text style={styles.infoValue}>{roadmap.steps.length}</Text>
            </View>
          </View>
        </View>

        {/* Steps Timeline */}
        <View style={styles.stepsContainer}>
          <Text style={styles.sectionTitle}>Étapes du parcours</Text>
          {roadmap.steps.map((step, index) => (
            <View key={step.id} style={styles.stepWrapper}>
              {/* Timeline connector */}
              {index < roadmap.steps.length - 1 && (
                <View style={styles.timelineConnector} />
              )}

              <View style={styles.stepCard}>
                {/* Step Number & Icon */}
                <View style={styles.stepHeader}>
                  <View
                    style={[
                      styles.stepIconContainer,
                      { backgroundColor: getStepColor(step.type) },
                    ]}
                  >
                    <Ionicons
                      name={getStepIcon(step.type) as any}
                      size={24}
                      color={COLORS.white}
                    />
                  </View>
                  <View style={styles.stepHeaderText}>
                    <Text style={styles.stepNumber}>Étape {step.ordre}</Text>
                    {step.obligatoire && (
                      <View style={styles.obligatoryBadge}>
                        <Text style={styles.obligatoryText}>Obligatoire</Text>
                      </View>
                    )}
                  </View>
                </View>

                {/* Step Content */}
                <View style={styles.stepContent}>
                  <Text style={styles.stepTitle}>{step.titre}</Text>
                  <Text style={styles.stepDescription}>{step.description}</Text>

                  {/* Step Meta Info */}
                  <View style={styles.stepMeta}>
                    <View style={styles.metaItem}>
                      <Ionicons name="pricetag-outline" size={16} color={COLORS.gray500} />
                      <Text style={styles.metaText}>{step.type}</Text>
                    </View>
                    {step.duree_semaines && (
                      <View style={styles.metaItem}>
                        <Ionicons name="calendar-outline" size={16} color={COLORS.gray500} />
                        <Text style={styles.metaText}>
                          {step.duree_semaines} semaine{step.duree_semaines > 1 ? 's' : ''}
                        </Text>
                      </View>
                    )}
                  </View>

                  {/* Recommended Pack */}
                  {step.pack_recommande && (
                    <TouchableOpacity
                      style={styles.packCard}
                      onPress={() =>
                        navigation.navigate('PackDetails', {
                          id: step.pack_recommande!.id,
                        })
                      }
                    >
                      <View style={styles.packInfo}>
                        <Ionicons name="book" size={20} color={COLORS.primary} />
                        <View style={styles.packText}>
                          <Text style={styles.packLabel}>Formation recommandée</Text>
                          <Text style={styles.packName}>{step.pack_recommande.nom}</Text>
                        </View>
                      </View>
                      <View style={styles.packAction}>
                        <Text style={styles.packPrice}>
                          {step.pack_recommande.prix_points} pts
                        </Text>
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
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: COLORS.gray600,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: 'black',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 16,
    color: COLORS.gray600,
    textAlign: 'center',
    marginBottom: 24,
    paddingHorizontal: 20,
  },
  button: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 12,
  },
  buttonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '600',
  },
  header: {
    padding: 20,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  greeting: {
    fontSize: 16,
    color: COLORS.gray600,
    marginBottom: 4,
  },
  profileName: {
    fontSize: 24,
    fontWeight: '700',
    color: 'black',
    marginBottom: 4,
  },
  secteur: {
    fontSize: 14,
    color: COLORS.primary,
    fontWeight: '600',
  },
  infoCard: {
    margin: 20,
    padding: 20,
    backgroundColor: COLORS.white,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  roadmapTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: 'black',
    marginBottom: 8,
  },
  roadmapDescription: {
    fontSize: 14,
    color: COLORS.gray600,
    marginBottom: 16,
    lineHeight: 20,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.gray200,
  },
  infoItem: {
    flex: 1,
    alignItems: 'center',
  },
  infoLabel: {
    fontSize: 12,
    color: COLORS.gray500,
    marginTop: 4,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '600',
    color: 'black',
    marginTop: 2,
  },
  stepsContainer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: 'black',
    marginBottom: 16,
  },
  stepWrapper: {
    position: 'relative',
    marginBottom: 20,
  },
  timelineConnector: {
    position: 'absolute',
    left: 20,
    top: 60,
    bottom: -20,
    width: 2,
    backgroundColor: COLORS.gray300,
    zIndex: 0,
  },
  stepCard: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    zIndex: 1,
  },
  stepHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  stepIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepHeaderText: {
    flex: 1,
    marginLeft: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stepNumber: {
    fontSize: 16,
    fontWeight: '600',
    color: 'black',
  },
  obligatoryBadge: {
    backgroundColor: '#FFF3E0',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  obligatoryText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#F57C00',
  },
  stepContent: {
    paddingLeft: 60,
  },
  stepTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: 'black',
    marginBottom: 6,
  },
  stepDescription: {
    fontSize: 14,
    color: COLORS.gray600,
    lineHeight: 20,
    marginBottom: 12,
  },
  stepMeta: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 12,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 13,
    color: COLORS.gray500,
    textTransform: 'capitalize',
  },
  packCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.background,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.primary + '20',
  },
  packInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  packText: {
    flex: 1,
  },
  packLabel: {
    fontSize: 11,
    color: COLORS.gray500,
    marginBottom: 2,
  },
  packName: {
    fontSize: 14,
    fontWeight: '600',
    color: 'black',
  },
  packAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  packPrice: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.primary,
  },
  footer: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  secondaryButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.white,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  secondaryButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.primary,
  },
  primaryButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: 12,
  },
  primaryButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.white,
  },
});