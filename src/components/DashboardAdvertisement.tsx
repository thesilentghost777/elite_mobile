import React, { useCallback, useRef, useState } from 'react';
import { Alert, Image, Linking, Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import { api } from '../services/api';

interface Advertisement {
  id: number;
  title?: string | null;
  banner_url: string;
  redirect_url: string;
}

interface LocalState { startedAt: number; acknowledged?: boolean; expired?: boolean; }
const DISPLAY_DURATION = 20 * 60 * 1000;

export const DashboardAdvertisement: React.FC<{ enabled: boolean }> = ({ enabled }) => {
  const [advertisement, setAdvertisement] = useState<Advertisement | null>(null);
  const [visible, setVisible] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const checkActiveAdvertisement = useCallback(async () => {
    if (timer.current) clearTimeout(timer.current);
    try {
      const response = await api.getActiveAdvertisement();
      const active: Advertisement | null = response.data?.data ?? null;
      if (!active) {
        setAdvertisement(null);
        setVisible(false);
        return;
      }

      const key = `dashboard_ad_${active.id}`;
      const stored = await AsyncStorage.getItem(key);
      const state: LocalState | null = stored ? JSON.parse(stored) : null;
      if (state?.acknowledged || state?.expired) {
        setVisible(false);
        return;
      }

      const startedAt = state?.startedAt ?? Date.now();
      const remaining = DISPLAY_DURATION - (Date.now() - startedAt);
      if (remaining <= 0) {
        await AsyncStorage.setItem(key, JSON.stringify({ startedAt, expired: true }));
        setVisible(false);
        return;
      }

      if (!state) await AsyncStorage.setItem(key, JSON.stringify({ startedAt }));
      setAdvertisement(active);
      setVisible(true);
      timer.current = setTimeout(async () => {
        try {
          await AsyncStorage.setItem(key, JSON.stringify({ startedAt, expired: true }));
          setVisible(false);
        } catch (error) {
          console.error('Unable to save advertisement expiration:', error);
        }
      }, remaining);
    } catch (error) {
      console.error('Unable to check dashboard advertisement:', error);
    }
  }, []);

  useFocusEffect(useCallback(() => {
    if (!enabled) return;
    checkActiveAdvertisement();
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [checkActiveAdvertisement, enabled]));

  const acknowledge = async () => {
    if (!advertisement) return;
    if (timer.current) clearTimeout(timer.current);
    try {
      await AsyncStorage.setItem(`dashboard_ad_${advertisement.id}`, JSON.stringify({
        startedAt: Date.now(),
        acknowledged: true,
      }));
      setVisible(false);
    } catch (error) {
      console.error('Unable to save advertisement acknowledgement:', error);
      Alert.alert('Erreur', 'Impossible d’enregistrer votre confirmation. Réessayez.');
    }
  };

  const openAdvertisement = async () => {
    if (!advertisement) return;
    try {
      await Linking.openURL(advertisement.redirect_url);
    } catch {
      Alert.alert('Lien indisponible', 'Impossible d’ouvrir cette publicité pour le moment.');
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={acknowledge}>
      <View style={styles.overlay}>
        <View style={styles.card}>
          <Text style={styles.kicker}>INFORMATION</Text>
          <Text style={styles.title}>{advertisement?.title || 'À découvrir'}</Text>
          {advertisement && (
            <TouchableOpacity onPress={openAdvertisement} activeOpacity={0.9}>
              <Image source={{ uri: advertisement.banner_url }} style={styles.banner} resizeMode="cover" />
            </TouchableOpacity>
          )}
          <TouchableOpacity style={styles.button} onPress={acknowledge}>
            <Text style={styles.buttonText}>J’ai pris note</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(17,24,39,0.5)', justifyContent: 'center', padding: 20 },
  card: { backgroundColor: '#fff', borderRadius: 20, padding: 18 },
  kicker: { color: '#667085', fontSize: 11, fontWeight: '700', letterSpacing: 1 },
  title: { color: '#172033', fontSize: 20, fontWeight: '700', marginTop: 6, marginBottom: 14 },
  banner: { width: '100%', height: 210, borderRadius: 12, backgroundColor: '#F2F4F7' },
  button: { minHeight: 50, backgroundColor: '#172033', borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginTop: 16 },
  buttonText: { color: '#fff', fontSize: 15, fontWeight: '600' },
});
