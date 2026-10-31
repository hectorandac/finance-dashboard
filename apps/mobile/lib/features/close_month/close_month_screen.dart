import 'package:dio/dio.dart';
import 'package:finance_api_client/finance_api_client.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../core/auth_controller.dart';
import '../../core/currencies.dart';
import '../../core/local_expense_store.dart';
import '../quick_add_expense/quick_add_screen.dart';

/// The one deliberate action that actually records a month: pre-fills each
/// category's amount from whatever was locally tracked via quick-add, but
/// requires the user to supply the figures only they know (income, actual
/// saved) and confirm before anything is sent to the server. A "suggestion,
/// not a requirement" — nothing calls this automatically.
///
/// The server only allows ONE currency per closed month, but local tracking
/// lets each category use its own budget-target currency — so if categories
/// were tracked in more than one currency this month, only the ones
/// matching the currently-selected closing currency get pre-filled; the
/// rest are left blank (still editable by hand) until you either switch the
/// closing currency or close this month in a separate pass per currency.
class CloseMonthScreen extends ConsumerStatefulWidget {
  const CloseMonthScreen({required this.month, super.key});

  final String month;

  @override
  ConsumerState<CloseMonthScreen> createState() => _CloseMonthScreenState();
}

class _CloseMonthScreenState extends ConsumerState<CloseMonthScreen> {
  final _totalIncomeController = TextEditingController();
  final _totalSavedController = TextEditingController();
  final Map<String, TextEditingController> _categoryControllers = {};
  String _currency = 'USD';
  bool _isSubmitting = false;
  String? _error;
  String? _prefilledForCurrency;

  @override
  void dispose() {
    _totalIncomeController.dispose();
    _totalSavedController.dispose();
    for (final c in _categoryControllers.values) {
      c.dispose();
    }
    super.dispose();
  }

  TextEditingController _controllerFor(String categoryId) {
    return _categoryControllers.putIfAbsent(categoryId, () => TextEditingController());
  }

  void _prefill(List<Category> categories, Map<String, CategoryTotal> localEntries, String currency) {
    if (_prefilledForCurrency == currency) return;
    _prefilledForCurrency = currency;
    for (final category in categories) {
      final total = localEntries[category.id];
      _controllerFor(category.id).text = (total != null && total.currency == currency && total.amount > 0)
          ? total.amount.toString()
          : '';
    }
  }

