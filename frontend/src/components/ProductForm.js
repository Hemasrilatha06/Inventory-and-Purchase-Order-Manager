import { useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { COLORS, RADII, SHADOW } from '../constants';
import { FormField } from './ui';

const FIELDS = [
  { key: 'productName', label: 'Product name', placeholder: 'e.g. Wireless mouse' },
  { key: 'sku', label: 'SKU', placeholder: 'e.g. WM-001', autoCapitalize: 'characters' },
  { key: 'category', label: 'Category', placeholder: 'e.g. Electronics' },
  { key: 'description', label: 'Description', placeholder: 'Product details', multiline: true },
  { key: 'unitPrice', label: 'Unit price', placeholder: '0.00', keyboardType: 'decimal-pad' },
  { key: 'currentStock', label: 'Current stock', placeholder: '0', keyboardType: 'numeric' },
  { key: 'minimumStockLevel', label: 'Minimum stock level', placeholder: '0', keyboardType: 'numeric' },
];

function validate(form) {
  if (!form.productName.trim()) return 'Product name is required.';
  if (!form.sku.trim()) return 'SKU is required.';
  const price = Number(form.unitPrice);
  if (!Number.isFinite(price) || price <= 0) return 'Unit price must be greater than 0.';
  const stock = Number(form.currentStock);
  if (!Number.isInteger(stock) || stock < 0) return 'Current stock must be a whole number of 0 or more.';
  const minimum = Number(form.minimumStockLevel);
  if (!Number.isInteger(minimum) || minimum < 0) return 'Minimum stock must be a whole number of 0 or more.';
  return null;
}

export default function ProductForm({ initialValues, onSubmit, submitLabel }) {
  const [form, setForm] = useState({ productName: '', sku: '', category: '', description: '', unitPrice: '', currentStock: '', minimumStockLevel: '', ...initialValues });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const set = (key, value) => setForm((previous) => ({ ...previous, [key]: value }));

  async function handleSubmit() {
    const validationError = validate(form);
    if (validationError) { setError(validationError); return; }
    setError(''); setSubmitting(true);
    try {
      await onSubmit({ productName: form.productName.trim(), sku: form.sku.trim(), category: form.category.trim() || null, description: form.description.trim() || null, unitPrice: Number(form.unitPrice), currentStock: Number(form.currentStock), minimumStockLevel: Number(form.minimumStockLevel) });
    } catch (e) { setError(e.message || 'Could not save product.'); }
    finally { setSubmitting(false); }
  }

  return <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
    <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
      <View style={styles.intro}><Text style={styles.eyebrow}>PRODUCT CATALOG</Text><Text style={styles.title}>{submitLabel}</Text><Text style={styles.subtitle}>Keep product details and stock thresholds up to date.</Text></View>
      <View style={styles.formCard}>{error ? <View style={styles.errorBox}><Text style={styles.errorText}>{error}</Text></View> : null}{FIELDS.map(({ key, ...fieldProps }) => <FormField key={key} {...fieldProps} label={`${fieldProps.label}${['productName', 'sku', 'unitPrice', 'currentStock', 'minimumStockLevel'].includes(key) ? ' *' : ''}`} value={form[key]} onChangeText={(value) => set(key, value)} />)}<TouchableOpacity style={[styles.button, submitting && styles.disabled]} onPress={handleSubmit} disabled={submitting}>{submitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>{submitLabel}</Text>}</TouchableOpacity></View>
    </ScrollView>
  </KeyboardAvoidingView>;
}

const styles = StyleSheet.create({ root: { flex: 1, backgroundColor: COLORS.background }, page: { padding: 18, paddingBottom: 35 }, intro: { marginBottom: 16 }, eyebrow: { color: COLORS.primary, fontSize: 9, fontWeight: '900', letterSpacing: 1.5, marginBottom: 6 }, title: { color: COLORS.navy, fontSize: 24, fontWeight: '900', letterSpacing: -0.4 }, subtitle: { color: COLORS.textSecondary, marginTop: 5, fontSize: 12 }, formCard: { backgroundColor: COLORS.card, padding: 16, borderWidth: 1, borderColor: COLORS.border, borderRadius: RADII.md, ...SHADOW }, button: { minHeight: 49, borderRadius: RADII.sm, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.primary, marginTop: 2 }, buttonText: { color: '#fff', fontWeight: '800', fontSize: 14 }, disabled: { opacity: 0.65 }, errorBox: { padding: 11, backgroundColor: COLORS.dangerLight, borderRadius: RADII.sm, marginBottom: 15 }, errorText: { color: COLORS.danger, fontSize: 12, fontWeight: '600' } });
