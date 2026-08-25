import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, Linking, RefreshControl, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { api } from '../../services/api';

type Opportunity = { id: number; titre?: string; nom?: string; description?: string; entreprise?: string; organisme?: string; ville?: string; points_manquants: number; accessible: boolean; lien_externe?: string; lien_inscription?: string };
type Props = { navigation: any; mode: 'jobs' | 'funding' | 'library' };

export const OpportunitiesScreen: React.FC<Props> = ({ navigation, mode }) => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const load = async () => { try { const response = await api.getOpportunities(); setData(response.data?.data ?? null); } finally { setLoading(false); setRefreshing(false); } };
  useEffect(() => { load(); }, []);
  const items = useMemo<Opportunity[]>(() => mode === 'jobs' ? [...(data?.emplois ?? []), ...(data?.concours ?? [])] : mode === 'funding' ? (data?.financements ?? []) : (data?.bibliotheque ?? []), [data, mode]);
  const title = mode === 'jobs' ? 'Emplois & concours' : mode === 'funding' ? 'Financements' : 'Bibliothèque';
  const icon = mode === 'jobs' ? 'briefcase-outline' : mode === 'funding' ? 'cash-outline' : 'library-outline';
  if (loading) return <SafeAreaProvider><SafeAreaView style={styles.center}><ActivityIndicator size="large" color="#1A3A8F" /></SafeAreaView></SafeAreaProvider>;
  return <SafeAreaProvider><SafeAreaView style={styles.root}>
    <View style={styles.header}><TouchableOpacity onPress={() => navigation.goBack()} style={styles.back}><Ionicons name="arrow-back" size={22} color="#fff" /></TouchableOpacity><Ionicons name={icon as any} size={28} color="#F5A623" /><Text style={styles.title}>{title}</Text><Text style={styles.points}>{data?.points ?? 0} points disponibles</Text></View>
    <FlatList data={items} keyExtractor={(item) => `${mode}-${item.id}`} contentContainerStyle={styles.list} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} />} ListEmptyComponent={<Text style={styles.empty}>Aucun contenu disponible.</Text>} renderItem={({ item }) => <View style={styles.card}><View style={styles.cardTop}><Text style={styles.cardTitle}>{item.titre ?? item.nom}</Text>{!item.accessible && <Ionicons name="lock-closed" size={18} color="#B45309" />}</View><Text style={styles.meta}>{item.entreprise ?? item.organisme ?? ''}{item.ville ? ` · ${item.ville}` : ''}</Text>{item.accessible ? <Text style={styles.description} numberOfLines={3}>{item.description ?? 'Contenu accessible.'}</Text> : <Text style={styles.locked}>Il vous manque {item.points_manquants} point(s) pour débloquer ce contenu.</Text>}{item.accessible && (item.lien_externe || item.lien_inscription) && <TouchableOpacity style={styles.action} onPress={() => Linking.openURL(item.lien_externe ?? item.lien_inscription)}><Text style={styles.actionText}>Ouvrir</Text><Ionicons name="open-outline" size={16} color="#fff" /></TouchableOpacity>}</View>} />
  </SafeAreaView></SafeAreaProvider>;
};

const styles = StyleSheet.create({ root: { flex: 1, backgroundColor: '#F4F7FB' }, center: { flex: 1, alignItems: 'center', justifyContent: 'center' }, header: { backgroundColor: '#0A1535', padding: 24, paddingTop: 48, gap: 8 }, back: { position: 'absolute', top: 48, left: 18, padding: 6 }, title: { color: '#fff', fontSize: 24, fontWeight: '800', marginTop: 8 }, points: { color: '#F5A623', fontSize: 13 }, list: { padding: 16, gap: 12 }, card: { backgroundColor: '#fff', borderRadius: 10, padding: 16, borderWidth: 1, borderColor: '#E2E8F0' }, cardTop: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 }, cardTitle: { flex: 1, color: '#142E75', fontSize: 17, fontWeight: '700' }, meta: { color: '#64748B', marginTop: 5 }, description: { color: '#334155', marginTop: 12, lineHeight: 20 }, locked: { color: '#A16207', backgroundColor: '#FEF3C7', padding: 10, marginTop: 12, borderRadius: 6 }, action: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', gap: 8, marginTop: 14, backgroundColor: '#1A3A8F', paddingHorizontal: 14, paddingVertical: 9, borderRadius: 7 }, actionText: { color: '#fff', fontWeight: '700' }, empty: { textAlign: 'center', color: '#64748B', marginTop: 40 } });