import { ActivityIndicator, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { COLORS, RADII, SHADOW } from '../constants';

const ICONS = {
  home: '⌂', products: '▤', suppliers: '◉', orders: '▣', search: '⌕',
  plus: '+', arrow: '›', stock: '▥', clock: '◷', check: '✓', alert: '!',
};

export function Icon({ name, size = 18, color = COLORS.primary, style }) {
  return <Text style={[styles.icon, { fontSize: size, color }, style]}>{ICONS[name] || '·'}</Text>;
}

export function Surface({ children, style }) {
  return <View style={[styles.surface, style]}>{children}</View>;
}

export function SectionHeader({ title, action, onPress }) {
  return <View style={styles.sectionHeader}><Text style={styles.sectionTitle}>{title}</Text>{action ? <TouchableOpacity onPress={onPress}><Text style={styles.sectionAction}>{action}</Text></TouchableOpacity> : null}</View>;
}

export function StatusBadge({ status, label }) {
  const key = String(status || '').toUpperCase();
  const tone = key === 'COMPLETED' || key === 'ACTIVE' ? 'success'
    : key === 'PARTIALLY_RECEIVED' || key === 'DRAFT' ? 'warning'
      : key === 'ARCHIVED' ? 'muted' : 'blue';
  return <View style={[styles.badge, styles[`${tone}Badge`]]}><Text style={[styles.badgeText, styles[`${tone}Text`]]}>{label || key.replaceAll('_', ' ')}</Text></View>;
}

export function PrimaryButton({ title, onPress, loading = false, icon, disabled = false, style }) {
  return <TouchableOpacity activeOpacity={0.84} disabled={disabled || loading} onPress={onPress} style={[styles.button, (disabled || loading) && styles.buttonDisabled, style]}>
    {loading ? <ActivityIndicator color="#fff" /> : <>{icon ? <Icon name={icon} color="#fff" size={18} style={styles.buttonIcon} /> : null}<Text style={styles.buttonText}>{title}</Text></>}
  </TouchableOpacity>;
}

export function SearchField({ value, onChangeText, placeholder = 'Search', style }) {
  return <View style={[styles.search, style]}><Icon name="search" color={COLORS.textSecondary} size={20} /><TextInput value={value} onChangeText={onChangeText} placeholder={placeholder} placeholderTextColor={COLORS.textSecondary} style={styles.searchInput} returnKeyType="search" /></View>;
}

export function FormField({ label, value, onChangeText, placeholder, keyboardType, multiline = false, autoCapitalize = 'sentences', error, required: _required, ...props }) {
  return <View style={styles.fieldWrap}><Text style={styles.fieldLabel}>{label}</Text><TextInput {...props} style={[styles.input, multiline && styles.multiline, error && styles.inputError]} value={String(value ?? '')} onChangeText={onChangeText} placeholder={placeholder} placeholderTextColor={COLORS.textSecondary} keyboardType={keyboardType || 'default'} autoCapitalize={autoCapitalize} multiline={multiline} />{error ? <Text style={styles.fieldError}>{error}</Text> : null}</View>;
}

export function EmptyState({ title, message, action, onPress, icon = 'stock' }) {
  return <View style={styles.empty}><View style={styles.emptyIcon}><Icon name={icon} color={COLORS.primary} size={24} /></View><Text style={styles.emptyTitle}>{title}</Text><Text style={styles.emptyMessage}>{message}</Text>{action ? <TouchableOpacity onPress={onPress}><Text style={styles.emptyAction}>{action}</Text></TouchableOpacity> : null}</View>;
}

export function ErrorState({ message, onRetry }) {
  return <View style={styles.errorState}><View style={styles.errorIcon}><Icon name="alert" color={COLORS.danger} size={20} /></View><Text style={styles.errorTitle}>Something went wrong</Text><Text style={styles.errorMessage}>{message}</Text><TouchableOpacity style={styles.retry} onPress={onRetry}><Text style={styles.retryText}>Try again</Text></TouchableOpacity></View>;
}

export const uiStyles = StyleSheet.create({
  page: { flexGrow: 1, paddingHorizontal: 18, paddingTop: 16, paddingBottom: 32, backgroundColor: COLORS.background },
  row: { flexDirection: 'row', alignItems: 'center' },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  muted: { color: COLORS.textSecondary, fontSize: 13 },
  title: { color: COLORS.textPrimary, fontWeight: '800', fontSize: 24, letterSpacing: -0.5 },
});

const styles = StyleSheet.create({
  icon: { fontWeight: '700', textAlign: 'center' },
  surface: { backgroundColor: COLORS.card, borderWidth: 1, borderColor: COLORS.border, borderRadius: RADII.md, padding: 16, ...SHADOW },
  sectionHeader: { minHeight: 30, marginTop: 24, marginBottom: 11, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sectionTitle: { color: COLORS.textPrimary, fontSize: 17, fontWeight: '800', letterSpacing: -0.2 },
  sectionAction: { color: COLORS.primary, fontSize: 13, fontWeight: '700' },
  badge: { borderRadius: RADII.pill, paddingHorizontal: 10, paddingVertical: 5, alignSelf: 'flex-start' },
  badgeText: { fontSize: 10, fontWeight: '800', letterSpacing: 0.35 },
  successBadge: { backgroundColor: COLORS.successLight }, successText: { color: COLORS.success },
  warningBadge: { backgroundColor: COLORS.warningLight }, warningText: { color: COLORS.warning },
  blueBadge: { backgroundColor: COLORS.primaryLight }, blueText: { color: COLORS.primary },
  mutedBadge: { backgroundColor: '#EEF1F5' }, mutedText: { color: COLORS.textSecondary },
  button: { minHeight: 50, borderRadius: RADII.sm, backgroundColor: COLORS.primary, paddingHorizontal: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  buttonDisabled: { opacity: 0.62 }, buttonText: { color: '#fff', fontSize: 14, fontWeight: '800' }, buttonIcon: { marginRight: 7 },
  search: { minHeight: 48, borderRadius: RADII.sm, borderColor: COLORS.border, borderWidth: 1, backgroundColor: COLORS.card, paddingHorizontal: 13, flexDirection: 'row', alignItems: 'center' },
  searchInput: { flex: 1, height: 46, marginLeft: 8, color: COLORS.textPrimary, fontSize: 14 },
  fieldWrap: { marginBottom: 16 }, fieldLabel: { color: COLORS.textPrimary, fontSize: 12, fontWeight: '700', marginBottom: 7 },
  input: { minHeight: 48, backgroundColor: COLORS.card, borderColor: COLORS.border, borderWidth: 1, borderRadius: RADII.sm, paddingHorizontal: 13, paddingVertical: 12, color: COLORS.textPrimary, fontSize: 14 },
  multiline: { minHeight: 94, textAlignVertical: 'top' }, inputError: { borderColor: COLORS.danger }, fieldError: { color: COLORS.danger, fontSize: 11, marginTop: 5 },
  empty: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: 22, paddingVertical: 34, backgroundColor: COLORS.card, borderColor: COLORS.border, borderWidth: 1, borderRadius: RADII.md },
  emptyIcon: { width: 50, height: 50, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.primaryLight, marginBottom: 12 },
  emptyTitle: { color: COLORS.textPrimary, fontSize: 15, fontWeight: '800' }, emptyMessage: { marginTop: 5, color: COLORS.textSecondary, fontSize: 12, textAlign: 'center', lineHeight: 18 }, emptyAction: { marginTop: 13, color: COLORS.primary, fontWeight: '800', fontSize: 13 },
  errorState: { marginTop: 8, alignItems: 'center', padding: 22, borderRadius: RADII.md, backgroundColor: COLORS.card, borderWidth: 1, borderColor: COLORS.border },
  errorIcon: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center', borderRadius: RADII.pill, backgroundColor: COLORS.dangerLight, marginBottom: 8 },
  errorTitle: { color: COLORS.textPrimary, fontWeight: '800', fontSize: 15 }, errorMessage: { color: COLORS.textSecondary, textAlign: 'center', marginTop: 5, lineHeight: 18, fontSize: 12 },
  retry: { marginTop: 13, paddingHorizontal: 15, paddingVertical: 9, backgroundColor: COLORS.primaryLight, borderRadius: RADII.pill }, retryText: { color: COLORS.primary, fontSize: 12, fontWeight: '800' },
});
