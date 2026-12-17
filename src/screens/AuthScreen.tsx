import { useState } from 'react';
import {
  KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View,
} from 'react-native';
import { useAuthStore } from '../store/authStore';
import { colors, radius, spacing } from '../theme';

export function AuthScreen() {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const { login, register, error, clearError } = useAuthStore();

  const submit = async () => {
    setBusy(true);
    if (mode === 'login') await login(email, password);
    else await register(name, email, password);
    setBusy(false);
  };

  const switchMode = (next: 'login' | 'register') => {
    clearError();
    setMode(next);
  };

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Text style={styles.brand}>GigTask</Text>
      <Text style={styles.tagline}>Your gigs, organised. Works fully offline.</Text>

      <View style={styles.card}>
        <View style={styles.tabs}>
          <Pressable onPress={() => switchMode('login')} style={[styles.tab, mode === 'login' && styles.tabActive]}>
            <Text style={[styles.tabText, mode === 'login' && styles.tabTextActive]}>Log in</Text>
          </Pressable>
          <Pressable onPress={() => switchMode('register')} style={[styles.tab, mode === 'register' && styles.tabActive]}>
            <Text style={[styles.tabText, mode === 'register' && styles.tabTextActive]}>Create account</Text>
          </Pressable>
        </View>

        {mode === 'register' && (
          <>
            <Text style={styles.label}>Name</Text>
            <TextInput style={styles.input} value={name} onChangeText={setName}
              placeholder="Your name" placeholderTextColor={colors.muted} autoCapitalize="words" />
          </>
        )}
        <Text style={styles.label}>Email</Text>
        <TextInput style={styles.input} value={email} onChangeText={setEmail}
          placeholder="you@example.com" placeholderTextColor={colors.muted}
          autoCapitalize="none" keyboardType="email-address" autoComplete="email" />
        <Text style={styles.label}>Password</Text>
        <TextInput style={styles.input} value={password} onChangeText={setPassword}
          placeholder="At least 6 characters" placeholderTextColor={colors.muted}
          secureTextEntry autoComplete={mode === 'login' ? 'current-password' : 'new-password'} />

        {!!error && <Text style={styles.error}>{error}</Text>}

        <Pressable style={[styles.button, busy && styles.buttonBusy]} onPress={submit}
          disabled={busy} accessibilityRole="button">
          <Text style={styles.buttonText}>
            {busy ? 'Please wait…' : mode === 'login' ? 'Log in' : 'Create account'}
          </Text>
        </Pressable>
        <Text style={styles.note}>
          Demo authentication: your account is stored only on this device.
        </Text>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background, justifyContent: 'center', padding: spacing.lg },
  brand: { fontSize: 40, fontWeight: '900', color: colors.ink, textAlign: 'center' },
  tagline: { color: colors.muted, textAlign: 'center', marginTop: spacing.xs, marginBottom: spacing.lg },
  card: {
    backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1,
    borderColor: colors.border, padding: spacing.lg, gap: spacing.xs,
  },
  tabs: { flexDirection: 'row', backgroundColor: colors.primarySoft, borderRadius: radius.md, padding: 4, marginBottom: spacing.sm },
  tab: { flex: 1, paddingVertical: 10, borderRadius: radius.sm, alignItems: 'center' },
  tabActive: { backgroundColor: colors.surface },
  tabText: { fontWeight: '700', color: colors.muted },
  tabTextActive: { color: colors.primary },
  label: { fontSize: 13, fontWeight: '700', color: colors.ink, marginTop: spacing.sm },
  input: {
    borderWidth: 1, borderColor: colors.border, borderRadius: radius.md,
    paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, color: colors.ink,
  },
  error: { color: colors.danger, marginTop: spacing.sm },
  button: {
    backgroundColor: colors.primary, borderRadius: radius.md, paddingVertical: 15,
    alignItems: 'center', marginTop: spacing.md,
  },
  buttonBusy: { opacity: 0.6 },
  buttonText: { color: '#fff', fontWeight: '800', fontSize: 16 },
  note: { color: colors.muted, fontSize: 12, textAlign: 'center', marginTop: spacing.sm },
});
