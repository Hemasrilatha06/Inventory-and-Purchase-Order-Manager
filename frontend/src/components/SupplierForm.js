import { useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { COLORS, RADII, SHADOW } from '../constants';
import { FormField } from './ui';

const FIELDS = [
  { key: 'supplierName', label: 'Supplier name', placeholder: 'Company or supplier name', required: true },
  { key: 'contactPerson', label: 'Contact person', placeholder: 'Primary contact' },
  { key: 'email', label: 'Email address', placeholder: 'name@company.com', keyboardType: 'email-address', autoCapitalize: 'none', required: true },
  { key: 'phone', label: 'Phone number', placeholder: 'Contact phone', keyboardType: 'phone-pad' },
  { key: 'address', label: 'Address', placeholder: 'Business address', multiline: true },
];

export default function SupplierForm({ initialValues = {}, onSubmit, submitLabel }) {
  const [form, setForm] = useState({ supplierName: '', contactPerson: '', email: '', phone: '', address: '', ...initialValues });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function submit() {
    if (!form.supplierName.trim()) return setError('Supplier name is required.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) return setError('Enter a valid email address.');
    setBusy(true); setError('');
    try { await onSubmit({ ...form, supplierName: form.supplierName.trim(), email: form.email.trim() }); }
    catch (e) { setError(e.message || 'Could not save supplier.'); }
    finally { setBusy(false); }
  }
  return <ScrollView style={styles.root} contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
    <View style={styles.intro}><Text style={styles.eyebrow}>SUPPLIER DIRECTORY</Text><Text style={styles.title}>{submitLabel}</Text><Text style={styles.subtitle}>Supplier contacts are available when creating purchase orders.</Text></View>
    <View style={styles.card}>{error ? <View style={styles.errorBox}><Text style={styles.errorText}>{error}</Text></View> : null}{FIELDS.map(({ key, ...fieldProps }) => <FormField key={key} {...fieldProps} label={`${fieldProps.label}${fieldProps.required ? ' *' : ''}`} value={form[key]} onChangeText={(value) => setForm((previous) => ({ ...previous, [key]: value }))} />)}<TouchableOpacity style={[styles.button, busy && styles.disabled]} disabled={busy} onPress={submit}>{busy ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>{submitLabel}</Text>}</TouchableOpacity></View>
  </ScrollView>;
}

const styles = StyleSheet.create({ root: { flex: 1, backgroundColor: COLORS.background }, page: { padding: 18, paddingBottom: 35 }, intro: { marginBottom: 16 }, eyebrow: { color: COLORS.primary, fontSize: 9, fontWeight: '900', letterSpacing: 1.5, marginBottom: 6 }, title: { color: COLORS.navy, fontSize: 24, fontWeight: '900', letterSpacing: -0.4 }, subtitle: { color: COLORS.textSecondary, marginTop: 5, fontSize: 12 }, card: { backgroundColor: COLORS.card, borderRadius: RADII.md, borderWidth: 1, borderColor: COLORS.border, padding: 16, ...SHADOW }, button: { minHeight: 49, borderRadius: RADII.sm, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' }, buttonText: { color: '#fff', fontWeight: '800', fontSize: 14 }, disabled: { opacity: 0.65 }, errorBox: { backgroundColor: COLORS.dangerLight, padding: 11, borderRadius: RADII.sm, marginBottom: 15 }, errorText: { color: COLORS.danger, fontSize: 12, fontWeight: '600' } });
