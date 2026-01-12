import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Share,
  RefreshControl,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../../constants/theme';
import { Card, StatCard } from '../../components';
import { useReferralStore } from '../../store/referralStore';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

interface ReferralScreenProps {
  navigation: any;
}

export const ReferralScreen: React.FC<ReferralScreenProps> = ({ navigation }) => {
  const {
    myCode,
    shareMessage,
    totalFilleuls,
    pointsGagnes,
    filleulsCeMois,
    history,
    parrain,
    fetchMyCode,
    fetchStats,
    fetchHistory,
    fetchMyParrain,
    isLoading,
  } = useReferralStore();
  const [refreshing, setRefreshing] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    await Promise.all([
      fetchMyCode(),
      fetchStats(),
      fetchHistory(),
      fetchMyParrain(),
    ]);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const handleCopy = async () => {
    await Clipboard.setStringAsync(myCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: shareMessage,
      });
    } catch (error) {
      console.log('Share error:', error);
    }
  };

  return (
    <SafeAreaProvider>
        <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={[COLORS.secondary, COLORS.secondaryLight]}
        style={styles.header}
      >
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={COLORS.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Parrainage</Text>
        <View style={{ width: 24 }} />
      </LinearGradient>

      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Code Card */}
        <Card style={styles.codeCard}>
          <Text style={styles.codeLabel}>Mon code parrainage</Text>
          <View style={styles.codeContainer}>
            <Text style={styles.code}>{myCode}</Text>
            <TouchableOpacity style={styles.copyButton} onPress={handleCopy}>
              <Ionicons 
                name={copied ? 'checkmark' : 'copy'} 
                size={20} 
                color={copied ? COLORS.success : COLORS.primary} 
              />
            </TouchableOpacity>
          </View>
          <TouchableOpacity style={styles.shareButton} onPress={handleShare}>
            <Ionicons name="share-social" size={20} color={COLORS.white} />
            <Text style={styles.shareText}>Partager mon code</Text>
          </TouchableOpacity>
        </Card>

        {/* Stats */}
        <View style={styles.statsRow}>
          <StatCard
            title="Total filleuls"
            value={totalFilleuls}
            icon="people"
            color={COLORS.primary}
          />
          <StatCard
            title="Points gagnés"
            value={pointsGagnes}
            icon="star"
            color={COLORS.warning}
          />
        </View>
        <View style={styles.statsRow}>
  <StatCard
    title="Ce mois"
    value={filleulsCeMois}
    icon="calendar"
    color={COLORS.secondary}
  />
</View>

        {/* My Parrain */}
        {parrain && (
          <Card style={styles.parrainCard}>
            <Text style={styles.sectionTitle}>Mon parrain</Text>
            <View style={styles.parrainInfo}>
              <View style={styles.parrainAvatar}>
                <Text style={styles.parrainInitials}>
                  {parrain.prenom?.charAt(0)}{parrain.nom?.charAt(0)}
                </Text>
              </View>
              <View>
                <Text style={styles.parrainName}>
                  {parrain.prenom} {parrain.nom}
                </Text>
                <Text style={styles.parrainCity}>{parrain.ville}</Text>
              </View>
            </View>
          </Card>
        )}

        {/* History */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Mes filleuls</Text>
          {history.length === 0 ? (
            <Card style={styles.emptyCard}>
              <Ionicons name="people-outline" size={48} color={COLORS.gray300} />
              <Text style={styles.emptyText}>Aucun filleul pour le moment</Text>
              <Text style={styles.emptyHint}>
                Partagez votre code pour inviter des amis !
              </Text>
            </Card>
          ) : (
            history.map((item, index) => (
              <Card key={index} style={styles.filleulCard}>
                <View style={styles.filleulAvatar}>
                  <Text style={styles.filleulInitials}>
                    {item.filleul.prenom?.charAt(0)}{item.filleul.nom?.charAt(0)}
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
                <View style={styles.filleulPoints}>
                  <Text style={styles.pointsValue}>+{item.points_gagnes}</Text>
                  <Text style={styles.pointsLabel}>pts</Text>
                </View>
              </Card>
            ))
          )}
        </View>

        {/* Info */}
        <Card style={styles.infoCard}>
          <View style={styles.infoHeader}>
            <Ionicons name="gift" size={24} color={COLORS.secondary} />
            <Text style={styles.infoTitle}>Comment ça marche ?</Text>
          </View>
          <Text style={styles.infoText}>
            1. Partagez votre code de parrainage avec vos amis{'\n'}
            2. Ils s'inscrivent avec votre code{'\n'}
            3. Vous gagnez des points pour chaque filleul{'\n'}
            4. Utilisez vos points pour des formations gratuites !
          </Text>
        </Card>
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
    justifyContent: 'space-between',
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: SPACING.lg,
  },
  backButton: {
    padding: SPACING.xs,
  },
  headerTitle: {
    fontSize: FONTS.sizes.xl,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  content: {
    flex: 1,
    padding: SPACING.lg,
  },
  codeCard: {
    alignItems: 'center',
    paddingVertical: SPACING.xl,
    marginBottom: SPACING.lg,
  },
  codeLabel: {
    fontSize: FONTS.sizes.md,
    color: COLORS.gray500,
    marginBottom: SPACING.sm,
  },
  codeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.gray100,
    borderRadius: RADIUS.xl,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.xl,
    marginBottom: SPACING.lg,
  },
  code: {
    fontSize: FONTS.sizes.xxxl,
    fontWeight: 'bold',
    color: COLORS.primary,
    letterSpacing: 3,
    marginRight: SPACING.md,
  },
  copyButton: {
    padding: SPACING.sm,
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
  shareText: {
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    color: COLORS.white,
  },
  statsRow: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginBottom: SPACING.md,
  },
  parrainCard: {
    marginBottom: SPACING.lg,
  },
  sectionTitle: {
    fontSize: FONTS.sizes.lg,
    fontWeight: 'bold',
    color: COLORS.black,
    marginBottom: SPACING.md,
  },
  parrainInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  parrainAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: COLORS.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  parrainInitials: {
    fontSize: FONTS.sizes.lg,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  parrainName: {
    fontSize: FONTS.sizes.lg,
    fontWeight: '600',
    color: COLORS.black,
  },
  parrainCity: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.gray500,
  },
  section: {
    marginBottom: SPACING.xl,
  },
  emptyCard: {
    alignItems: 'center',
    paddingVertical: SPACING.xxl,
  },
  emptyText: {
    fontSize: FONTS.sizes.lg,
    color: COLORS.gray500,
    marginTop: SPACING.md,
  },
  emptyHint: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.gray400,
    marginTop: SPACING.xs,
  },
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
  filleulInitials: {
    fontSize: FONTS.sizes.md,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  filleulInfo: {
    flex: 1,
  },
  filleulName: {
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    color: COLORS.black,
  },
  filleulCity: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.gray500,
  },
  filleulDate: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.gray400,
  },
  filleulPoints: {
    alignItems: 'center',
    backgroundColor: `${COLORS.success}15`,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.lg,
  },
  pointsValue: {
    fontSize: FONTS.sizes.lg,
    fontWeight: 'bold',
    color: COLORS.success,
  },
  pointsLabel: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.success,
  },
  infoCard: {
    backgroundColor: `${COLORS.secondary}10`,
    borderWidth: 1,
    borderColor: `${COLORS.secondary}30`,
  },
  infoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
    gap: SPACING.sm,
  },
  infoTitle: {
    fontSize: FONTS.sizes.lg,
    fontWeight: 'bold',
    color: COLORS.secondary,
  },
  infoText: {
    fontSize: FONTS.sizes.md,
    color: COLORS.gray600,
    lineHeight: 24,
  },
});
