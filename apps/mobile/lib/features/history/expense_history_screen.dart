import 'package:finance_api_client/finance_api_client.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../core/auth_controller.dart' show localExpenseStoreProvider;
import '../../core/local_expense_store.dart';
import '../../core/month_utils.dart';
import '../../widgets/edit_entry_sheet.dart';
import '../quick_add_expense/quick_add_screen.dart' show categoriesProvider, localEntriesProvider;

/// One entry alongside its position in [LocalExpenseStore.listRawEntries]'s
/// result for that month — [LocalExpenseStore.updateEntry]/[deleteEntry]
/// address a record by that position, so it has to travel with the entry
/// from here through to the edit sheet.
typedef _IndexedEntry = (int index, LocalExpenseEntry entry);

/// Every individually-tracked local entry for one month, newest first —
/// unlike the Quick Add grid (which only shows the running per-category
/// total), this is the raw log: one row per add, with its own date/time,
/// category, amount, currency and note.
final _monthEntriesProvider = FutureProvider.autoDispose.family<List<_IndexedEntry>, String>((ref, month) async {
  final store = ref.watch(localExpenseStoreProvider);
  final entries = await store.listRawEntries(month);
  final indexed = [for (var i = 0; i < entries.length; i++) (i, entries[i])];
  return indexed.reversed.toList(); // stored oldest-first; show newest-first
});

final _trackedMonthsProvider = FutureProvider.autoDispose<List<String>>((ref) async {
  final store = ref.watch(localExpenseStoreProvider);
  final months = await store.listTrackedMonths();
  months.sort();
  return months.reversed.toList();
});

class ExpenseHistoryScreen extends ConsumerStatefulWidget {
  const ExpenseHistoryScreen({super.key});

  @override
  ConsumerState<ExpenseHistoryScreen> createState() => _ExpenseHistoryScreenState();
}

class _ExpenseHistoryScreenState extends ConsumerState<ExpenseHistoryScreen> {
  late String _month = monthKey();

  Future<void> _editEntry(int index, LocalExpenseEntry entry) async {
    final outcome = await EditEntrySheet.show(context, entry: entry);
    if (outcome == null) return;

    final store = ref.read(localExpenseStoreProvider);
    switch (outcome) {
      case EditEntrySaved(:final entry):
        await store.updateEntry(_month, index, entry);
      case EditEntryDeleted():
        await store.deleteEntry(_month, index);
    }

    ref.invalidate(_monthEntriesProvider(_month));
    // Keep the Quick Add grid's running totals in sync with the edit.
    ref.invalidate(localEntriesProvider);
  }

  @override
  Widget build(BuildContext context) {
    final monthsAsync = ref.watch(_trackedMonthsProvider);
    final entriesAsync = ref.watch(_monthEntriesProvider(_month));
    final categoriesAsync = ref.watch(categoriesProvider);

    return Scaffold(
      appBar: AppBar(
        title: const Text('History'),
        actions: [
          monthsAsync.when(
            loading: () => const SizedBox.shrink(),
            error: (_, _) => const SizedBox.shrink(),
            data: (months) {
              final options = {_month, ...months}.toList()..sort((a, b) => b.compareTo(a));
              return Padding(
                padding: const EdgeInsets.only(right: 12),
                child: DropdownButton<String>(
                  value: _month,
                  underline: const SizedBox.shrink(),
                  items: options.map((m) => DropdownMenuItem(value: m, child: Text(m))).toList(),
                  onChanged: (value) {
                    if (value != null) setState(() => _month = value);
                  },
                ),
              );
            },
          ),
        ],
      ),
      body: entriesAsync.when(
        loading: () => const Center(child: CircularProgressIndicator()),
        error: (err, _) => Center(child: Text('Failed to load history: $err')),
        data: (entries) {
          if (entries.isEmpty) {
            return const Center(child: Text('No entries tracked this month.'));
          }
          final categories = categoriesAsync.value ?? const <Category>[];
          return ListView.separated(
            itemCount: entries.length,
            separatorBuilder: (_, _) => const Divider(height: 1),
            itemBuilder: (context, listIndex) {
              final (index, entry) = entries[listIndex];
              final categoryName = categories
                  .firstWhere(
                    (c) => c.id == entry.categoryId,
                    orElse: () => Category((b) => b
                      ..id = entry.categoryId
                      ..ownerId = ''
                      ..name = 'Unknown category'
                      ..active = true
                      ..createdAt = entry.date
                      ..updatedAt = entry.date),
                  )
                  .name;
              return ListTile(
                title: Text(categoryName),
                subtitle: Text(
                  entry.description?.isNotEmpty == true
                      ? '${entry.description} · ${_formatTime(entry.date)}'
                      : _formatTime(entry.date),
                ),
                trailing: Text(
                  '${entry.amount.toStringAsFixed(entry.amount.truncateToDouble() == entry.amount ? 0 : 2)} ${entry.currency}',
                  style: Theme.of(context).textTheme.titleSmall,
                ),
                onTap: () => _editEntry(index, entry),
              );
            },
          );
        },
      ),
    );
  }
}

String _formatTime(DateTime date) {
  final d = date.toLocal();
  final month = d.month.toString().padLeft(2, '0');
  final day = d.day.toString().padLeft(2, '0');
  final hour = d.hour.toString().padLeft(2, '0');
  final minute = d.minute.toString().padLeft(2, '0');
  return '$month/$day $hour:$minute';
}
