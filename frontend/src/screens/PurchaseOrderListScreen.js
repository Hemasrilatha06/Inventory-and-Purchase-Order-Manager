import { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { purchaseOrderService } from '../services/purchaseOrderService';
import { COLORS } from '../constants';
export default function PurchaseOrderListScreen({ navigation }) {
  const [orders, setOrders] = useState([]); const [loading, setLoading] = useState(true); const [error, setError] = useState('');
  const reload = useCallback(() => { let cancelled = false; async function load() { setLoading(true); setError(''); try { const data = await purchaseOrderService.getAll(); if (!cancelled) setOrders(data); } catch (e) { if (!cancelled) setError(e.message); } finally { if (!cancelled) setLoading(false); } } load(); return () => { cancelled = true; }; }, []);
  useFocusEffect(reload);
  if (loading) return <ActivityIndicator style={styles.center} size="large" color={COLORS.primary} />;
  return <View style={styles.container}>{error ? <Text style={styles.error}>{error}</Text> : null}<FlatList data={orders} keyExtractor={(o) => String(o.id)} ListEmptyComponent={<Text style={styles.muted}>No purchase orders yet.</Text>} renderItem={({ item }) => <TouchableOpacity style={styles.card} onPress={() => navigation.navigate('PurchaseOrderDetail', { id: item.id })}><Text style={styles.title}>PO-{item.id} · {item.supplierName}</Text><Text style={styles.status}>{item.status}</Text><Text style={styles.muted}>{item.orderDate} · ${Number(item.totalAmount).toFixed(2)} · {item.items?.length || 0} items</Text></TouchableOpacity>} /><TouchableOpacity style={styles.button} onPress={() => navigation.navigate('CreatePurchaseOrder')}><Text style={styles.buttonText}>+ Create Purchase Order</Text></TouchableOpacity></View>;
}
const styles = StyleSheet.create({ container: { flex: 1, backgroundColor: COLORS.background }, center: { flex: 1 }, card: { backgroundColor: COLORS.card, padding: 15, marginHorizontal: 12, marginTop: 12, borderRadius: 9 }, title: { color: COLORS.textPrimary, fontWeight: '700', fontSize: 16 }, status: { color: COLORS.primary, fontWeight: '700', marginTop: 5 }, muted: { color: COLORS.textSecondary, marginTop: 5 }, button: { backgroundColor: COLORS.primary, padding: 15, margin: 14, borderRadius: 9, alignItems: 'center' }, buttonText: { color: '#fff', fontWeight: '700' }, error: { color: COLORS.danger, padding: 12 } });
