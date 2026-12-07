import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export const DashboardPromoVideo: React.FC<{ onPress: () => void }> = ({ onPress }) => (
  <View style={styles.section}>
    <TouchableOpacity style={styles.link} onPress={onPress} activeOpacity={0.82}>
      <View style={styles.icon}>
        <Ionicons name="play" size={19} color="#FFFFFF" />
      </View>
      <Text style={styles.title}>{'Découvrez le CFPAM'}</Text>
      <Ionicons name="chevron-forward" size={21} color="#1A3A8F" />
    </TouchableOpacity>
  </View>
);

const styles = StyleSheet.create({
  section: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 4 },
  link: {
    minHeight: 58,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    borderRadius: 14,
    backgroundColor: '#F8FAFF',
    borderWidth: 1,
    borderColor: '#D4E3F5',
  },
  icon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1A3A8F',
    marginRight: 11,
  },
  title: { flex: 1, fontSize: 15, fontWeight: '800', color: '#0A1535' },
});
