import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  StatusBar,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { WebView } from 'react-native-webview';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

const { width: W, height: H } = Dimensions.get('window');

// Silhouette Afrique (identique aux autres screens)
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

interface ContestsScreenProps {
  navigation: any;
}

export const ContestsScreen: React.FC<ContestsScreenProps> = ({ navigation }) => {
  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.root} edges={['top']}>
        <StatusBar barStyle="light-content" />

        {/* FOND bleu profond (même que Login/Register/Otp) */}
        <LinearGradient
          colors={['#040D24', '#0A1535', '#0D2060', '#1A3A8F']}
          start={{ x: 0.5, y: 1 }}
          end={{ x: 0.5, y: 0 }}
          style={StyleSheet.absoluteFill}
        />

        {/* Panneaux latéraux bleu ciel */}
        <View style={styles.diagLeft} />
        <View style={styles.diagRight} />

        {/* Halo bleu central */}
        <View style={styles.centerGlow} />

        {/* HEADER */}
        <View style={styles.header}>
          {/* Bouton retour */}
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <View style={styles.backCircle}>
              <Ionicons name="arrow-back" size={19} color="#FFFFFF" />
            </View>
          </TouchableOpacity>

          {/* Afrique en filigrane blanc ultra-léger */}
          <View style={styles.africaWrap} pointerEvents="none">
            {AFRICA_DOTS.map(([col, row], i) => (
              <View
                key={i}
                style={[styles.africaDot, { left: col * 10 + 10, top: row * 9 }]}
              />
            ))}
          </View>

          {/* Logo */}
          <View style={styles.headerContent}>
            <View style={styles.logoRing}>
              <LinearGradient
                colors={['#1A3A8F', '#2E6CB8', '#4A90D9']}
                style={styles.logoCircle}
              >
                <Ionicons name="trophy-outline" size={34} color="#FFFFFF" />
              </LinearGradient>
            </View>

            <Text style={styles.headerTitle}>Financements</Text>
            <Text style={styles.headerSub}>
                Concours et opportunités
            </Text>
          </View>
        </View>

        {/* Liseré bleu vif en haut de carte */}
        <View style={styles.cardLine} />

        {/* CARTE CONTENANT LA WEBVIEW */}
        <View style={styles.card}>
          <WebView
            source={{ uri: 'https://elite.supahuman.site/espace/financements' }}
            style={styles.webview}
            startInLoadingState={true}
            renderLoading={() => (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#2E6CB8" />
                <Text style={styles.loadingText}>Chargement des financements...</Text>
              </View>
            )}
            renderError={(errorName) => (
              <View style={styles.errorContainer}>
                <Ionicons name="cloud-offline-outline" size={48} color="#7FA5D0" />
                <Text style={styles.errorText}>Impossible de charger la page</Text>
                <TouchableOpacity 
                  style={styles.retryBtn}
                  onPress={() => {
                    // Rajouter une logique de rechargement si besoin
                  }}
                >
                  <Text style={styles.retryBtnText}>Réessayer</Text>
                </TouchableOpacity>
              </View>
            )}
          />
        </View>

        {/* Points de progression sous la carte */}
        <View style={styles.progressHint}>
          <View style={[styles.progressDot, styles.progressDotDone]} />
          <View style={[styles.progressDot, styles.progressDotActive]} />
          <View style={styles.progressDot} />
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#040D24' },

  /* Décors fond */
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
    position: 'absolute', top: H * 0.05, left: W / 2 - 110, width: 220, height: 240,
    borderRadius: 120, backgroundColor: 'rgba(74,144,217,0.08)', zIndex: 0,
  },

  /* Header */
  header: {
    paddingTop: 5, paddingBottom: 3,
    alignItems: 'center', position: 'relative', zIndex: 1,
  },
  backBtn: { position: 'absolute', top: 52, left: 16, zIndex: 20 },
  backCircle: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.10)',
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.18)',
  },

  /* Afrique filigrane */
  africaWrap: {
    position: 'absolute', top: 50, left: W / 2 - 55,
    width: 110, height: 100, opacity: 0.06, zIndex: 0,
  },
  africaDot: {
    position: 'absolute', width: 4, height: 4,
    borderRadius: 2, backgroundColor: '#FFFFFF',
  },

  /* Logo */
  headerContent: { alignItems: 'center', zIndex: 1 },
  logoRing: {
    width: 86, height: 86, borderRadius: 43,
    backgroundColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 16,
    borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.14)',
  },
  logoCircle: {
    width: 68, height: 68, borderRadius: 34,
    alignItems: 'center', justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 24, fontWeight: '800', color: '#FFFFFF',
    letterSpacing: 0.3, marginBottom: 4,
  },
  headerSub: {
    fontSize: 13, color: 'rgba(255,255,255,0.50)',
    marginBottom: 10,
  },

  /* Carte */
  cardLine: {
    height: 3, backgroundColor: '#2E6CB8',
    shadowColor: '#4A90D9', shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.70, shadowRadius: 8, elevation: 6, zIndex: 2,
  },
  card: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    zIndex: 2,
  },

  /* WebView */
  webview: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    gap: 12,
  },
  loadingText: {
    fontSize: 14,
    color: '#4A6FA8',
    fontWeight: '500',
  },
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    gap: 16,
    padding: 20,
  },
  errorText: {
    fontSize: 14,
    color: '#7FA5D0',
    textAlign: 'center',
  },
  retryBtn: {
    backgroundColor: '#1A3A8F',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 8,
  },
  retryBtnText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 14,
  },

  /* Points de progression */
  progressHint: {
    flexDirection: 'row', justifyContent: 'center',
    gap: 6, paddingVertical: 14,
    backgroundColor: '#FFFFFF',
    zIndex: 2,
  },
  progressDot: {
    width: 6, height: 6, borderRadius: 3,
    backgroundColor: '#D4E3F5',
  },
  progressDotDone: { backgroundColor: '#1A3A8F' },
  progressDotActive: { backgroundColor: '#2E6CB8', width: 18 },
});