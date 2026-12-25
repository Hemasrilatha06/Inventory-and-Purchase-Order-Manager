import { useMemo, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { purchaseOrderService } from '../services/purchaseOrderService';
import { COLORS, RADII, SHADOW } from '../constants';
import { Icon, Surface } from '../components/ui';

export default function ReceiveStockScreen({ route, navigation }) {
  const { order } = route.params;
  const [quantities, setQuantities] = useState({}); const [busy, setBusy] = useState(false); const [error, setError] = useState('');
  const pendingItems = order.items.filter((item) => item.receivedQuantity < item.orderedQuantity);
  const enteredCount = useMemo(() => Object.values(quantities).filter((value) => value !== '').length, [quantities]);
  const pendingTotal = pendingItems.reduce((sum, item) => sum + item.orderedQuantity - item.receivedQuantity, 0);

  function receive() {
    const received = {};
    for (const item of pendingItems) {
      const raw = quantities[item.id];
      if (raw === undefined || raw === '') continue;
      const quantity = Number(raw);
      const remaining = item.orderedQuantity - item.receivedQuantity;
      if (!Number.isInteger(quantity) || quantity <= 0) return setError(`${item.productName}: enter a positive whole number.`);
      if (quantity > remaining) return setError(`${item.productName}: only ${remaining} units remain to receive.`);
      received[item.id] = quantity;
    }
    if (!Object.keys(received).length) return setError('Enter a quantity for at least one item.');
    const totalUnits = Object.values(received).reduce((sum, quantity) => sum + quantity, 0);
    Alert.alert('Confirm stock receipt', `Receive ${totalUnits} ${totalUnits === 1 ? 'unit' : 'units'} for PO-${order.id}?`, [
      { text: 'Review', style: 'cancel' },
      { text: 'Confirm receipt', onPress: async () => { setBusy(true); setError(''); try { await purchaseOrderService.receive(order.id, received); navigation.goBack(); } catch (e) { setError(e.message || 'Could not receive stock.'); } finally { setBusy(false); } } },
    ]);
  }

  function fillRemaining() { setQuantities(Object.fromEntries(pendingItems.map((item) => [item.id, String(item.orderedQuantity - item.receivedQuantity)]))); setError(''); }

  return <ScrollView style={styles.root} contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
    <View style={styles.heading}><Text style={styles.eyebrow}>INVENTORY INTAKE</Text><Text style={styles.title}>Receive stock</Text><Text style={styles.subtitle}>PO-{order.id} · {order.supplierName}</Text></View>
    <View style={styles.summary}><View style={styles.summaryIcon}><Icon name="stock" color="#fff" size={20} /></View><View style={styles.summaryText}><Text style={styles.summaryTitle}>Items still expected</Text><Text style={styles.summarySub}>{pendingItems.length} lines · {pendingTotal} units pending</Text></View><TouchableOpacity onPress={fillRemaining}><Text style={styles.fillAll}>Fill all</Text></TouchableOpacity></View>
    {error ? <View style={styles.errorBox}><Text style={styles.errorText}>{error}</Text></View> : null}
    {pendingItems.length ? pendingItems.map((item) => {
      const remaining = item.orderedQuantity - item.receivedQuantity;
      return <Surface key={item.id} style={styles.item}><View style={styles.itemTop}><View style={styles.productIcon}><Icon name="products" color={COLORS.primary} size={16} /></View><View style={styles.itemInfo}><Text style={styles.productName}>{item.productName}</Text><Text style={styles.sku}>{item.sku}</Text></View><View style={styles.inputWrap}><Text style={styles.inputLabel}>RECEIVE</Text><TextInput value={quantities[item.id] || ''} onChangeText={(value) => { setQuantities((previous) => ({ ...previous, [item.id]: value })); setError(''); }} keyboardType="number-pad" placeholder="0" style={styles.quantityInput} /></View></View><View style={styles.stats}><Stat label="ORDERED" value={item.orderedQuantity} /><Stat label="RECEIVED" value={item.receivedQuantity} /><Stat label="REMAINING" value={remaining} highlight /></View></Surface>;
    }) : <Surface style={styles.complete}><View style={styles.doneIcon}><Icon name="check" size={22} color={COLORS.success} /></View><Text style={styles.completeTitle}>All quantities received</Text><Text style={styles.completeText}>This purchase order has no outstanding stock.</Text></Surface>}
    {pendingItems.length ? <TouchableOpacity style={[styles.button, busy && styles.disabled]} disabled={busy} onPress={receive}>{busy ? <ActivityIndicator color="#fff" /> : <><Icon name="check" color="#fff" size={17} style={styles.buttonIcon} /><Text style={styles.buttonText}>{enteredCount ? `Confirm ${enteredCount} line ${enteredCount === 1 ? 'item' : 'items'}` : 'Confirm receipt'}</Text></>}</TouchableOpacity> : null}
    <Text style={styles.note}>Stock updates and receipt history are recorded when you confirm.</Text>
  </ScrollView>;
}

function Stat({ label, value, highlight }) { return <View style={styles.stat}><Text style={styles.statLabel}>{label}</Text><Text style={[styles.statValue, highlight && styles.statHighlight]}>{value}</Text></View>; }

const styles = StyleSheet.create({ root: { flex: 1, backgroundColor: COLORS.background }, page: { padding: 18, paddingBottom: 34 }, heading: { marginBottom: 15 }, eyebrow: { color: COLORS.primary, fontSize: 9, fontWeight: '900', letterSpacing: 1.4, marginBottom: 5 }, title: { color: COLORS.navy, fontSize: 24, fontWeight: '900' }, subtitle: { color: COLORS.textSecondary, fontSize: 12, marginTop: 5 }, summary: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.navy, borderRadius: RADII.md, padding: 13, marginBottom: 13 }, summaryIcon: { width: 39, height: 39, borderRadius: 13, backgroundColor: '#2D4966', alignItems: 'center', justifyContent: 'center', marginRight: 10 }, summaryText: { flex: 1 }, summaryTitle: { color: '#fff', fontSize: 12, fontWeight: '800' }, summarySub: { color: COLORS.navyMuted, fontSize: 10, marginTop: 4 }, fillAll: { color: '#fff', fontSize: 10, fontWeight: '800', padding: 7, backgroundColor: '#2D4966', borderRadius: 8 }, errorBox: { backgroundColor: COLORS.dangerLight, padding: 10, borderRadius: RADII.sm, marginBottom: 10 }, errorText: { color: COLORS.danger, fontSize: 11, fontWeight: '600' }, item: { padding: 13, marginBottom: 9 }, itemTop: { flexDirection: 'row', alignItems: 'center' }, productIcon: { width: 34, height: 34, borderRadius: 11, backgroundColor: COLORS.primaryLight, alignItems: 'center', justifyContent: 'center', marginRight: 9 }, itemInfo: { flex: 1 }, productName: { color: COLORS.textPrimary, fontSize: 12, fontWeight: '800' }, sku: { color: COLORS.textSecondary, fontSize: 9, marginTop: 3 }, inputWrap: { width: 61 }, inputLabel: { textAlign: 'center', color: COLORS.textSecondary, fontSize: 8, fontWeight: '900', marginBottom: 3 }, quantityInput: { height: 36, borderWidth: 1, borderColor: COLORS.primary, borderRadius: 8, backgroundColor: '#F8FAFF', textAlign: 'center', color: COLORS.navy, fontWeight: '900', fontSize: 13 }, stats: { flexDirection: 'row', borderTopWidth: 1, borderTopColor: COLORS.border, paddingTop: 10, marginTop: 12 }, stat: { flex: 1 }, statLabel: { fontSize: 8, color: COLORS.textSecondary, fontWeight: '900', letterSpacing: 0.4 }, statValue: { color: COLORS.textPrimary, fontWeight: '900', fontSize: 14, marginTop: 4 }, statHighlight: { color: COLORS.warning }, button: { height: 50, marginTop: 8, backgroundColor: COLORS.primary, borderRadius: RADII.sm, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', ...SHADOW }, buttonIcon: { marginRight: 7 }, buttonText: { color: '#fff', fontWeight: '800', fontSize: 13 }, disabled: { opacity: 0.6 }, note: { color: COLORS.textSecondary, textAlign: 'center', fontSize: 10, marginTop: 11 }, complete: { alignItems: 'center', padding: 25 }, doneIcon: { width: 45, height: 45, borderRadius: 15, backgroundColor: COLORS.successLight, alignItems: 'center', justifyContent: 'center' }, completeTitle: { marginTop: 11, color: COLORS.textPrimary, fontSize: 14, fontWeight: '900' }, completeText: { marginTop: 5, color: COLORS.textSecondary, fontSize: 11, textAlign: 'center' },
});
