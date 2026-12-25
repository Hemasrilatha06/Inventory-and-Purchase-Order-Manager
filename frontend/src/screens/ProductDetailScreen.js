import { useCallback, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { productService } from '../services/productService';
import { COLORS, RADII } from '../constants';
import { ErrorState, Icon, PrimaryButton, StatusBadge, Surface } from '../components/ui';

export default function ProductDetailScreen({ route, navigation }) {
  const { id } = route.params;
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const load = useCallback(() => {
    let cancelled = false;
    async function fetchProduct() {
      setLoading(true); setError('');
      try { const data = await productService.getById(id); if (!cancelled) setProduct(data); }
      catch (e) { if (!cancelled) setError(e.message || 'Could not load product details.'); }
      finally { if (!cancelled) setLoading(false); }
    }
    fetchProduct();
    return () => { cancelled = true; };
  }, [id]);
  useFocusEffect(load);

  if (loading) return <View style={styles.center}><ActivityIndicator size="large" color={COLORS.primary} /><Text style={styles.loadingText}>Loading product…</Text></View>;
  if (error) return <ScrollView contentContainerStyle={styles.page}><ErrorState message={error} onRetry={load} /></ScrollView>;
  const low = product.lowStock || product.currentStock <= product.minimumStockLevel;
  return <ScrollView style={styles.root} contentContainerStyle={styles.page}>
    <Surface style={styles.hero}><View style={styles.heroTop}><View style={styles.productIcon}><Icon name="products" color={COLORS.primary} size={22} /></View><StatusBadge status={product.archived ? 'ARCHIVED' : 'ACTIVE'} /></View><Text style={styles.name}>{product.productName}</Text><Text style={styles.sku}>{product.sku}{product.category ? `  ·  ${product.category}` : ''}</Text><View style={styles.priceBlock}><Text style={styles.priceLabel}>UNIT PRICE</Text><Text style={styles.price}>${Number(product.unitPrice).toFixed(2)}</Text></View></Surface>
    <View style={[styles.stockCard, low && styles.stockLow]}><View style={styles.stockRow}><View><Text style={styles.stockLabel}>CURRENT STOCK</Text><Text style={styles.stockValue}>{product.currentStock} <Text style={styles.units}>units</Text></Text></View>{low ? <StatusBadge status="DRAFT" label="LOW STOCK" /> : <StatusBadge status="ACTIVE" label="IN STOCK" />}</View><View style={styles.track}><View style={[styles.fill, { width: `${Math.max(4, Math.min(100, product.minimumStockLevel ? (product.currentStock / (product.minimumStockLevel * 1.5)) * 100 : 100))}%` }, low && styles.fillLow]} /></View><Text style={styles.minimum}>Minimum stock level · {product.minimumStockLevel} units</Text></View>
    <Text style={styles.section}>Product information</Text>
    <Surface style={styles.info}><InfoRow label="Category" value={product.category || 'Uncategorized'} /><InfoRow label="Description" value={product.description || 'No description provided'} /><InfoRow label="SKU" value={product.sku} last /></Surface>
    <PrimaryButton title="Edit product" icon="products" onPress={() => navigation.navigate('EditProduct', { product })} style={styles.editButton} />
  </ScrollView>;
}

function InfoRow({ label, value, last }) { return <View style={[styles.infoRow, !last && styles.infoBorder]}><Text style={styles.infoLabel}>{label}</Text><Text style={styles.infoValue}>{value}</Text></View>; }

const styles = StyleSheet.create({ root: { flex: 1, backgroundColor: COLORS.background }, page: { padding: 18, paddingBottom: 35 }, center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.background }, loadingText: { marginTop: 10, color: COLORS.textSecondary, fontSize: 12 }, hero: { padding: 18 }, heroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }, productIcon: { width: 48, height: 48, borderRadius: 16, backgroundColor: COLORS.primaryLight, alignItems: 'center', justifyContent: 'center' }, name: { marginTop: 15, color: COLORS.navy, fontSize: 24, fontWeight: '900', letterSpacing: -0.4 }, sku: { color: COLORS.textSecondary, fontSize: 12, marginTop: 5 }, priceBlock: { borderTopWidth: 1, borderTopColor: COLORS.border, marginTop: 16, paddingTop: 13 }, priceLabel: { color: COLORS.textSecondary, fontSize: 9, fontWeight: '900', letterSpacing: 1 }, price: { color: COLORS.primary, fontSize: 23, fontWeight: '900', marginTop: 4 }, stockCard: { marginTop: 13, backgroundColor: COLORS.successLight, borderRadius: RADII.md, padding: 16, borderWidth: 1, borderColor: '#CBE9DE' }, stockLow: { backgroundColor: COLORS.warningLight, borderColor: '#F3D6A8' }, stockRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }, stockLabel: { color: COLORS.textSecondary, fontSize: 9, fontWeight: '900', letterSpacing: 0.8 }, stockValue: { color: COLORS.navy, fontWeight: '900', fontSize: 27, marginTop: 3 }, units: { fontSize: 11, fontWeight: '600', color: COLORS.textSecondary }, track: { height: 6, backgroundColor: '#FFFFFFB8', borderRadius: 5, marginTop: 12, overflow: 'hidden' }, fill: { height: '100%', backgroundColor: COLORS.success, borderRadius: 5 }, fillLow: { backgroundColor: COLORS.warning }, minimum: { color: COLORS.textSecondary, marginTop: 8, fontSize: 10 }, section: { marginTop: 23, marginBottom: 10, color: COLORS.textPrimary, fontSize: 16, fontWeight: '900' }, info: { paddingVertical: 2 }, infoRow: { paddingVertical: 13 }, infoBorder: { borderBottomWidth: 1, borderBottomColor: COLORS.border }, infoLabel: { fontSize: 10, fontWeight: '700', color: COLORS.textSecondary, marginBottom: 4 }, infoValue: { color: COLORS.textPrimary, fontWeight: '600', fontSize: 13 }, editButton: { marginTop: 17 },
});
