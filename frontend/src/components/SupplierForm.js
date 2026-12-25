import { useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { COLORS } from '../constants';

const FIELDS = [
  ['supplierName', 'Supplier name *'], ['contactPerson', 'Contact person'],
  ['email', 'Email *'], ['phone', 'Phone'], ['address', 'Address'],
];
export default function SupplierForm({ initialValues = {}, onSubmit, submitLabel }) {
  const [form, setForm] = useState({ supplierName: '', contactPerson: '', email: '', phone: '', address: '', ...initialValues });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function submit() {
    if (!form.supplierName.trim() || !form.email.trim()) return setError('Supplier name and email are required.');
    setBusy(true); setError('');
    try { await onSubmit({ ...form, supplierName: form.supplierName.trim(), email: form.email.trim() }); }
    catch (e) { setError(e.message || 'Could not save supplier.'); }
    finally { setBusy(false); }
  }
  return <ScrollView contentContainerStyle={styles.body}>
    {error ? <Text style={styles.error}>{error}</Text> : null}
    {FIELDS.map(([key, label]) => <View key={key} style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput style={styles.input} value={form[key]} onChangeText={(v) => setForm((f) => ({ ...f, [key]: v }))} keyboardType={key === 'email' ? 'email-address' : 'default'} autoCapitalize={key === 'email' ? 'none' : 'sentences'} multiline={key === 'address'} />
    </View>)}
    <TouchableOpacity style={styles.button} disabled={busy} onPress={submit}>{busy ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>{submitLabel}</Text>}</TouchableOpacity>
  </ScrollView>;
}
const styles = StyleSheet.create({ body: { padding: 16 }, field: { marginBottom: 14 }, label: { color: COLORS.textPrimary, marginBottom: 5, fontWeight: '600' }, input: { backgroundColor: COLORS.card, borderColor: COLORS.border, borderWidth: 1, borderRadius: 8, padding: 12, color: COLORS.textPrimary }, button: { backgroundColor: COLORS.primary, borderRadius: 9, padding: 15, alignItems: 'center' }, buttonText: { color: '#fff', fontWeight: '700' }, error: { color: COLORS.danger, marginBottom: 12 } });
