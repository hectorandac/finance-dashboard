import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../core/currencies.dart';
import '../core/local_expense_store.dart';
import '../features/quick_add_expense/quick_add_screen.dart' show categoriesProvider;
import 'money_keypad_sheet.dart';

sealed class EditEntryOutcome {}

class EditEntrySaved extends EditEntryOutcome {
  EditEntrySaved(this.entry);
  final LocalExpenseEntry entry;
}

class EditEntryDeleted extends EditEntryOutcome {}

/// Edit (or delete) one already-committed local entry — for fixing a
/// mis-picked category or a typo'd amount after the fact, without clearing
/// and redoing the whole month.
class EditEntrySheet extends ConsumerStatefulWidget {
  const EditEntrySheet({required this.entry, super.key});

  final LocalExpenseEntry entry;

  /// Shows the sheet and returns the edit outcome, or null if dismissed
  /// without saving/deleting.
  static Future<EditEntryOutcome?> show(BuildContext context, {required LocalExpenseEntry entry}) {
    return showModalBottomSheet<EditEntryOutcome>(
      context: context,
      isScrollControlled: true,
      builder: (context) => EditEntrySheet(entry: entry),
    );
  }

  @override
  ConsumerState<EditEntrySheet> createState() => _EditEntrySheetState();
}

class _EditEntrySheetState extends ConsumerState<EditEntrySheet> {
  String? _categoryId = '';
  double _amount = 0;
  String _currency = 'USD';
  final _descriptionController = TextEditingController();

  @override
  void initState() {
    super.initState();
    _categoryId = widget.entry.categoryId;
    _amount = widget.entry.amount;
    _currency = widget.entry.currency;
    _descriptionController.text = widget.entry.description ?? '';
  }

  @override
  void dispose() {
    _descriptionController.dispose();
    super.dispose();
  }

  Future<void> _editAmount() async {
    final amount = await MoneyKeypadSheet.show(
      context,
      label: 'Amount',
      currency: _currency,
      decimalDigits: decimalDigitsFor(_currency),
      initialAmount: _amount,
    );
    if (amount != null) setState(() => _amount = amount);
  }

  Future<void> _delete() async {
    final confirmed = await showDialog<bool>(
      context: context,
      builder: (dialogContext) => AlertDialog(
        title: const Text('Delete this entry?'),
        content: const Text('This removes it from your local tracking. It cannot be undone.'),
        actions: [
          TextButton(onPressed: () => Navigator.of(dialogContext).pop(false), child: const Text('Cancel')),
          TextButton(onPressed: () => Navigator.of(dialogContext).pop(true), child: const Text('Delete')),
        ],
      ),
    );
    if (confirmed == true && mounted) {
      Navigator.of(context).pop(EditEntryDeleted());
    }
  }

  void _save() {
    final categoryId = _categoryId;
    if (categoryId == null) return;
    final description = _descriptionController.text.trim();
    Navigator.of(context).pop(EditEntrySaved(LocalExpenseEntry(
      categoryId: categoryId,
      amount: _amount,
      currency: _currency,
      date: widget.entry.date,
      description: description.isEmpty ? null : description,
    )));
  }

  @override
  Widget build(BuildContext context) {
    final categoriesAsync = ref.watch(categoriesProvider);

    return Padding(
      padding: EdgeInsets.only(
        left: 20,
        right: 20,
        top: 20,
        bottom: MediaQuery.of(context).viewInsets.bottom + 20,
      ),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Text('Edit entry', style: Theme.of(context).textTheme.titleMedium, textAlign: TextAlign.center),
          const SizedBox(height: 16),
          categoriesAsync.when(
            loading: () => const Padding(
              padding: EdgeInsets.symmetric(vertical: 12),
              child: Center(child: CircularProgressIndicator()),
            ),
            error: (err, _) => Text('Failed to load categories: $err'),
            data: (categories) => DropdownButtonFormField<String>(
              initialValue: _categoryId,
              decoration: const InputDecoration(labelText: 'Category', border: OutlineInputBorder()),
              items: [
                for (final category in categories) DropdownMenuItem(value: category.id, child: Text(category.name)),
              ],
              onChanged: (value) => setState(() => _categoryId = value),
            ),
          ),
          const SizedBox(height: 12),
          Row(
            children: [
              Expanded(
                child: OutlinedButton(
                  onPressed: _editAmount,
                  child: Text('${_amount.toStringAsFixed(decimalDigitsFor(_currency))} $_currency'),
                ),
              ),
              const SizedBox(width: 12),
              DropdownButton<String>(
                value: _currency,
                items: [for (final c in supportedCurrencies) DropdownMenuItem(value: c, child: Text(c))],
                onChanged: (value) {
                  if (value != null) setState(() => _currency = value);
                },
              ),
            ],
          ),
          const SizedBox(height: 12),
          TextField(
            controller: _descriptionController,
            decoration: const InputDecoration(labelText: 'Note (optional)', border: OutlineInputBorder()),
          ),
          const SizedBox(height: 20),
          Row(
            children: [
              Expanded(
                child: OutlinedButton(
                  onPressed: _delete,
                  style: OutlinedButton.styleFrom(foregroundColor: Colors.red),
                  child: const Text('Delete'),
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: ElevatedButton(
                  onPressed: _categoryId != null ? _save : null,
                  child: const Text('Save'),
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }
}
