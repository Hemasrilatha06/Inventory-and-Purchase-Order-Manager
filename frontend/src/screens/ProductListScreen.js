import { useCallback, useState } from 'react';
import {
  ActivityIndicator, Alert, FlatList, StyleSheet,
  Text, TouchableOpacity, View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { productService } from '../services/productService';
import { COLORS } from '../constants';

export default function ProductListScreen({ navigation }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchProducts = useCallback(() => {
    let cancelled = false;

    async function load() {
      try {
        setLoading(true);
        setError(null);
        const data = await productService.getAll();
        if (!cancelled) setProducts(data);
      } catch {
        if (!cancelled) setError('Failed to load products. Is the backend running?');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => { cancelled = true; };
  }, []);

  useFocusEffect(fetchProducts);

  const handleArchive = (product) => {
    Alert.alert(
      'Archive Product',
      `Archive "${product.productName}"? It will no longer appear in the active list.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Archive', style: 'destructive',
          onPress: async () => {
            try {
              await productService.archive(product.id);
              fetchProducts();
            } catch {
              Alert.alert('Error', 'Failed to archive product.');
            }
          },
        },
      ]
    );
  };

  if (loading) {
    return <ActivityIndicator style={styles.centered} size="large" color={COLORS.primary} />;
  }

  if (error) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryBtn} onPress={fetchProducts}>
          <Text style={styles.retryBtnText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={products}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={products.length === 0 && styles.centered}
        ListEmptyComponent={<Text style={styles.emptyText}>No products yet. Add one!</Text>}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.card, item.lowStock && styles.lowStockCard]}
            onPress={() => navigation.navigate('ProductDetail', { id: item.id })}
          >
            <View style={styles.cardHeader}>
              <Text style={styles.productName}>{item.productName}</Text>
              {item.lowStock && <Text style={styles.lowStockBadge}>LOW STOCK</Text>}
            </View>
            <Text style={styles.sku}>SKU: {item.sku}</Text>
            <View style={styles.cardFooter}>
              <Text style={styles.stock}>Stock: {item.currentStock}</Text>
              <Text style={styles.price}>${Number(item.unitPrice).toFixed(2)}</Text>
            </View>
            <TouchableOpacity
              style={styles.archiveBtn}
              onPress={() => handleArchive(item)}
            >
              <Text style={styles.archiveBtnText}>Archive</Text>
            </TouchableOpacity>
          </TouchableOpacity>
        )}
      />
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('AddProduct')}
      >
        <Text style={styles.fabText}>+ Add Product</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  card: {
    backgroundColor: COLORS.card,
    marginHorizontal: 16,
    marginTop: 12,
    borderRadius: 10,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  lowStockCard: {
    backgroundColor: COLORS.lowStock,
    borderColor: COLORS.lowStockBorder,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  productName: { fontSize: 16, fontWeight: '600', color: COLORS.textPrimary, flex: 1 },
  lowStockBadge: {
    fontSize: 10, fontWeight: '700', color: COLORS.warning,
    backgroundColor: '#FDE68A', paddingHorizontal: 6, paddingVertical: 2,
    borderRadius: 4, overflow: 'hidden',
  },
  sku: { fontSize: 12, color: COLORS.textSecondary, marginTop: 4 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
  stock: { fontSize: 14, color: COLORS.textPrimary },
  price: { fontSize: 14, fontWeight: '600', color: COLORS.primary },
  archiveBtn: { marginTop: 10, alignSelf: 'flex-end' },
  archiveBtnText: { fontSize: 13, color: COLORS.danger },
  emptyText: { fontSize: 15, color: COLORS.textSecondary },
  errorText: { fontSize: 15, color: COLORS.danger, textAlign: 'center', marginBottom: 12 },
  retryBtn: {
    backgroundColor: COLORS.primary, paddingHorizontal: 20,
    paddingVertical: 10, borderRadius: 8,
  },
  retryBtnText: { color: '#fff', fontWeight: '600' },
  fab: {
    margin: 16, backgroundColor: COLORS.primary,
    borderRadius: 10, padding: 16, alignItems: 'center',
  },
  fabText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
