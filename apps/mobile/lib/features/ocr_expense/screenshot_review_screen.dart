import 'dart:io';

import 'package:finance_api_client/finance_api_client.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../core/auth_controller.dart' show localExpenseStoreProvider;
import '../../core/category_suggestion.dart';
import '../../core/currencies.dart';
import '../../core/month_utils.dart';
import '../../widgets/money_keypad_sheet.dart';
import '../../widgets/zoomable_image.dart';
import '../quick_add_expense/quick_add_screen.dart' show categoriesProvider, localEntriesProvider;

/// One row of an in-review, still-unsaved extracted transaction. Nothing here
/// touches LocalExpenseStore until the user taps "Commit all".
class _EditableRow {
  _EditableRow({
    required this.id,
    required this.categoryId,
    required this.amount,
    required this.currency,
    required this.description,
  });

  factory _EditableRow.fromExtracted(int id, ExtractedTransaction transaction) {
    return _EditableRow(
      id: id,
      categoryId: transaction.category?.id,
      amount: transaction.amount.toDouble(),
      currency: transaction.currency,
      description: transaction.description,
    );
  }

  final int id;
  String? categoryId;
  double amount;
  String currency;
  String description;
}

/// Full pushed screen (not a sheet) reviewing the transactions an LLM
/// extracted from a shared screenshot. The screenshot stays pinned and
/// pinch-zoomable at the top for direct reconciliation against the rows
/// below. Nothing reaches LocalExpenseStore except through an explicit
/// "Commit all" tap.
class ScreenshotReviewScreen extends ConsumerStatefulWidget {
  const ScreenshotReviewScreen({super.key, required this.imageFile, required this.transactions});

  final File imageFile;
  final List<ExtractedTransaction> transactions;

  @override
  ConsumerState<ScreenshotReviewScreen> createState() => _ScreenshotReviewScreenState();
}

class _ScreenshotReviewScreenState extends ConsumerState<ScreenshotReviewScreen> {
  late List<_EditableRow> _rows;

  @override
  void initState() {
    super.initState();
    _rows = [
      for (var i = 0; i < widget.transactions.length; i++) _EditableRow.fromExtracted(i, widget.transactions[i]),
    ];
    _applyHistorySuggestions();
  }

  /// The LLM's own category guess frequently doesn't match one of your real
  /// categories by name — it has no idea "Starbucks" is what you personally
  /// call Dining Out. For any row it left unmatched, fall back to your own
  /// tracked history: same word-overlap heuristic as core/category_suggestion.dart,
  /// applied here rather than server-side since it needs your on-device data.
  Future<void> _applyHistorySuggestions() async {
    final unmatched = _rows.where((row) => row.categoryId == null).toList();
    if (unmatched.isEmpty) return;

    final store = ref.read(localExpenseStoreProvider);
    final history = await store.listAllRawEntries();
    if (!mounted || history.isEmpty) return;

    setState(() {
      for (final row in unmatched) {
        final suggested = suggestCategoryIdFromHistory(row.description, history);
        if (suggested != null) row.categoryId = suggested;
      }
    });
  }

  bool get _canCommit => _rows.isNotEmpty && _rows.every((row) => row.categoryId != null);

  void _removeRow(_EditableRow row) {
    setState(() => _rows.remove(row));
  }

  Future<void> _editAmount(_EditableRow row) async {
    final amount = await MoneyKeypadSheet.show(
      context,
      label: row.description.isNotEmpty ? row.description : 'Amount',
      currency: row.currency,
      decimalDigits: decimalDigitsFor(row.currency),
      initialAmount: row.amount,
    );
    if (amount == null) return;
    setState(() => row.amount = amount);
  }

  Future<void> _commitAll() async {
    final store = ref.read(localExpenseStoreProvider);
    final month = monthKey();
    for (final row in _rows) {
      final categoryId = row.categoryId;
      if (categoryId == null) continue;
      await store.addExpense(month, categoryId, row.amount, row.currency, description: row.description);
    }
    ref.invalidate(localEntriesProvider);

    if (!mounted) return;
    final count = _rows.length;
    final navigator = Navigator.of(context);
    final messenger = ScaffoldMessenger.of(context);
    navigator.pop();
    messenger.showSnackBar(
      SnackBar(content: Text('Saved $count expenses from screenshot')),
    );
  }

