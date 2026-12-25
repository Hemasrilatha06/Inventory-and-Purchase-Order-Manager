import SupplierForm from '../components/SupplierForm';
import { supplierService } from '../services/supplierService';
export default function EditSupplierScreen({ route, navigation }) {
  const supplier = route.params.supplier;
  return <SupplierForm initialValues={supplier} submitLabel="Save Changes" onSubmit={async (data) => { await supplierService.update(supplier.id, data); navigation.goBack(); }} />;
}
