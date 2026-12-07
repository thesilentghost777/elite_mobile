import React, { useEffect, useState } from 'react';
import { Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'dashboard_onboarding_v1';
const STEPS = [
  { title: 'Bienvenue sur Elite', description: 'Votre tableau de bord rassemble vos formations, votre progression et votre portefeuille.' },
  { title: 'Progressez à votre rythme', description: 'Ouvrez une formation pour reprendre vos cours et suivre les prochaines étapes.' },
  { title: 'Tout est à portée de main', description: 'Retrouvez vos paiements, vos invitations et votre communauté depuis l’accueil.' },
];

export const DashboardOnboarding: React.FC<{ onFinished?: () => void }> = ({ onFinished }) => {
  const [visible, setVisible] = useState(false);
  const [step, setStep] = useState(0);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then(value => { if (!value) setVisible(true); else onFinished?.(); })
      .catch(error => console.error('Unable to load dashboard onboarding state:', error));
  }, [onFinished]);

  const finish = async () => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, 'complete');
      setVisible(false);
      onFinished?.();
    } catch (error) {
      console.error('Unable to save dashboard onboarding state:', error);
    }
  };

  const current = STEPS[step];

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={finish}>
      <View style={styles.overlay}>
        <View style={styles.card}>
          <View style={styles.progressRow}>
            {STEPS.map((item, index) => (
              <View key={item.title} style={[styles.progress, index === step && styles.progressActive]} />
            ))}
          </View>
          <Text style={styles.kicker}>POUR BIEN COMMENCER</Text>
          <Text style={styles.title}>{current.title}</Text>
          <Text style={styles.description}>{current.description}</Text>
          <TouchableOpacity style={styles.button} onPress={step === STEPS.length - 1 ? finish : () => setStep(value => value + 1)}>
            <Text style={styles.buttonText}>{step === STEPS.length - 1 ? 'C’est parti' : 'Continuer'}</Text>
          </TouchableOpacity>
          {step < STEPS.length - 1 && (
            <TouchableOpacity style={styles.skip} onPress={finish}>
              <Text style={styles.skipText}>Passer</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(17,24,39,0.42)', justifyContent: 'center', padding: 24 },
  card: { backgroundColor: '#fff', borderRadius: 24, padding: 24 },
  progressRow: { flexDirection: 'row', gap: 6, marginBottom: 26 },
  progress: { flex: 1, height: 4, borderRadius: 2, backgroundColor: '#E8EBF0' },
  progressActive: { backgroundColor: '#172033' },
  kicker: { color: '#667085', fontSize: 11, fontWeight: '700', letterSpacing: 1 },
  title: { color: '#172033', fontSize: 24, fontWeight: '700', marginTop: 10 },
  description: { color: '#667085', fontSize: 15, lineHeight: 23, marginTop: 10, marginBottom: 24 },
  button: { minHeight: 50, backgroundColor: '#172033', borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  buttonText: { color: '#fff', fontSize: 15, fontWeight: '600' },
  skip: { alignItems: 'center', paddingTop: 14 },
  skipText: { color: '#667085', fontSize: 14 },
});
