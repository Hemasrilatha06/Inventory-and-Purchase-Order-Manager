import { useCallback, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { supplierService } from '../services/supplierService';
import { COLORS, RADII } from '../constants';
import { ErrorState, Icon, PrimaryButton, StatusBadge, Surface } from '../components/ui';

export default function SupplierDetailScreen({ route, navigation }) {
  const { id } = route.params; const [supplier, setSupplier] = useState(null); const [loading, setLoading] = useState(true); const [error, setError] = useState('');
  const load = useCallback(() => {
    let cancelled = false;
    async function fetchSupplier() { setLoading(true); setError(''); try { const data = await supplierService.getById(id); if (!cancelled) setSupplier(data); } catch (e) { if (!cancelled) setError(e.message || 'Could not load supplier.'); } finally { if (!cancelled) setLoading(false); } }
    fetchSupplier(); return () => { cancelled = true; };
  }, [id]);
  useFocusEffect(load);
  if (loading) return <View style={styles.center}><ActivityIndicator size="large" color={COLORS.primary} /><Text style={styles.loading}>Loading supplier…</Text></View>;
  if (error) return <ScrollView contentContainerStyle={styles.page}><ErrorState message={error} onRetry={load} /></ScrollView>;
  return <ScrollView style={styles.root} contentContainerStyle={styles.page}><Surface style={styles.hero}><View style={styles.heroTop}><View style={styles.avatar}><Text style={styles.avatarText}>{supplier.supplierName?.trim()?.charAt(0)?.toUpperCase() || 'S'}</Text></View><StatusBadge status={supplier.archived ? 'ARCHIVED' : 'ACTIVE'} /></View><Text style={styles.name}>{supplier.supplierName}</Text><Text style={styles.contact}>{supplier.contactPerson || 'Supplier contact'}</Text></Surface><Text style={styles.section}>Contact information</Text><Surface style={styles.details}><DetailRow icon="search" title="Email" value={supplier.email} /><DetailRow icon="suppliers" title="Phone" value={supplier.phone || 'Not provided'} /><DetailRow icon="home" title="Address" value={supplier.address || 'Not provided'} last /></Surface><PrimaryButton title="Edit supplier" onPress={() => navigation.navigate('EditSupplier', { supplier })} style={styles.edit} /></ScrollView>;
}

function DetailRow({ icon, title, value, last }) { return <View style={[styles.detailRow, !last && styles.line]}><View style={styles.detailIcon}><Icon name={icon} size={15} color={COLORS.primary} /></View><View style={styles.detailText}><Text style={styles.detailLabel}>{title}</Text><Text style={styles.detailValue}>{value}</Text></View></View>; }

const styles = StyleSheet.create({ root: { flex: 1, backgroundColor: COLORS.background }, page: { padding: 18, paddingBottom: 34 }, center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.background }, loading: { color: COLORS.textSecondary, fontSize: 12, marginTop: 9 }, hero: { padding: 18 }, heroTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }, avatar: { width: 54, height: 54, borderRadius: 18, backgroundColor: COLORS.primaryLight, alignItems: 'center', justifyContent: 'center' }, avatarText: { color: COLORS.primary, fontSize: 22, fontWeight: '900' }, name: { color: COLORS.navy, fontSize: 23, fontWeight: '900', marginTop: 15 }, contact: { color: COLORS.textSecondary, fontSize: 12, marginTop: 4 }, section: { marginTop: 22, marginBottom: 10, color: COLORS.textPrimary, fontSize: 16, fontWeight: '900' }, details: { paddingVertical: 2 }, detailRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 13 }, line: { borderBottomWidth: 1, borderBottomColor: COLORS.border }, detailIcon: { width: 33, height: 33, borderRadius: 11, backgroundColor: COLORS.primaryLight, alignItems: 'center', justifyContent: 'center', marginRight: 11 }, detailText: { flex: 1 }, detailLabel: { fontSize: 10, color: COLORS.textSecondary, fontWeight: '700' }, detailValue: { color: COLORS.textPrimary, fontSize: 13, fontWeight: '600', marginTop: 3 }, edit: { marginTop: 15 },
});
