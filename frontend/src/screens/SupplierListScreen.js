import { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { supplierService } from '../services/supplierService';
import { COLORS } from '../constants';
export default function SupplierListScreen({ navigation }) {
  const [rows, setRows] = useState([]); const [loading, setLoading] = useState(true); const [error, setError] = useState('');
  const reload = useCallback(() => { let cancelled = false; async function load() { setLoading(true); setError(''); try { const data = await supplierService.getAll(); if (!cancelled) setRows(data); } catch (e) { if (!cancelled) setError(e.message); } finally { if (!cancelled) setLoading(false); } } load(); return () => { cancelled = true; }; }, []);
  useFocusEffect(reload);
  function archive(s) { Alert.alert('Archive supplier', `Archive ${s.supplierName}?`, [{ text: 'Cancel', style: 'cancel' }, { text: 'Archive', style: 'destructive', onPress: async () => { try { await supplierService.archive(s.id); reload(); } catch (e) { Alert.alert('Could not archive', e.message); } } }]); }
  if (loading) return <ActivityIndicator style={styles.center} size="large" color={COLORS.primary} />;
  return <View style={styles.container}>{error ? <Text style={styles.error}>{error}</Text> : null}<FlatList data={rows} keyExtractor={(s) => String(s.id)} ListEmptyComponent={<Text style={styles.muted}>No suppliers yet.</Text>} renderItem={({ item }) => <TouchableOpacity style={styles.card} onPress={() => navigation.navigate('SupplierDetail', { id: item.id })}><Text style={styles.title}>{item.supplierName}</Text><Text style={styles.muted}>{item.email}</Text><TouchableOpacity onPress={() => archive(item)}><Text style={styles.archive}>Archive</Text></TouchableOpacity></TouchableOpacity>} /><TouchableOpacity style={styles.button} onPress={() => navigation.navigate('AddSupplier')}><Text style={styles.buttonText}>+ Add Supplier</Text></TouchableOpacity></View>;
}
const styles = StyleSheet.create({ container: { flex: 1, backgroundColor: COLORS.background }, center: { flex: 1 }, card: { margin: 10, marginBottom: 0, padding: 15, borderRadius: 9, backgroundColor: COLORS.card }, title: { fontSize: 16, fontWeight: '700', color: COLORS.textPrimary }, muted: { color: COLORS.textSecondary, marginTop: 4, textAlign: 'center' }, archive: { color: COLORS.danger, alignSelf: 'flex-end', marginTop: 8 }, button: { backgroundColor: COLORS.primary, margin: 14, padding: 15, borderRadius: 9, alignItems: 'center' }, buttonText: { color: '#fff', fontWeight: '700' }, error: { color: COLORS.danger, padding: 12 } });