  @override
  Widget build(BuildContext context) {
    final categoriesAsync = ref.watch(categoriesProvider);

    return Scaffold(
      appBar: AppBar(title: const Text('Review screenshot')),
      body: Column(
        children: [
          SizedBox(
            height: MediaQuery.of(context).size.height * 0.35,
            width: double.infinity,
            child: ZoomableImage(imageFile: widget.imageFile),
          ),
          const Divider(height: 1),
          Expanded(
            child: _rows.isEmpty
                ? const Center(child: Text('No transactions detected in this screenshot'))
                : categoriesAsync.when(
                    loading: () => const Center(child: CircularProgressIndicator()),
                    error: (err, _) => Center(child: Text('Failed to load categories: $err')),
                    data: (categories) {
                      return ListView.builder(
                        itemCount: _rows.length,
                        itemBuilder: (context, index) {
                          final row = _rows[index];
                          return _TransactionRowEditor(
                            key: ValueKey(row.id),
                            row: row,
                            categories: categories,
                            onEditAmount: () => _editAmount(row),
                            onCurrencyChanged: (currency) => setState(() => row.currency = currency),
                            onCategoryChanged: (categoryId) => setState(() => row.categoryId = categoryId),
                            onDescriptionChanged: (description) => row.description = description,
                            onRemove: () => _removeRow(row),
                          );
                        },
                      );
                    },
                  ),
          ),
          SafeArea(
            top: false,
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Row(
                children: [
                  Expanded(
                    child: Text(
                      '${_rows.length} transaction${_rows.length == 1 ? '' : 's'}',
                      style: Theme.of(context).textTheme.bodyMedium,
                    ),
                  ),
                  ElevatedButton(
                    onPressed: _canCommit ? _commitAll : null,
                    child: const Text('Commit all'),
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class _TransactionRowEditor extends StatelessWidget {
  const _TransactionRowEditor({
    super.key,
    required this.row,
    required this.categories,
    required this.onEditAmount,
    required this.onCurrencyChanged,
    required this.onCategoryChanged,
    required this.onDescriptionChanged,
    required this.onRemove,
  });

  final _EditableRow row;
  final List<Category> categories;
  final VoidCallback onEditAmount;
  final ValueChanged<String> onCurrencyChanged;
  final ValueChanged<String?> onCategoryChanged;
  final ValueChanged<String> onDescriptionChanged;
  final VoidCallback onRemove;

  @override
  Widget build(BuildContext context) {
    final unmatched = row.categoryId == null;

    return Card(
      margin: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
      child: Padding(
        padding: const EdgeInsets.all(12),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Row(
              children: [
                Expanded(
                  child: Container(
                    padding: const EdgeInsets.symmetric(horizontal: 8),
                    decoration: BoxDecoration(
                      border: Border.all(color: unmatched ? Colors.red : Theme.of(context).dividerColor),
                      borderRadius: BorderRadius.circular(8),
                    ),
                    child: DropdownButtonHideUnderline(
                      child: DropdownButton<String>(
                        isExpanded: true,
                        value: row.categoryId,
                        hint: Text(
                          'Pick a category',
                          style: TextStyle(color: unmatched ? Colors.red : null),
                        ),
                        items: [
                          for (final category in categories)
                            DropdownMenuItem(value: category.id, child: Text(category.name)),
                        ],
                        onChanged: onCategoryChanged,
                      ),
                    ),
                  ),
                ),
                IconButton(
                  icon: const Icon(Icons.delete_outline),
                  onPressed: onRemove,
                ),
              ],
            ),
            const SizedBox(height: 8),
            Row(
              children: [
                Expanded(
                  child: OutlinedButton(
                    onPressed: onEditAmount,
                    child: Text('${row.amount.toStringAsFixed(decimalDigitsFor(row.currency))} ${row.currency}'),
                  ),
                ),
                const SizedBox(width: 8),
                DropdownButton<String>(
                  value: row.currency,
                  items: [
                    for (final code in supportedCurrencies) DropdownMenuItem(value: code, child: Text(code)),
                  ],
                  onChanged: (value) {
                    if (value != null) onCurrencyChanged(value);
                  },
                ),
              ],
            ),
            const SizedBox(height: 8),
            TextFormField(
              initialValue: row.description,
              decoration: const InputDecoration(labelText: 'Description'),
              onChanged: onDescriptionChanged,
            ),
          ],
        ),
      ),
    );
  }
}
