import { useCallback, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { productService } from '../services/productService';
import { supplierService } from '../services/supplierService';
import { purchaseOrderService } from '../services/purchaseOrderService';
import { COLORS, RADII, SHADOW } from '../constants';
import { EmptyState, Icon, SectionHeader, StatusBadge, Surface } from '../components/ui';

export default function HomeScreen({ navigation }) {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const [products, suppliers, orders] = await Promise.all([
          productService.getAll(), supplierService.getAll(), purchaseOrderService.getAll(),
        ]);
        const movementResults = await Promise.allSettled(
          products.map((product) => purchaseOrderService.getStockMovements(product.id)),
        );
        const movements = movementResults
          .filter((result) => result.status === 'fulfilled')
          .flatMap((result) => result.value)
          .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
          .slice(0, 5);
        if (!cancelled) setSummary({ products, suppliers, orders, movements });
      } catch (e) {
        if (!cancelled) setError(e.message || 'Could not load dashboard information.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, []);

  useFocusEffect(loadDashboard);

  const products = summary?.products || [];
  const suppliers = summary?.suppliers || [];
  const orders = summary?.orders || [];
  const movements = summary?.movements || [];
  const lowStock = products.filter((product) => product.lowStock || product.currentStock <= product.minimumStockLevel).length;
  const units = products.reduce((total, product) => total + Number(product.currentStock || 0), 0);
  const recentOrders = [...orders].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 3);

  return <ScrollView style={styles.root} contentContainerStyle={styles.page}>
    <View style={styles.welcomeRow}>
      <View><Text style={styles.eyebrow}>INVENTORY WORKSPACE</Text><Text style={styles.welcome}>Good to see you</Text><Text style={styles.welcomeSub}>Here’s your operations snapshot.</Text></View>
      <View style={styles.avatar}><Text style={styles.avatarText}>IM</Text></View>
    </View>

    {loading && !summary ? <View style={styles.loadingBanner}><ActivityIndicator size="small" color={COLORS.primary} /><Text style={styles.loadingText}>Loading live inventory data…</Text></View> : null}
    {error ? <TouchableOpacity style={styles.inlineError} onPress={loadDashboard}><Text style={styles.inlineErrorText}>{error}  ·  Tap to retry</Text></TouchableOpacity> : null}

    <View style={styles.metricGrid}>
      <Metric title="Products" value={loading && !summary ? '—' : products.length} icon="products" tone="blue" onPress={() => navigation.navigate('ProductList')} />
      <Metric title="Suppliers" value={loading && !summary ? '—' : suppliers.length} icon="suppliers" tone="navy" onPress={() => navigation.navigate('SupplierList')} />
      <Metric title="Purchase orders" value={loading && !summary ? '—' : orders.length} icon="orders" tone="purple" onPress={() => navigation.navigate('PurchaseOrderList')} />
      <Metric title="Low stock" value={loading && !summary ? '—' : lowStock} icon="alert" tone="amber" onPress={() => navigation.navigate('ProductList', { filter: 'low-stock' })} />
    </View>

    <View style={styles.stockPanel}>
      <View style={styles.stockTop}><View><Text style={styles.stockCaption}>STOCK OVERVIEW</Text><Text style={styles.stockUnits}>{loading && !summary ? '—' : units.toLocaleString()} <Text style={styles.stockUnitLabel}>units on hand</Text></Text></View><View style={styles.stockGlyph}><Icon name="stock" size={21} color="#fff" /></View></View>
      <View style={styles.stockDivider} />
      <View style={styles.stockBottom}><View><Text style={styles.stockSmall}>Active SKUs</Text><Text style={styles.stockSmallValue}>{loading && !summary ? '—' : products.length}</Text></View><View><Text style={styles.stockSmall}>Needs attention</Text><Text style={[styles.stockSmallValue, lowStock > 0 && styles.stockWarning]}>{loading && !summary ? '—' : `${lowStock} ${lowStock === 1 ? 'item' : 'items'}`}</Text></View><TouchableOpacity style={styles.stockAction} onPress={() => navigation.navigate('ProductList')}><Text style={styles.stockActionText}>View stock</Text><Icon name="arrow" color="#fff" size={17} /></TouchableOpacity></View>
    </View>

    <View style={styles.quickHeader}><SectionHeader title="Quick actions" /></View>
    <View style={styles.quickRow}>
      <QuickAction title="Add product" icon="plus" onPress={() => navigation.navigate('AddProduct')} />
      <QuickAction title="New purchase order" icon="orders" onPress={() => navigation.navigate('CreatePurchaseOrder')} />
      <QuickAction title="Add supplier" icon="suppliers" onPress={() => navigation.navigate('AddSupplier')} />
    </View>

    <SectionHeader title="Recent purchase orders" action="View all" onPress={() => navigation.navigate('PurchaseOrderList')} />
    {recentOrders.length ? recentOrders.map((order) => <TouchableOpacity key={order.id} activeOpacity={0.82} style={styles.orderRow} onPress={() => navigation.navigate('PurchaseOrderDetail', { id: order.id })}><View style={styles.orderIcon}><Icon name="orders" color={COLORS.primary} size={17} /></View><View style={styles.orderMeta}><Text style={styles.orderTitle}>PO-{order.id} · {order.supplierName}</Text><Text style={styles.orderSub}>{order.orderDate} · {order.items?.length || 0} line items</Text></View><View style={styles.orderAmount}><StatusBadge status={order.status} /><Text style={styles.amount}>${Number(order.totalAmount).toFixed(2)}</Text></View></TouchableOpacity>) : loading ? <View style={styles.sectionLoading}><ActivityIndicator size="small" color={COLORS.primary} /><Text style={styles.loadingText}>Loading purchase orders…</Text></View> : error ? null : <EmptyState title="No purchase orders yet" message="Create an order to see it here." action="Create purchase order" onPress={() => navigation.navigate('CreatePurchaseOrder')} icon="orders" />}

    <SectionHeader title="Recent stock movements" action="Products" onPress={() => navigation.navigate('ProductList')} />
    {movements.length ? movements.map((movement) => <Surface key={movement.id} style={styles.movementRow}><View style={[styles.movementGlyph, movement.movementType === 'PURCHASE_RECEIPT' ? styles.receiptGlyph : styles.otherGlyph]}><Icon name={movement.movementType === 'PURCHASE_RECEIPT' ? 'arrow' : 'stock'} color={movement.movementType === 'PURCHASE_RECEIPT' ? COLORS.success : COLORS.primary} size={18} /></View><View style={styles.movementMeta}><Text style={styles.movementTitle}>{movement.productName || `Product ${movement.productId}`}</Text><Text style={styles.movementSub}>{movement.movementType?.replaceAll('_', ' ')} · {movement.reference || 'Manual entry'}</Text></View><View style={styles.movementRight}><Text style={styles.movementQuantity}>+{movement.quantity}</Text><Text style={styles.movementDate}>{new Date(movement.createdAt).toLocaleDateString()}</Text></View></Surface>) : loading ? <View style={styles.sectionLoading}><ActivityIndicator size="small" color={COLORS.primary} /><Text style={styles.loadingText}>Loading stock movements…</Text></View> : error ? null : <EmptyState title="No stock movements yet" message="Receipts and adjustments will appear here." icon="stock" />}
  </ScrollView>;
}

function Metric({ title, value, icon, tone, onPress }) {
  const toneColor = tone === 'amber' ? COLORS.warning : tone === 'navy' ? COLORS.navy : tone === 'purple' ? '#7158B5' : COLORS.primary;
  const bg = tone === 'amber' ? COLORS.warningLight : tone === 'navy' ? '#EAF0F7' : tone === 'purple' ? '#F1EDFA' : COLORS.primaryLight;
  return <TouchableOpacity style={styles.metric} onPress={onPress} activeOpacity={0.8}><View style={[styles.metricIcon, { backgroundColor: bg }]}><Icon name={icon} size={18} color={toneColor} /></View><Text style={styles.metricValue}>{value}</Text><Text style={styles.metricTitle}>{title}</Text></TouchableOpacity>;
}

function QuickAction({ title, icon, onPress }) {
  return <TouchableOpacity style={styles.quickAction} onPress={onPress} activeOpacity={0.82}><View style={styles.quickIcon}><Icon name={icon} size={18} color={COLORS.primary} /></View><Text style={styles.quickTitle}>{title}</Text><Icon name="arrow" size={17} color={COLORS.textSecondary} /></TouchableOpacity>;
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background }, page: { paddingHorizontal: 18, paddingTop: 19, paddingBottom: 34 },
  loadingBanner: { minHeight: 42, marginBottom: 12, paddingHorizontal: 12, borderRadius: RADII.sm, backgroundColor: COLORS.primaryLight, flexDirection: 'row', alignItems: 'center', gap: 9 }, sectionLoading: { minHeight: 58, borderRadius: RADII.sm, backgroundColor: COLORS.card, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }, loadingText: { color: COLORS.textSecondary, fontSize: 13 },
  welcomeRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }, eyebrow: { color: COLORS.primary, fontSize: 9, letterSpacing: 1.5, fontWeight: '900', marginBottom: 6 }, welcome: { color: COLORS.navy, fontSize: 26, fontWeight: '900', letterSpacing: -0.7 }, welcomeSub: { color: COLORS.textSecondary, fontSize: 13, marginTop: 4 },
  avatar: { width: 44, height: 44, borderRadius: 15, backgroundColor: COLORS.navy, alignItems: 'center', justifyContent: 'center' }, avatarText: { color: '#fff', fontWeight: '900', fontSize: 12, letterSpacing: 0.5 },
  inlineError: { padding: 11, backgroundColor: COLORS.dangerLight, borderRadius: RADII.sm, marginBottom: 12 }, inlineErrorText: { color: COLORS.danger, fontSize: 12, fontWeight: '600' },
  metricGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 11 }, metric: { width: '48%', minHeight: 124, backgroundColor: COLORS.card, borderRadius: RADII.md, borderColor: COLORS.border, borderWidth: 1, padding: 14, ...SHADOW }, metricIcon: { width: 35, height: 35, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginBottom: 11 }, metricValue: { fontSize: 23, fontWeight: '900', color: COLORS.navy, letterSpacing: -0.5 }, metricTitle: { marginTop: 3, color: COLORS.textSecondary, fontSize: 11, fontWeight: '600' },
  stockPanel: { backgroundColor: COLORS.navy, borderRadius: RADII.lg, padding: 18, marginTop: 15, overflow: 'hidden' }, stockTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }, stockCaption: { color: COLORS.navyMuted, fontSize: 9, fontWeight: '900', letterSpacing: 1.4 }, stockUnits: { color: '#fff', fontSize: 28, fontWeight: '900', marginTop: 6 }, stockUnitLabel: { color: '#C5D2E1', fontSize: 12, fontWeight: '500' }, stockGlyph: { width: 44, height: 44, borderRadius: 15, backgroundColor: '#284765', alignItems: 'center', justifyContent: 'center' }, stockDivider: { height: 1, backgroundColor: '#36506A', marginVertical: 16 }, stockBottom: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' }, stockSmall: { color: COLORS.navyMuted, fontSize: 10 }, stockSmallValue: { color: '#fff', fontSize: 14, fontWeight: '800', marginTop: 3 }, stockWarning: { color: '#FFD18A' }, stockAction: { flexDirection: 'row', alignItems: 'center', gap: 2 }, stockActionText: { color: '#fff', fontSize: 11, fontWeight: '700' },
  quickHeader: { marginTop: 2 }, quickRow: { gap: 8 }, quickAction: { minHeight: 54, paddingHorizontal: 12, borderRadius: RADII.sm, borderColor: COLORS.border, borderWidth: 1, backgroundColor: COLORS.card, flexDirection: 'row', alignItems: 'center', ...SHADOW }, quickIcon: { width: 32, height: 32, borderRadius: 11, backgroundColor: COLORS.primaryLight, alignItems: 'center', justifyContent: 'center', marginRight: 10 }, quickTitle: { flex: 1, fontSize: 12, fontWeight: '700', color: COLORS.textPrimary },
  orderRow: { flexDirection: 'row', alignItems: 'center', padding: 12, backgroundColor: COLORS.card, borderWidth: 1, borderColor: COLORS.border, borderRadius: RADII.sm, marginBottom: 8 }, orderIcon: { width: 34, height: 34, borderRadius: 11, backgroundColor: COLORS.primaryLight, alignItems: 'center', justifyContent: 'center', marginRight: 10 }, orderMeta: { flex: 1 }, orderTitle: { color: COLORS.textPrimary, fontSize: 12, fontWeight: '800' }, orderSub: { color: COLORS.textSecondary, fontSize: 10, marginTop: 4 }, orderAmount: { alignItems: 'flex-end', gap: 6 }, amount: { color: COLORS.navy, fontWeight: '800', fontSize: 12 },
  movementRow: { flexDirection: 'row', alignItems: 'center', padding: 12, marginBottom: 8 }, movementGlyph: { width: 34, height: 34, borderRadius: 11, alignItems: 'center', justifyContent: 'center', marginRight: 10 }, receiptGlyph: { backgroundColor: COLORS.successLight }, otherGlyph: { backgroundColor: COLORS.primaryLight }, movementMeta: { flex: 1 }, movementTitle: { fontSize: 12, fontWeight: '800', color: COLORS.textPrimary }, movementSub: { color: COLORS.textSecondary, marginTop: 4, fontSize: 10 }, movementRight: { alignItems: 'flex-end' }, movementQuantity: { color: COLORS.success, fontWeight: '900', fontSize: 14 }, movementDate: { color: COLORS.textSecondary, fontSize: 9, marginTop: 4 },
});
