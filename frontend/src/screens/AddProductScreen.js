import ProductForm from '../components/ProductForm';
import { productService } from '../services/productService';

export default function AddProductScreen({ navigation }) {
  const handleSubmit = async (data) => {
    await productService.create(data);
    navigation.goBack();
  };

  return <ProductForm onSubmit={handleSubmit} submitLabel="Add Product" />;
}
