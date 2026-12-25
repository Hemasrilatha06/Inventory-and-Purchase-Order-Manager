import { useCallback, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { supplierService } from '../services/supplierService';
import { COLORS } from '../constants';
export default function SupplierDetailScreen({ route, navigation }) {
  const { id } = route.params; const [supplier, setSupplier] = useState(null); const [loading, setLoading] = useState(true); const [error, setError] = useState('');
  useFocusEffect(useCallback(() => { let cancelled = false; async function load() { setLoading(true); setError(''); try { const data = await supplierService.getById(id); if (!cancelled) setSupplier(data); } catch (e) { if (!cancelled) setError(e.message); } finally { if (!cancelled) setLoading(false); } } load(); return () => { cancelled = true; }; }, [id]));
  if (loading) return <ActivityIndicator style={styles.center} size="large" color={COLORS.primary} />;
  if (error) return <View style={styles.center}><Text style={styles.error}>{error}</Text></View>;
  return <ScrollView contentContainerStyle={styles.body}>{[['Supplier', supplier.supplierName], ['Contact', supplier.contactPerson], ['Email', supplier.email], ['Phone', supplier.phone], ['Address', supplier.address]].map(([label, value]) => <View key={label} style={styles.card}><Text style={styles.label}>{label}</Text><Text style={styles.value}>{value || '—'}</Text></View>)}<TouchableOpacity style={styles.button} onPress={() => navigation.navigate('EditSupplier', { supplier })}><Text style={styles.buttonText}>Edit Supplier</Text></TouchableOpacity></ScrollView>;
}
const styles = StyleSheet.create({ body: { padding: 15, backgroundColor: COLORS.background, flexGrow: 1 }, center: { flex: 1, alignItems: 'center', justifyContent: 'center' }, card: { backgroundColor: COLORS.card, padding: 14, marginBottom: 8, borderRadius: 8 }, label: { color: COLORS.textSecondary, fontSize: 12, marginBottom: 3 }, value: { color: COLORS.textPrimary }, button: { backgroundColor: COLORS.primary, padding: 14, borderRadius: 8, alignItems: 'center' }, buttonText: { color: '#fff', fontWeight: '700' }, error: { color: COLORS.danger } });
