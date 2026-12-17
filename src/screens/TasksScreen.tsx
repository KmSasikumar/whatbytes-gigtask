import { useEffect, useMemo, useState } from 'react';
import {
  Alert, FlatList, Pressable, ScrollView, StyleSheet, Text, TextInput, View,
} from 'react-native';
import { useAuthStore } from '../store/authStore';
import { selectVisibleTasks, useTaskStore } from '../store/taskStore';
import type { Task, TaskDraft } from '../types';
import { PRIORITY_LABELS, STATUS_LABELS } from '../types';
import { colors, radius, spacing } from '../theme';
import { Chip } from '../components/Chip';
import { TaskCard } from '../components/TaskCard';
import { TaskEditor } from '../components/TaskEditor';

export function TasksScreen() {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const store = useTaskStore();
  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);

  useEffect(() => {
    if (user) void store.loadForUser(user.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  const visible = useMemo(() => selectVisibleTasks(store), [store]);
  const counts = useMemo(
    () => ({
      total: store.tasks.length,
      todo: store.tasks.filter((t) => t.status === 'todo').length,
      inProgress: store.tasks.filter((t) => t.status === 'in_progress').length,
      done: store.tasks.filter((t) => t.status === 'done').length,
    }),
    [store.tasks],
  );

  if (!user) return null;

  const openCreate = () => { setEditing(null); setEditorOpen(true); };
  const openEdit = (task: Task) => { setEditing(task); setEditorOpen(true); };

  const save = async (draft: TaskDraft) => {
    if (editing) await store.updateTask(editing.id, draft);
    else await store.addTask(user.id, draft);
    setEditorOpen(false);
  };

  const confirmDelete = (task: Task) =>
    Alert.alert('Delete task?', `"${task.title}" will be removed permanently.`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => void store.deleteTask(task.id) },
    ]);

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <View style={styles.flex}>
          <Text style={styles.greeting}>Hi, {user.name.split(' ')[0]}</Text>
          <Text style={styles.sub}>
            {counts.total} tasks · {counts.todo} to do · {counts.inProgress} in progress · {counts.done} done
          </Text>
        </View>
        <Pressable onPress={() => void logout()} hitSlop={10} accessibilityRole="button">
          <Text style={styles.logout}>Log out</Text>
        </Pressable>
      </View>

      <TextInput
        style={styles.search}
        value={store.search}
        onChangeText={store.setSearch}
        placeholder="Search title, client or location…"
        placeholderTextColor={colors.muted}
        returnKeyType="search"
      />

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
        <Chip label="All" selected={store.statusFilter === 'all'} onPress={() => store.setStatusFilter('all')} />
        {(Object.keys(STATUS_LABELS) as Array<keyof typeof STATUS_LABELS>).map((s) => (
          <Chip key={s} label={STATUS_LABELS[s]} selected={store.statusFilter === s}
            onPress={() => store.setStatusFilter(s)} />
        ))}
        <View style={styles.divider} />
        <Chip label="Any priority" selected={store.priorityFilter === 'all'}
          onPress={() => store.setPriorityFilter('all')} />
        {(Object.keys(PRIORITY_LABELS) as Array<keyof typeof PRIORITY_LABELS>).map((p) => (
          <Chip key={p} label={PRIORITY_LABELS[p]} selected={store.priorityFilter === p}
            onPress={() => store.setPriorityFilter(p)} />
        ))}
      </ScrollView>

      <FlatList
        data={visible}
        keyExtractor={(t) => t.id}
        contentContainerStyle={styles.list}
        ItemSeparatorComponent={() => <View style={{ height: spacing.sm }} />}
        renderItem={({ item }) => (
          <TaskCard
            task={item}
            onPress={() => openEdit(item)}
            onCycleStatus={() => void store.cycleStatus(item.id)}
            onDelete={() => confirmDelete(item)}
          />
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>No tasks here</Text>
            <Text style={styles.emptyText}>
              {store.tasks.length === 0
                ? 'Tap “+ New task” to add your first gig.'
                : 'Nothing matches your search/filters.'}
            </Text>
            {store.tasks.length > 0 && (
              <Pressable onPress={store.clearFilters} accessibilityRole="button">
                <Text style={styles.clear}>Clear filters</Text>
              </Pressable>
            )}
          </View>
        }
      />

      <Pressable style={styles.fab} onPress={openCreate} accessibilityRole="button">
        <Text style={styles.fabText}>+ New task</Text>
      </Pressable>

      <TaskEditor visible={editorOpen} task={editing}
        onClose={() => setEditorOpen(false)} onSave={(d) => void save(d)} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background, paddingTop: 56 },
  header: {
    flexDirection: 'row', alignItems: 'flex-start',
    paddingHorizontal: spacing.lg, paddingBottom: spacing.sm,
  },
  flex: { flex: 1 },
  greeting: { fontSize: 26, fontWeight: '900', color: colors.ink },
  sub: { color: colors.muted, marginTop: 2, fontSize: 13 },
  logout: { color: colors.primary, fontWeight: '700', marginTop: 6 },
  search: {
    marginHorizontal: spacing.lg, backgroundColor: colors.surface, borderWidth: 1,
    borderColor: colors.border, borderRadius: radius.md,
    paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, color: colors.ink,
  },
  filters: { paddingHorizontal: spacing.lg, paddingVertical: spacing.md, gap: spacing.sm, alignItems: 'center' },
  divider: { width: 1, height: 24, backgroundColor: colors.border, marginHorizontal: 2 },
  list: { paddingHorizontal: spacing.lg, paddingBottom: 110 },
  empty: { alignItems: 'center', paddingTop: 64, gap: spacing.xs },
  emptyTitle: { fontSize: 18, fontWeight: '800', color: colors.ink },
  emptyText: { color: colors.muted, textAlign: 'center' },
  clear: { color: colors.primary, fontWeight: '700', marginTop: spacing.sm },
  fab: {
    position: 'absolute', right: spacing.lg, bottom: 36,
    backgroundColor: colors.primary, borderRadius: radius.lg,
    paddingHorizontal: 22, paddingVertical: 15,
    shadowColor: '#000', shadowOpacity: 0.18, shadowRadius: 10, shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  fabText: { color: '#fff', fontWeight: '800', fontSize: 15 },
});
