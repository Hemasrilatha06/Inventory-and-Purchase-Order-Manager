import { useState } from 'react';
import {
  ActivityIndicator, KeyboardAvoidingView, Platform,
  ScrollView, StyleSheet, Text, TextInput,
  TouchableOpacity, View,
} from 'react-native';
import { COLORS } from '../constants';

const FIELDS = [
  { key: 'productName', label: 'Product Name *', placeholder: 'e.g. Wireless Mouse' },
  { key: 'sku', label: 'SKU *', placeholder: 'e.g. WM-001', autoCapitalize: 'characters' },
  { key: 'category', label: 'Category', placeholder: 'e.g. Electronics' },
  { key: 'description', label: 'Description', placeholder: 'Optional description', multiline: true },
  { key: 'unitPrice', label: 'Unit Price *', placeholder: '0.00', keyboardType: 'decimal-pad' },
  { key: 'currentStock', label: 'Current Stock *', placeholder: '0', keyboardType: 'numeric' },
  { key: 'minimumStockLevel', label: 'Minimum Stock Level *', placeholder: '0', keyboardType: 'numeric' },
];

function validate(form) {
  if (!form.productName.trim()) return 'Product name is required.';
  if (!form.sku.trim()) return 'SKU is required.';
  const price = parseFloat(form.unitPrice);
  if (isNaN(price) || price <= 0) return 'Unit price must be a number greater than 0.';
  const stock = parseInt(form.currentStock, 10);
  if (isNaN(stock) || stock < 0) return 'Current stock must be 0 or more.';
  const minStock = parseInt(form.minimumStockLevel, 10);
  if (isNaN(minStock) || minStock < 0) return 'Minimum stock level must be 0 or more.';
  return null;
}

export default function ProductForm({ initialValues, onSubmit, submitLabel }) {
  const [form, setForm] = useState({
    productName: '',
    sku: '',
    category: '',
    description: '',
    unitPrice: '',
    currentStock: '',
    minimumStockLevel: '',
    ...initialValues,
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = async () => {
    const validationError = validate(form);
    if (validationError) { setError(validationError); return; }
    setError(null);
    setSubmitting(true);
    try {
      await onSubmit({
        productName: form.productName.trim(),
        sku: form.sku.trim(),
        category: form.category.trim() || null,
        description: form.description.trim() || null,
        unitPrice: parseFloat(form.unitPrice),
        currentStock: parseInt(form.currentStock, 10),
        minimumStockLevel: parseInt(form.minimumStockLevel, 10),
      });
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        {error && <Text style={styles.errorText}>{error}</Text>}

        {FIELDS.map(({ key, label, placeholder, keyboardType, multiline, autoCapitalize }) => (
          <View key={key} style={styles.field}>
            <Text style={styles.label}>{label}</Text>
            <TextInput
              style={[styles.input, multiline && styles.multilineInput]}
              placeholder={placeholder}
              placeholderTextColor={COLORS.textSecondary}
              value={String(form[key] ?? '')}
              onChangeText={(v) => set(key, v)}
              keyboardType={keyboardType ?? 'default'}
              multiline={multiline ?? false}
              autoCapitalize={autoCapitalize ?? 'sentences'}
            />
          </View>
        ))}

        <TouchableOpacity
          style={[styles.submitBtn, submitting && styles.submitBtnDisabled]}
          onPress={handleSubmit}
          disabled={submitting}
        >
          {submitting
            ? <ActivityIndicator color="#fff" />
            : <Text style={styles.submitBtnText}>{submitLabel}</Text>}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 16, paddingBottom: 40 },
  field: { marginBottom: 14 },
  label: { fontSize: 13, fontWeight: '600', color: COLORS.textPrimary, marginBottom: 6 },
  input: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    padding: 12,
    fontSize: 15,
    color: COLORS.textPrimary,
  },
  multilineInput: { minHeight: 80, textAlignVertical: 'top' },
  errorText: {
    color: COLORS.danger, backgroundColor: '#FEE2E2',
    borderRadius: 8, padding: 12, marginBottom: 14, fontSize: 14,
  },
  submitBtn: {
    backgroundColor: COLORS.primary, borderRadius: 10,
    padding: 16, alignItems: 'center', marginTop: 8,
  },
  submitBtnDisabled: { opacity: 0.6 },
  submitBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
