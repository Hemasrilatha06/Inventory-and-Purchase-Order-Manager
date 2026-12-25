import ProductForm from '../components/ProductForm';
import { productService } from '../services/productService';

export default function EditProductScreen({ route, navigation }) {
  const { product } = route.params;

  const initialValues = {
    productName: product.productName,
    sku: product.sku,
    category: product.category ?? '',
    description: product.description ?? '',
    unitPrice: String(product.unitPrice),
    currentStock: String(product.currentStock),
    minimumStockLevel: String(product.minimumStockLevel),
  };

  const handleSubmit = async (data) => {
    await productService.update(product.id, data);
    navigation.goBack();
  };

  return (
    <ProductForm
      initialValues={initialValues}
      onSubmit={handleSubmit}
      submitLabel="Save Changes"
    />
  );
}
