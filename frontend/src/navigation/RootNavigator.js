import { createNativeStackNavigator } from '@react-navigation/native-stack';
import HomeScreen from '../screens/HomeScreen';
import ProductListScreen from '../screens/ProductListScreen';
import ProductDetailScreen from '../screens/ProductDetailScreen';
import AddProductScreen from '../screens/AddProductScreen';
import EditProductScreen from '../screens/EditProductScreen';
import SupplierListScreen from '../screens/SupplierListScreen';
import AddSupplierScreen from '../screens/AddSupplierScreen';
import EditSupplierScreen from '../screens/EditSupplierScreen';
import SupplierDetailScreen from '../screens/SupplierDetailScreen';
import PurchaseOrderListScreen from '../screens/PurchaseOrderListScreen';
import CreatePurchaseOrderScreen from '../screens/CreatePurchaseOrderScreen';
import PurchaseOrderDetailScreen from '../screens/PurchaseOrderDetailScreen';
import ReceiveStockScreen from '../screens/ReceiveStockScreen';
import { COLORS } from '../constants';

const Stack = createNativeStackNavigator();

export default function RootNavigator() {
  return (
    <Stack.Navigator initialRouteName="Home" screenOptions={{
      headerStyle: { backgroundColor: COLORS.navy },
      headerTintColor: '#FFFFFF',
      headerTitleStyle: { fontSize: 16, fontWeight: '800' },
      headerShadowVisible: false,
      contentStyle: { backgroundColor: COLORS.background },
    }}>
      <Stack.Screen name="Home" component={HomeScreen} options={{ headerShown: false }} />
      <Stack.Screen name="ProductList" component={ProductListScreen} options={{ title: 'Products' }} />
      <Stack.Screen name="ProductDetail" component={ProductDetailScreen} options={{ title: 'Product Details' }} />
      <Stack.Screen name="AddProduct" component={AddProductScreen} options={{ title: 'Add Product' }} />
      <Stack.Screen name="EditProduct" component={EditProductScreen} options={{ title: 'Edit Product' }} />
      <Stack.Screen name="SupplierList" component={SupplierListScreen} options={{ title: 'Suppliers' }} />
      <Stack.Screen name="AddSupplier" component={AddSupplierScreen} options={{ title: 'Add Supplier' }} />
      <Stack.Screen name="EditSupplier" component={EditSupplierScreen} options={{ title: 'Edit Supplier' }} />
      <Stack.Screen name="SupplierDetail" component={SupplierDetailScreen} options={{ title: 'Supplier Details' }} />
      <Stack.Screen name="PurchaseOrderList" component={PurchaseOrderListScreen} options={{ title: 'Purchase Orders' }} />
      <Stack.Screen name="CreatePurchaseOrder" component={CreatePurchaseOrderScreen} options={{ title: 'Create Purchase Order' }} />
      <Stack.Screen name="PurchaseOrderDetail" component={PurchaseOrderDetailScreen} options={{ title: 'Purchase Order Details' }} />
      <Stack.Screen name="ReceiveStock" component={ReceiveStockScreen} options={{ title: 'Receive Stock' }} />
    </Stack.Navigator>
  );
}
