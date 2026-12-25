import SupplierForm from '../components/SupplierForm';
import { supplierService } from '../services/supplierService';
export default function AddSupplierScreen({ navigation }) {
  return <SupplierForm submitLabel="Add Supplier" onSubmit={async (data) => { await supplierService.create(data); navigation.goBack(); }} />;
}
