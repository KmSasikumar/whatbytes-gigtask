import { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView,
  StyleSheet, Text, TextInput, View,
} from 'react-native';
import type { Task, TaskDraft, TaskPriority, TaskStatus } from '../types';
import { PRIORITY_LABELS, STATUS_LABELS } from '../types';
import { colors, radius, spacing } from '../theme';
import { Chip } from './Chip';

interface Props {
  visible: boolean;
  /** null = create mode */
  task: Task | null;
  onClose: () => void;
  onSave: (draft: TaskDraft) => void;
}

const EMPTY: TaskDraft = {
  title: '', description: '', client: '', location: '',
  status: 'todo', priority: 'medium', dueDate: '', payout: '',
};

export function TaskEditor({ visible, task, onClose, onSave }: Props) {
  const [draft, setDraft] = useState<TaskDraft>(EMPTY);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (visible) {
      setDraft(task ? { ...task } : EMPTY);
      setError(null);
    }
  }, [visible, task]);

  const set = <K extends keyof TaskDraft>(key: K, value: TaskDraft[K]) =>
    setDraft((d) => ({ ...d, [key]: value }));

  const save = () => {
    if (draft.title.trim().length < 3) {
      setError('Give the task a title (at least 3 characters).');
      return;
    }
    onSave({ ...draft, title: draft.title.trim() });
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={styles.root}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.header}>
          <Text style={styles.heading}>{task ? 'Edit task' : 'New task'}</Text>
          <Pressable onPress={onClose} hitSlop={10} accessibilityRole="button">
            <Text style={styles.close}>Cancel</Text>
          </Pressable>
        </View>
        <ScrollView contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled">
          <Text style={styles.label}>Title *</Text>
          <TextInput style={styles.input} value={draft.title} onChangeText={(v) => set('title', v)}
            placeholder="e.g. Deliver documents to client office" placeholderTextColor={colors.muted} />
          <Text style={styles.label}>Description</Text>
          <TextInput style={[styles.input, styles.multiline]} value={draft.description}
            onChangeText={(v) => set('description', v)} multiline
            placeholder="What needs to be done?" placeholderTextColor={colors.muted} />
          <Text style={styles.label}>Client</Text>
          <TextInput style={styles.input} value={draft.client} onChangeText={(v) => set('client', v)}
            placeholder="Who is this gig for?" placeholderTextColor={colors.muted} />
          <Text style={styles.label}>Location</Text>
          <TextInput style={styles.input} value={draft.location} onChangeText={(v) => set('location', v)}
            placeholder="Where?" placeholderTextColor={colors.muted} />
          <View style={styles.row}>
            <View style={styles.flex}>
              <Text style={styles.label}>Due</Text>
              <TextInput style={styles.input} value={draft.dueDate} onChangeText={(v) => set('dueDate', v)}
                placeholder="Today / 19 Dec" placeholderTextColor={colors.muted} />
            </View>
            <View style={styles.flex}>
              <Text style={styles.label}>Payout (₹)</Text>
              <TextInput style={styles.input} value={draft.payout}
                onChangeText={(v) => set('payout', v.replace(/[^0-9.]/g, ''))}
                keyboardType="numeric" placeholder="500" placeholderTextColor={colors.muted} />
            </View>
          </View>
          <Text style={styles.label}>Status</Text>
          <View style={styles.chips}>
            {(Object.keys(STATUS_LABELS) as TaskStatus[]).map((s) => (
              <Chip key={s} label={STATUS_LABELS[s]} selected={draft.status === s}
                onPress={() => set('status', s)} />
            ))}
          </View>
          <Text style={styles.label}>Priority</Text>
          <View style={styles.chips}>
            {(Object.keys(PRIORITY_LABELS) as TaskPriority[]).map((p) => (
              <Chip key={p} label={PRIORITY_LABELS[p]} selected={draft.priority === p}
                onPress={() => set('priority', p)} />
            ))}
          </View>
          {!!error && <Text style={styles.error}>{error}</Text>}
          <Pressable style={styles.save} onPress={save} accessibilityRole="button">
            <Text style={styles.saveText}>{task ? 'Save changes' : 'Create task'}</Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background, paddingTop: 56 },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: spacing.lg, paddingBottom: spacing.sm,
  },
  heading: { fontSize: 22, fontWeight: '800', color: colors.ink },
  close: { color: colors.primary, fontWeight: '700' },
  form: { padding: spacing.lg, gap: spacing.xs, paddingBottom: 48 },
  label: { fontSize: 13, fontWeight: '700', color: colors.ink, marginTop: spacing.sm },
  input: {
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border,
    borderRadius: radius.md, paddingHorizontal: 14, paddingVertical: 12,
    fontSize: 15, color: colors.ink,
  },
  multiline: { minHeight: 84, textAlignVertical: 'top' },
  row: { flexDirection: 'row', gap: spacing.md },
  flex: { flex: 1 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  error: { color: colors.danger, marginTop: spacing.sm },
  save: {
    backgroundColor: colors.primary, borderRadius: radius.md,
    paddingVertical: 15, alignItems: 'center', marginTop: spacing.lg,
  },
  saveText: { color: '#fff', fontWeight: '800', fontSize: 16 },
});