  Future<void> _submit(List<Category> categories) async {
    final totalIncome = double.tryParse(_totalIncomeController.text);
    final totalSaved = double.tryParse(_totalSavedController.text);
    if (totalIncome == null || totalSaved == null) {
      setState(() => _error = 'Enter total income and total saved for the month.');
      return;
    }

    final categoryEntries = <CategoryEntryInput>[];
    for (final category in categories) {
      final text = _categoryControllers[category.id]?.text ?? '';
      final amount = double.tryParse(text);
      if (amount != null && amount > 0) {
        categoryEntries.add(CategoryEntryInput((b) => b
          ..categoryId = category.id
          ..amount.amount = amount
          ..amount.currency = _currency));
      }
    }
    if (categoryEntries.isEmpty) {
      setState(() => _error = 'Enter at least one category amount.');
      return;
    }

    setState(() {
      _isSubmitting = true;
      _error = null;
    });

    final apiClient = ref.read(apiClientProvider);
    try {
      await apiClient.api.createMonthlyClose(
        createMonthlyCloseRequest: CreateMonthlyCloseRequest((b) => b
          ..month = widget.month
          ..totalIncome.amount = totalIncome
          ..totalIncome.currency = _currency
          ..totalSaved.amount = totalSaved
          ..totalSaved.currency = _currency
          ..categoryEntries.addAll(categoryEntries)),
      );

      final store = ref.read(localExpenseStoreProvider);
      await store.clearMonth(widget.month);

      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('${widget.month} closed')),
      );
      Navigator.of(context).pop(true);
    } on DioException catch (e) {
      final serverError = e.response?.data is Map ? (e.response?.data as Map)['error'] : null;
      setState(() {
        _error = serverError?.toString() ?? e.message ?? 'Failed to close month';
        _isSubmitting = false;
      });
      return;
    }
    if (mounted) setState(() => _isSubmitting = false);
  }

  @override
  Widget build(BuildContext context) {
    final categoriesAsync = ref.watch(categoriesProvider);
    final localEntriesAsync = ref.watch(_monthEntriesProvider(widget.month));
    final dominantCurrencyAsync = ref.watch(_dominantCurrencyProvider(widget.month));

    return Scaffold(
      appBar: AppBar(title: Text('Close ${widget.month}')),
      body: categoriesAsync.when(
        loading: () => const Center(child: CircularProgressIndicator()),
        error: (err, _) => Center(child: Text('Failed to load categories: $err')),
        data: (categories) {
          final localEntries = localEntriesAsync.value ?? {};
          final dominantCurrency = dominantCurrencyAsync.value;
          if (_prefilledForCurrency == null && dominantCurrency != null) {
            _currency = dominantCurrency;
          }
          _prefill(categories, localEntries, _currency);

          final currenciesTracked = {for (final t in localEntries.values) t.currency};
          final hasOtherCurrencies = currenciesTracked.any((c) => c != _currency);

          return ListView(
            padding: const EdgeInsets.all(16),
            children: [
              Text(
                'Pre-filled from what you tracked on this device this month — adjust anything, '
                'then enter total income and total saved to actually record the month.',
                style: Theme.of(context).textTheme.bodySmall,
              ),
              if (hasOtherCurrencies) ...[
                const SizedBox(height: 8),
                Text(
                  'Some categories were tracked in a different currency than $_currency and are '
                  "not pre-filled — switch the currency below to bring those in, or close this "
                  'month in more than one pass.',
                  style: const TextStyle(color: Colors.red, fontSize: 12),
                ),
              ],
              const SizedBox(height: 16),
              Row(
                children: [
                  Expanded(
                    child: TextField(
                      controller: _totalIncomeController,
                      keyboardType: const TextInputType.numberWithOptions(decimal: true),
                      decoration: const InputDecoration(labelText: 'Total income'),
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: TextField(
                      controller: _totalSavedController,
                      keyboardType: const TextInputType.numberWithOptions(decimal: true),
                      decoration: const InputDecoration(labelText: 'Total saved'),
                    ),
                  ),
                  const SizedBox(width: 12),
                  DropdownButton<String>(
                    value: _currency,
                    items: supportedCurrencies
                        .map((c) => DropdownMenuItem(value: c, child: Text(c)))
                        .toList(),
                    onChanged: (value) {
                      if (value != null) setState(() => _currency = value);
                    },
                  ),
                ],
              ),
              const SizedBox(height: 20),
              Text('Expenses by category', style: Theme.of(context).textTheme.titleSmall),
              const SizedBox(height: 8),
              ...categories.map((category) {
                return Padding(
                  padding: const EdgeInsets.symmetric(vertical: 4),
                  child: Row(
                    children: [
                      Expanded(child: Text(category.name)),
                      SizedBox(
                        width: 120,
                        child: TextField(
                          controller: _controllerFor(category.id),
                          keyboardType: const TextInputType.numberWithOptions(decimal: true),
                          decoration: const InputDecoration(isDense: true, hintText: '0'),
                        ),
                      ),
                    ],
                  ),
                );
              }),
              if (_error != null) ...[
                const SizedBox(height: 12),
                Text(_error!, style: const TextStyle(color: Colors.red)),
              ],
              const SizedBox(height: 20),
              ElevatedButton(
                onPressed: _isSubmitting ? null : () => _submit(categories),
                child: Text(_isSubmitting ? 'Closing…' : 'Close ${widget.month}'),
              ),
            ],
          );
        },
      ),
    );
  }
}

final _monthEntriesProvider =
    FutureProvider.autoDispose.family<Map<String, CategoryTotal>, String>((ref, month) async {
  final store = ref.watch(localExpenseStoreProvider);
  return store.getEntries(month);
});

final _dominantCurrencyProvider = FutureProvider.autoDispose.family<String?, String>((ref, month) async {
  final store = ref.watch(localExpenseStoreProvider);
  return store.dominantCurrency(month);
});
