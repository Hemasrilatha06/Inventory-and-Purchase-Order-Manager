import { useEffect, useState } from 'react';
import {
  ActivityIndicator, ScrollView, StyleSheet,
  Text, TouchableOpacity, View,
} from 'react-native';
import { productService } from '../services/productService';
import { COLORS } from '../constants';

export default function ProductDetailScreen({ route, navigation }) {
  const { id } = route.params;
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    productService.getById(id)
      .then(setProduct)
      .catch(() => setError('Failed to load product.'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <ActivityIndicator style={styles.centered} size="large" color={COLORS.primary} />;
  if (error) return <View style={styles.centered}><Text style={styles.errorText}>{error}</Text></View>;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {product.lowStock && (
        <View style={styles.lowStockBanner}>
          <Text style={styles.lowStockBannerText}>⚠ Low Stock — current stock is at or below minimum level</Text>
        </View>
      )}

      <Row label="Product Name" value={product.productName} />
      <Row label="SKU" value={product.sku} />
      <Row label="Category" value={product.category || '—'} />
      <Row label="Description" value={product.description || '—'} />
      <Row label="Unit Price" value={`$${Number(product.unitPrice).toFixed(2)}`} />
      <Row label="Current Stock" value={String(product.currentStock)} highlight={product.lowStock} />
      <Row label="Minimum Stock Level" value={String(product.minimumStockLevel)} />
      <Row label="Created" value={new Date(product.createdAt).toLocaleDateString()} />
      <Row label="Last Updated" value={new Date(product.updatedAt).toLocaleDateString()} />

      <TouchableOpacity
        style={styles.editBtn}
        onPress={() => navigation.navigate('EditProduct', { product })}
      >
        <Text style={styles.editBtnText}>Edit Product</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

function Row({ label, value, highlight }) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={[styles.value, highlight && styles.highlightValue]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 16 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  lowStockBanner: {
    backgroundColor: COLORS.lowStock,
    borderColor: COLORS.lowStockBorder,
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  lowStockBannerText: { color: '#92400E', fontWeight: '600', fontSize: 13 },
  row: {
    backgroundColor: COLORS.card,
    borderRadius: 8,
    padding: 14,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  label: { fontSize: 12, color: COLORS.textSecondary, marginBottom: 4 },
  value: { fontSize: 15, color: COLORS.textPrimary, fontWeight: '500' },
  highlightValue: { color: COLORS.danger, fontWeight: '700' },
  errorText: { color: COLORS.danger, fontSize: 15 },
  editBtn: {
    marginTop: 8, backgroundColor: COLORS.primary,
    borderRadius: 10, padding: 16, alignItems: 'center',
  },
  editBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
