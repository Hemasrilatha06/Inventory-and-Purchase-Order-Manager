import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { COLORS } from '../constants';

export default function HomeScreen({ navigation }) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Inventory &amp; Purchase Order Manager</Text>
      <Text style={styles.subtitle}>Select a module to get started.</Text>

      <TouchableOpacity
        style={styles.moduleBtn}
        onPress={() => navigation.navigate('ProductList')}
      >
        <Text style={styles.moduleBtnText}>📦  Products</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.moduleBtn} onPress={() => navigation.navigate('SupplierList')}>
        <Text style={styles.moduleBtnText}>Suppliers</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.moduleBtn} onPress={() => navigation.navigate('PurchaseOrderList')}>
        <Text style={styles.moduleBtnText}>Purchase Orders</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: COLORS.background,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
    color: COLORS.textPrimary,
  },
  subtitle: {
    fontSize: 15,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: 32,
  },
  moduleBtn: {
    width: '100%',
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
  },
  moduleBtnText: {
    fontSize: 17,
    fontWeight: '600',
    color: COLORS.primary,
  },
});
