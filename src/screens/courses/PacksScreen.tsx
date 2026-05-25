import React from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

interface PacksScreenProps {
  navigation: any;
}

export const PacksScreen: React.FC<PacksScreenProps> = ({ navigation }) => {
  return (
    <SafeAreaProvider>
      <StatusBar barStyle="light-content" />
      <SafeAreaView style={s.root} edges={['left', 'right']}>
        <LinearGradient
          colors={['#040D24', '#0A1535', '#0D2060', '#1A3A8F']}
          start={{ x: 0.5, y: 1 }}
          end={{ x: 0.5, y: 0 }}
          style={s.bg}
        >
          {/* Back button */}
          <TouchableOpacity style={s.backButton} onPress={() => navigation.goBack()} activeOpacity={0.7}>
            <View style={s.backCircle}>
              <Ionicons name="arrow-back" size={18} color="#FFFFFF" />
            </View>
          </TouchableOpacity>

          {/* Icon */}
          <View style={s.iconWrap}>
            <View style={s.iconCircle}>
              <Ionicons name="construct-outline" size={40} color="#4A90D9" />
            </View>
          </View>

          {/* Message */}
          <Text style={s.title}>En cours de publication</Text>
          <Text style={s.body}>
            Les contenus théoriques et pratiques sont en cours de publication.{'\n'}
            Nous vous enverrons une notification une fois cela fait.
          </Text>

          {/* Divider */}
          <View style={s.divider} />

          {/* CTA */}
          <Text style={s.ctaTitle}>En attendant, profitez de :</Text>

          <View style={s.features}>
            {[
              { icon: 'book-outline',       label: 'Livres gratuits' },
              { icon: 'map-outline',        label: 'Roadmap Pro' },
              { icon: 'briefcase-outline',  label: "Offres d'emploi local" },
              { icon: 'globe-outline',      label: 'Bourses' },
            ].map((f, i) => (
              <View key={i} style={s.featureRow}>
                <View style={s.featureIconBox}>
                  <Ionicons name={f.icon as any} size={18} color="#4A90D9" />
                </View>
                <Text style={s.featureLabel}>{f.label}</Text>
              </View>
            ))}
          </View>
        </LinearGradient>
      </SafeAreaView>
    </SafeAreaProvider>
  );
};

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#040D24' },
  bg: { flex: 1, paddingHorizontal: 28, paddingTop: 16 },

  backButton: { alignSelf: 'flex-start', marginBottom: 40 },
  backCircle: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.10)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center', justifyContent: 'center',
  },

  iconWrap: { alignItems: 'center', marginBottom: 28 },
  iconCircle: {
    width: 88, height: 88, borderRadius: 44,
    backgroundColor: 'rgba(74,144,217,0.12)',
    borderWidth: 1, borderColor: 'rgba(74,144,217,0.30)',
    alignItems: 'center', justifyContent: 'center',
  },

  title: {
    fontSize: 22, fontWeight: '800', color: '#FFFFFF',
    textAlign: 'center', marginBottom: 14,
  },
  body: {
    fontSize: 14, color: 'rgba(255,255,255,0.60)',
    textAlign: 'center', lineHeight: 22,
  },

  divider: {
    height: 1, backgroundColor: 'rgba(255,255,255,0.10)',
    marginVertical: 32,
  },

  ctaTitle: {
    fontSize: 13, fontWeight: '700', color: 'rgba(255,255,255,0.45)',
    textTransform: 'uppercase', letterSpacing: 1.2,
    marginBottom: 20,
  },

  features: { gap: 16 },
  featureRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  featureIconBox: {
    width: 40, height: 40, borderRadius: 12,
    backgroundColor: 'rgba(74,144,217,0.12)',
    borderWidth: 1, borderColor: 'rgba(74,144,217,0.25)',
    alignItems: 'center', justifyContent: 'center',
  },
  featureLabel: { fontSize: 15, fontWeight: '600', color: 'rgba(255,255,255,0.85)' },
});