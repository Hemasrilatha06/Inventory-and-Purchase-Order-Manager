import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { productService } from '../services/productService';
import { COLORS, RADII, SHADOW } from '../constants';
import { EmptyState, ErrorState, Icon, PrimaryButton, SearchField, StatusBadge } from '../components/ui';

export default function ProductListScreen({ navigation, route }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState(route.params?.filter === 'low-stock' ? 'Low stock' : 'All');

  const load = useCallback(() => {
    let cancelled = false;
    async function fetchProducts() {
      setLoading(true); setError('');
      try { const data = await productService.getAll(); if (!cancelled) setProducts(data); }
      catch (e) { if (!cancelled) setError(e.message || 'Could not load products.'); }
      finally { if (!cancelled) setLoading(false); }
    }
    fetchProducts();
    return () => { cancelled = true; };
  }, []);
  useFocusEffect(load);

  const categories = useMemo(() => ['All', 'Low stock', ...new Set(products.map((p) => p.category).filter(Boolean))], [products]);
  const filtered = useMemo(() => products.filter((product) => {
    const term = search.trim().toLowerCase();
    const matchesText = !term || `${product.productName} ${product.sku} ${product.category || ''}`.toLowerCase().includes(term);
    const isLow = product.lowStock || product.currentStock <= product.minimumStockLevel;
    return matchesText && (category === 'All' || (category === 'Low stock' ? isLow : product.category === category));
  }), [products, search, category]);

  function archive(product) {
    Alert.alert('Archive product', `Archive ${product.productName}?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Archive', style: 'destructive', onPress: async () => { try { await productService.archive(product.id); load(); } catch (e) { Alert.alert('Could not archive product', e.message); } } },
    ]);
  }

  return <View style={styles.root}>
    <FlatList
      data={loading ? [] : filtered}
      keyExtractor={(item) => String(item.id)}
      contentContainerStyle={styles.content}
      ListHeaderComponent={<>
        <View style={styles.heading}><View><Text style={styles.eyebrow}>CATALOG</Text><Text style={styles.title}>Products</Text><Text style={styles.subtitle}>{products.length} active products in your inventory</Text></View><View style={styles.headingIcon}><Icon name="products" size={21} color={COLORS.primary} /></View></View>
        <SearchField value={search} onChangeText={setSearch} placeholder="Search name, SKU, category" />
        <FlatList horizontal data={categories} keyExtractor={(value) => value} showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters} renderItem={({ item }) => <TouchableOpacity onPress={() => setCategory(item)} style={[styles.chip, category === item && styles.chipSelected]}><Text style={[styles.chipText, category === item && styles.chipTextSelected]}>{item}</Text></TouchableOpacity>} />
      </>}
      ListEmptyComponent={loading ? <View style={styles.loading}><ActivityIndicator size="large" color={COLORS.primary} /><Text style={styles.loadingText}>Loading products…</Text></View> : error ? <ErrorState message={error} onRetry={load} /> : <EmptyState title={search || category !== 'All' ? 'No matching products' : 'Your catalog is ready'} message={search || category !== 'All' ? 'Try a different search or filter.' : 'Add your first product to start tracking stock.'} action={!search && category === 'All' ? 'Add a product' : undefined} onPress={() => navigation.navigate('AddProduct')} icon="products" />}
      renderItem={({ item }) => <ProductCard product={item} onPress={() => navigation.navigate('ProductDetail', { id: item.id })} onArchive={() => archive(item)} />}
      ListFooterComponent={!error && !loading ? <PrimaryButton title="Add product" icon="plus" onPress={() => navigation.navigate('AddProduct')} style={styles.addButton} /> : null}
      keyboardShouldPersistTaps="handled"
    />
  </View>;
}

function ProductCard({ product, onPress, onArchive }) {
  const low = product.lowStock || product.currentStock <= product.minimumStockLevel;
  return <TouchableOpacity activeOpacity={0.84} style={styles.card} onPress={onPress}>
    <View style={styles.cardTop}><View style={styles.productSymbol}><Icon name="products" color={COLORS.primary} size={18} /></View><View style={styles.productText}><Text numberOfLines={1} style={styles.productName}>{product.productName}</Text><Text style={styles.sku}>{product.sku}{product.category ? `  ·  ${product.category}` : ''}</Text></View><StatusBadge status={product.archived ? 'ARCHIVED' : 'ACTIVE'} /></View>
    <View style={styles.cardBottom}><View><Text style={styles.metaLabel}>AVAILABLE STOCK</Text><View style={styles.stockLine}><Text style={[styles.stockNumber, low && styles.lowNumber]}>{product.currentStock}</Text><Text style={styles.stockUnit}>units</Text>{low ? <View style={styles.lowBadge}><Icon name="alert" size={11} color={COLORS.warning} /><Text style={styles.lowText}>Low stock</Text></View> : null}</View></View><View style={styles.priceWrap}><Text style={styles.metaLabel}>UNIT PRICE</Text><Text style={styles.price}>${Number(product.unitPrice).toFixed(2)}</Text></View><TouchableOpacity hitSlop={8} onPress={(event) => { event.stopPropagation?.(); onArchive(); }} style={styles.moreButton}><Text style={styles.moreText}>···</Text></TouchableOpacity></View>
  </TouchableOpacity>;
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background }, content: { padding: 18, paddingBottom: 30 },
  heading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 17 }, eyebrow: { color: COLORS.primary, fontWeight: '900', fontSize: 9, letterSpacing: 1.5, marginBottom: 5 }, title: { color: COLORS.navy, fontWeight: '900', fontSize: 27, letterSpacing: -0.5 }, subtitle: { color: COLORS.textSecondary, fontSize: 12, marginTop: 4 }, headingIcon: { width: 46, height: 46, borderRadius: 16, backgroundColor: COLORS.primaryLight, alignItems: 'center', justifyContent: 'center' },
  filters: { gap: 7, paddingVertical: 13 }, chip: { borderRadius: RADII.pill, paddingHorizontal: 14, paddingVertical: 8, backgroundColor: COLORS.card, borderWidth: 1, borderColor: COLORS.border }, chipSelected: { backgroundColor: COLORS.navy, borderColor: COLORS.navy }, chipText: { color: COLORS.textSecondary, fontWeight: '700', fontSize: 11 }, chipTextSelected: { color: '#fff' },
  card: { padding: 14, backgroundColor: COLORS.card, borderRadius: RADII.md, borderWidth: 1, borderColor: COLORS.border, marginBottom: 10, ...SHADOW }, cardTop: { flexDirection: 'row', alignItems: 'center' }, productSymbol: { width: 39, height: 39, borderRadius: 13, backgroundColor: COLORS.primaryLight, alignItems: 'center', justifyContent: 'center', marginRight: 10 }, productText: { flex: 1, marginRight: 8 }, productName: { color: COLORS.textPrimary, fontSize: 14, fontWeight: '800' }, sku: { color: COLORS.textSecondary, fontSize: 10, marginTop: 4 },
  cardBottom: { borderTopWidth: 1, borderTopColor: COLORS.border, marginTop: 13, paddingTop: 12, flexDirection: 'row', alignItems: 'center' }, metaLabel: { color: COLORS.textSecondary, fontSize: 8, fontWeight: '900', letterSpacing: 0.7 }, stockLine: { flexDirection: 'row', alignItems: 'center', marginTop: 4 }, stockNumber: { color: COLORS.navy, fontSize: 18, fontWeight: '900' }, lowNumber: { color: COLORS.warning }, stockUnit: { color: COLORS.textSecondary, marginLeft: 4, fontSize: 10 }, lowBadge: { flexDirection: 'row', alignItems: 'center', gap: 3, marginLeft: 7, paddingHorizontal: 7, paddingVertical: 4, borderRadius: RADII.pill, backgroundColor: COLORS.warningLight }, lowText: { color: COLORS.warning, fontSize: 9, fontWeight: '800' }, priceWrap: { marginLeft: 'auto', alignItems: 'flex-end', marginRight: 12 }, price: { color: COLORS.navy, fontSize: 14, fontWeight: '800', marginTop: 4 }, moreButton: { width: 29, height: 29, borderRadius: 10, backgroundColor: COLORS.background, alignItems: 'center', justifyContent: 'center' }, moreText: { color: COLORS.textSecondary, fontWeight: '900', fontSize: 16, lineHeight: 18 },
  addButton: { marginTop: 8 }, loading: { alignItems: 'center', paddingVertical: 40 }, loadingText: { marginTop: 10, fontSize: 12, color: COLORS.textSecondary },
});
