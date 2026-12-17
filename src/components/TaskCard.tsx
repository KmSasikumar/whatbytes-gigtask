import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Task } from '../types';
import { PRIORITY_LABELS, STATUS_LABELS } from '../types';
import { colors, radius, spacing } from '../theme';

interface Props {
  task: Task;
  onPress: () => void;
  onCycleStatus: () => void;
  onDelete: () => void;
}

const PRIORITY_COLORS = { high: colors.danger, medium: colors.warning, low: colors.success };
const STATUS_COLORS = { todo: colors.muted, in_progress: colors.primary, done: colors.success };

export function TaskCard({ task, onPress, onCycleStatus, onDelete }: Props) {
  const done = task.status === 'done';
  return (
    <Pressable onPress={onPress} style={styles.card} accessibilityRole="button">
      <View style={styles.topRow}>
        <Text style={[styles.title, done && styles.doneTitle]} numberOfLines={2}>
          {task.title}
        </Text>
        <Text style={[styles.priority, { color: PRIORITY_COLORS[task.priority] }]}>
          {PRIORITY_LABELS[task.priority]}
        </Text>
      </View>
      {!!task.description && (
        <Text style={styles.description} numberOfLines={2}>{task.description}</Text>
      )}
      <Text style={styles.meta}>
        {[task.client, task.location, task.dueDate && `Due: ${task.dueDate}`, task.payout && `₹${task.payout}`]
          .filter(Boolean)
          .join('  ·  ')}
      </Text>
      <View style={styles.actions}>
        <Pressable
          onPress={onCycleStatus}
          style={[styles.statusPill, { borderColor: STATUS_COLORS[task.status] }]}
          accessibilityRole="button"
          accessibilityLabel={`Status ${STATUS_LABELS[task.status]}. Tap to change.`}
        >
          <Text style={[styles.statusText, { color: STATUS_COLORS[task.status] }]}>
            {STATUS_LABELS[task.status]} ›
          </Text>
        </Pressable>
        <View style={styles.spacer} />
        <Text style={styles.edit}>Edit</Text>
        <Pressable onPress={onDelete} hitSlop={8} accessibilityRole="button" accessibilityLabel="Delete task">
          <Text style={styles.delete}>Delete</Text>
        </Pressable>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.xs,
  },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.sm },
  title: { flex: 1, fontSize: 16, fontWeight: '700', color: colors.ink },
  doneTitle: { textDecorationLine: 'line-through', color: colors.muted },
  priority: { fontSize: 12, fontWeight: '800', textTransform: 'uppercase' },
  description: { color: colors.muted, fontSize: 14, lineHeight: 20 },
  meta: { color: colors.muted, fontSize: 13 },
  actions: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginTop: spacing.xs },
  statusPill: { borderWidth: 1, borderRadius: radius.sm, paddingHorizontal: 10, paddingVertical: 5 },
  statusText: { fontSize: 13, fontWeight: '700' },
  spacer: { flex: 1 },
  edit: { color: colors.primary, fontWeight: '700', fontSize: 13 },
  delete: { color: colors.danger, fontWeight: '700', fontSize: 13 },
});
