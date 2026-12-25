import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { productService } from '../services/productService';
import { supplierService } from '../services/supplierService';
import { purchaseOrderService } from '../services/purchaseOrderService';
import { COLORS, RADII, SHADOW } from '../constants';
import { EmptyState, FormField, Icon, PrimaryButton, SearchField } from '../components/ui';

export default function CreatePurchaseOrderScreen({ navigation }) {
  const [suppliers, setSuppliers] = useState([]); const [products, setProducts] = useState([]);
  const [supplierId, setSupplierId] = useState(null); const [selected, setSelected] = useState({});
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10)); const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true); const [saving, setSaving] = useState(false); const [error, setError] = useState('');
  const load = useCallback(() => {
    let cancelled = false;
    async function fetchData() { setLoading(true); setError(''); try { const [supplierData, productData] = await Promise.all([supplierService.getAll(), productService.getAll()]); if (!cancelled) { setSuppliers(supplierData); setProducts(productData); } } catch (e) { if (!cancelled) setError(e.message || 'Could not load suppliers and products.'); } finally { if (!cancelled) setLoading(false); } }
    fetchData(); return () => { cancelled = true; };
  }, []);
  useFocusEffect(load);

  const visibleProducts = useMemo(() => products.filter((p) => `${p.productName} ${p.sku} ${p.category || ''}`.toLowerCase().includes(query.trim().toLowerCase())), [products, query]);
  const lineItems = useMemo(() => Object.entries(selected).filter(([, line]) => line.quantity !== '').map(([productId, line]) => ({ productId: Number(productId), orderedQuantity: Number(line.quantity), unitPrice: Number(line.unitPrice) })), [selected]);
  const total = lineItems.reduce((sum, item) => sum + (Number.isInteger(item.orderedQuantity) ? item.orderedQuantity * item.unitPrice : 0), 0);

  async function create() {
    if (!supplierId) return setError('Select a supplier to continue.');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(`${date}T00:00:00`))) return setError('Enter a valid order date in YYYY-MM-DD format.');
    if (!lineItems.length) return setError('Add at least one product line.');
    if (lineItems.some((item) => !Number.isInteger(item.orderedQuantity) || item.orderedQuantity <= 0)) return setError('Each item quantity must be a positive whole number.');
    setSaving(true); setError('');
    try { const order = await purchaseOrderService.create({ supplierId, orderDate: date, items: lineItems }); navigation.replace('PurchaseOrderDetail', { id: order.id }); }
    catch (e) { setError(e.message || 'Could not create purchase order.'); }
    finally { setSaving(false); }
  }

  if (loading) return <View style={styles.loading}><ActivityIndicator size="large" color={COLORS.primary} /><Text style={styles.loadingText}>Loading active suppliers and products…</Text></View>;

  return <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}><ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
    <View style={styles.intro}><Text style={styles.eyebrow}>PROCUREMENT</Text><Text style={styles.title}>Create purchase order</Text><Text style={styles.subtitle}>Choose a supplier and add one or more product lines.</Text></View>
    {error ? <View style={styles.errorBox}><Text style={styles.errorText}>{error}</Text></View> : null}
    <View style={styles.sectionHead}><Text style={styles.sectionTitle}>Supplier</Text><Text style={styles.required}>Required</Text></View>
    {suppliers.length ? <View style={styles.supplierList}>{suppliers.map((supplier) => <TouchableOpacity key={supplier.id} onPress={() => setSupplierId(supplier.id)} style={[styles.supplier, supplierId === supplier.id && styles.supplierSelected]}><View style={[styles.radio, supplierId === supplier.id && styles.radioSelected]}>{supplierId === supplier.id ? <View style={styles.radioDot} /> : null}</View><View style={styles.supplierText}><Text style={styles.supplierName}>{supplier.supplierName}</Text><Text style={styles.supplierEmail}>{supplier.email}</Text></View><Icon name="arrow" size={18} color={supplierId === supplier.id ? COLORS.primary : COLORS.textSecondary} /></TouchableOpacity>)}</View> : <EmptyState title="No active suppliers" message="Add a supplier before creating a purchase order." action="Add supplier" onPress={() => navigation.navigate('AddSupplier')} icon="suppliers" />}
    <View style={styles.sectionHead}><Text style={styles.sectionTitle}>Order details</Text></View>
    <View style={styles.panel}><FormField label="Order date" value={date} onChangeText={setDate} placeholder="YYYY-MM-DD" /><View style={styles.linesHeader}><Text style={styles.sectionTitle}>Product lines</Text><Text style={styles.lineCount}>{lineItems.length} selected</Text></View><SearchField value={query} onChangeText={setQuery} placeholder="Find a product by name or SKU" style={styles.search} />
      {visibleProducts.length ? visibleProducts.map((product) => <ProductLine key={product.id} product={product} value={selected[product.id]?.quantity || ''} onChange={(quantity) => setSelected((previous) => ({ ...previous, [product.id]: { quantity, unitPrice: product.unitPrice } }))} />) : <Text style={styles.noProducts}>{query ? 'No products match this search.' : 'No active products available.'}</Text>}
      <View style={styles.totalRow}><Text style={styles.totalLabel}>Estimated order total</Text><Text style={styles.totalValue}>${total.toFixed(2)}</Text></View>
    </View>
    <PrimaryButton title="Create draft order" icon="orders" loading={saving} onPress={create} style={styles.submit} />
  </ScrollView></KeyboardAvoidingView>;
}

function ProductLine({ product, value, onChange }) {
  return <View style={styles.productLine}><View style={styles.productIcon}><Icon name="products" size={16} color={COLORS.primary} /></View><View style={styles.productInfo}><Text style={styles.productName}>{product.productName}</Text><Text style={styles.productMeta}>{product.sku} · ${Number(product.unitPrice).toFixed(2)} each</Text></View><View style={styles.quantity}><Text style={styles.quantityLabel}>QTY</Text><TextInput value={value} onChangeText={onChange} placeholder="0" keyboardType="number-pad" style={styles.quantityInput} /></View></View>;
}

const styles = StyleSheet.create({ root: { flex: 1, backgroundColor: COLORS.background }, page: { padding: 18, paddingBottom: 38 }, intro: { marginBottom: 15 }, eyebrow: { color: COLORS.primary, fontSize: 9, fontWeight: '900', letterSpacing: 1.5, marginBottom: 5 }, title: { color: COLORS.navy, fontSize: 23, fontWeight: '900', letterSpacing: -0.4 }, subtitle: { color: COLORS.textSecondary, marginTop: 5, fontSize: 12 }, sectionHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 17, marginBottom: 9 }, sectionTitle: { color: COLORS.textPrimary, fontSize: 15, fontWeight: '900' }, required: { color: COLORS.textSecondary, fontSize: 10, fontWeight: '700' }, supplierList: { gap: 8 }, supplier: { minHeight: 63, flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.card, borderWidth: 1, borderColor: COLORS.border, borderRadius: RADII.sm, paddingHorizontal: 12, ...SHADOW }, supplierSelected: { borderColor: COLORS.primary, backgroundColor: '#F8FAFF' }, radio: { width: 19, height: 19, borderRadius: 10, borderWidth: 1.5, borderColor: COLORS.border, alignItems: 'center', justifyContent: 'center', marginRight: 10 }, radioSelected: { borderColor: COLORS.primary }, radioDot: { width: 9, height: 9, borderRadius: 5, backgroundColor: COLORS.primary }, supplierText: { flex: 1 }, supplierName: { color: COLORS.textPrimary, fontSize: 12, fontWeight: '800' }, supplierEmail: { color: COLORS.textSecondary, fontSize: 10, marginTop: 4 }, panel: { backgroundColor: COLORS.card, padding: 15, borderWidth: 1, borderColor: COLORS.border, borderRadius: RADII.md, ...SHADOW }, linesHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 5, marginBottom: 10 }, lineCount: { color: COLORS.textSecondary, fontSize: 10, fontWeight: '700' }, search: { marginBottom: 5 }, productLine: { minHeight: 66, flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: COLORS.border }, productIcon: { width: 33, height: 33, borderRadius: 11, backgroundColor: COLORS.primaryLight, alignItems: 'center', justifyContent: 'center', marginRight: 9 }, productInfo: { flex: 1, marginRight: 6 }, productName: { color: COLORS.textPrimary, fontSize: 11, fontWeight: '800' }, productMeta: { color: COLORS.textSecondary, fontSize: 9, marginTop: 4 }, quantity: { width: 54 }, quantityLabel: { color: COLORS.textSecondary, fontSize: 8, fontWeight: '900', textAlign: 'center', marginBottom: 3 }, quantityInput: { height: 34, textAlign: 'center', color: COLORS.textPrimary, borderWidth: 1, borderColor: COLORS.border, borderRadius: 8, backgroundColor: COLORS.background, fontSize: 12, fontWeight: '800' }, noProducts: { paddingVertical: 16, textAlign: 'center', color: COLORS.textSecondary, fontSize: 11 }, totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 15, marginTop: 5 }, totalLabel: { color: COLORS.textSecondary, fontSize: 11, fontWeight: '700' }, totalValue: { color: COLORS.navy, fontSize: 19, fontWeight: '900' }, submit: { marginTop: 14 }, errorBox: { padding: 11, borderRadius: RADII.sm, backgroundColor: COLORS.dangerLight }, errorText: { color: COLORS.danger, fontSize: 12, fontWeight: '600' }, loading: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.background }, loadingText: { color: COLORS.textSecondary, fontSize: 12, marginTop: 10 },
});
