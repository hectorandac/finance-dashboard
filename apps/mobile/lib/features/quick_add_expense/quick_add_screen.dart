import 'package:dio/dio.dart';
import 'package:finance_api_client/finance_api_client.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../core/auth_controller.dart';
import '../../core/currencies.dart';
import '../../core/local_expense_store.dart';
import '../../core/month_utils.dart';
import '../../widgets/description_prompt_sheet.dart';
import '../../widgets/money_keypad_sheet.dart';
import '../history/expense_history_screen.dart';

final categoriesProvider = FutureProvider<List<Category>>((ref) async {
  final apiClient = ref.watch(apiClientProvider);
  final res = await apiClient.api.listCategories();
  return res.data?.categories?.toList() ?? [];
});

/// Local-only running totals for the current month — never touches the
/// server. See LocalExpenseStore for why: quick-add used to write straight
/// into the server's MonthlyClose, which meant every add silently mutated
/// (or prematurely created) the month-end record. Now it's just on-device
/// budget tracking; CloseMonthScreen is the one deliberate action that turns
/// this into a real recorded month.
final localEntriesProvider = FutureProvider.autoDispose<Map<String, CategoryTotal>>((ref) async {
  final store = ref.watch(localExpenseStoreProvider);
  return store.getEntries(monthKey());
});

/// The currency the dropdown starts on, the first time it's ever opened this
/// month: whichever currency most of the categories' own budget targets use
/// (so it "just works" without the user having to touch it), not a hardcoded
/// USD. Once the user picks something explicitly, that choice sticks.
String _dominantTargetCurrency(List<Category> categories) {
  final counts = <String, int>{};
  for (final category in categories) {
    final currency = category.monthlyBudgetTarget?.currency;
    if (currency != null) counts[currency] = (counts[currency] ?? 0) + 1;
  }
  if (counts.isEmpty) return 'USD';
  return counts.entries.reduce((a, b) => a.value >= b.value ? a : b).key;
}

final localCurrencyProvider = FutureProvider.autoDispose<String>((ref) async {
  final store = ref.watch(localExpenseStoreProvider);
  final categories = await ref.watch(categoriesProvider.future);
  return store.getDefaultCurrency(monthKey(), fallback: _dominantTargetCurrency(categories));
});

class QuickAddScreen extends ConsumerStatefulWidget {
  const QuickAddScreen({super.key});

  @override
  ConsumerState<QuickAddScreen> createState() => _QuickAddScreenState();
}

class _QuickAddScreenState extends ConsumerState<QuickAddScreen> {
  Future<void> _openAmountSheet(Category category, String currency) async {
    final amount = await MoneyKeypadSheet.show(
      context,
      label: category.name,
      currency: currency,
      decimalDigits: decimalDigitsFor(currency),
    );
    if (amount == null || amount <= 0) return;
    if (!mounted) return;
    final description = await DescriptionPromptSheet.show(context, label: category.name);
    if (!mounted) return;
    await _recordLocally(category, amount, currency, description: description);
  }

  Future<void> _recordLocally(
    Category category,
    double amount,
    String currency, {
    String? description,
  }) async {
    final store = ref.read(localExpenseStoreProvider);
    await store.addExpense(monthKey(), category.id, amount, currency, description: description);
    ref.invalidate(localEntriesProvider);
    if (!mounted) return;
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(content: Text('Tracked $amount $currency for ${category.name} (on this device)')),
    );
  }

  Future<void> _changeCurrency(String currency) async {
    final store = ref.read(localExpenseStoreProvider);
    await store.setDefaultCurrency(monthKey(), currency);
    ref.invalidate(localCurrencyProvider);
  }

  /// Pushes this month's locally-tracked per-category totals to the server's
  /// disposable sync draft, so the web Close-a-month form can offer a
  /// one-click "apply" next to each category — a deliberate manual action,
  /// not automatic on every add, mirroring Close Month's own manual trigger.
  Future<void> _syncToWeb() async {
    final entries = await ref.read(localEntriesProvider.future);
    if (entries.isEmpty) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Nothing tracked locally yet for this month')),
      );
      return;
    }

    final apiClient = ref.read(apiClientProvider);
    try {
      await apiClient.api.syncLocalExpenses(
        month: monthKey(),
        putLocalExpenseSyncRequest: PutLocalExpenseSyncRequest((b) => b
          ..categoryEntries.addAll(entries.entries.map((e) => LocalExpenseSyncCategoryEntry((ceb) => ceb
            ..categoryId = e.key
            ..amount.amount = e.value.amount
            ..amount.currency = e.value.currency)))),
      );
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text("Synced this month's totals to web")),
      );
    } on DioException catch (e) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Failed to sync to web: ${e.message}')),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    final categoriesAsync = ref.watch(categoriesProvider);
    final authState = ref.watch(authControllerProvider);
    final entriesAsync = ref.watch(localEntriesProvider);
    final currencyAsync = ref.watch(localCurrencyProvider);

    final entries = entriesAsync.value ?? {};
    final currency = currencyAsync.value ?? 'USD';

    return Scaffold(
      appBar: AppBar(
        title: const Text('Quick add expense'),
        actions: [
          IconButton(
            icon: const Icon(Icons.history),
            tooltip: 'History',
            onPressed: () => Navigator.of(context).push(
              MaterialPageRoute(builder: (_) => const ExpenseHistoryScreen()),
            ),
          ),
          IconButton(
            icon: const Icon(Icons.cloud_upload_outlined),
            tooltip: 'Sync to web',
            onPressed: _syncToWeb,
          ),
          IconButton(
            icon: const Icon(Icons.logout),
            tooltip: 'Log out',
            onPressed: () => ref.read(authControllerProvider.notifier).logout(),
          ),
        ],
      ),
      body: Column(
        children: [
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
            child: Row(
              children: [
                Expanded(
                  child: Text(
                    authState.username != null
                        ? 'Tracked on this device · ${monthKey()} · Signed in as ${authState.username}'
                        : 'Tracked on this device · ${monthKey()}',
                    style: Theme.of(context).textTheme.bodySmall,
                  ),
                ),
                Tooltip(
                  message: 'Currency for new entries',
                  child: DropdownButton<String>(
                    value: currency,
                    underline: const SizedBox.shrink(),
                    items: supportedCurrencies
                        .map((c) => DropdownMenuItem(value: c, child: Text(c)))
                        .toList(),
                    onChanged: (value) {
                      if (value != null) _changeCurrency(value);
                    },
                  ),
                ),
              ],
            ),
          ),
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 16),
            child: Text(
              "This doesn't record a monthly close — close the month yourself from the Dashboard when you're ready. "
              'New amounts are tracked in the currency selected above; a bar only shows once spent and target '
              'currency match.',
              style: Theme.of(context).textTheme.bodySmall,
            ),
          ),
          const SizedBox(height: 8),
          Expanded(
            child: categoriesAsync.when(
              loading: () => const Center(child: CircularProgressIndicator()),
              error: (err, _) => Center(child: Text('Failed to load categories: $err')),
              data: (categories) {
                if (categories.isEmpty) {
                  return const Center(child: Text('No categories yet.'));
                }
                return GridView.builder(
                  padding: const EdgeInsets.all(16),
                  gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                    crossAxisCount: 2,
                    mainAxisSpacing: 12,
                    crossAxisSpacing: 12,
                    childAspectRatio: 1.3,
                  ),
                  itemCount: categories.length,
                  itemBuilder: (context, index) {
                    final category = categories[index];
                    final total = entries[category.id];
                    final spent = total?.amount ?? 0;
                    final spentCurrency = total?.currency ?? currency;
                    final target = category.monthlyBudgetTarget?.amount.toDouble();
                    final targetCurrency = category.monthlyBudgetTarget?.currency;
                    final targetMatches = target != null && spentCurrency == targetCurrency;
                    return OutlinedButton(
                      onPressed: () => _openAmountSheet(category, currency),
                      child: Column(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: [
                          Text(
                            category.name,
                            style: const TextStyle(fontSize: 16),
                            textAlign: TextAlign.center,
                          ),
                          if (spent > 0 || target != null) ...[
                            const SizedBox(height: 6),
                            Text(
                              targetMatches
                                  ? '${spent.round()} / ${target.round()} $spentCurrency'
                                  : '${spent.round()} $spentCurrency',
                              style: Theme.of(context).textTheme.bodySmall,
                            ),
                            if (targetMatches && target > 0) ...[
                              const SizedBox(height: 4),
                              ClipRRect(
                                borderRadius: BorderRadius.circular(3),
                                child: LinearProgressIndicator(
                                  value: (spent / target).clamp(0, 1),
                                  minHeight: 4,
                                  backgroundColor: Theme.of(context).dividerColor,
                                  color: spent > target ? Colors.red : null,
                                ),
                              ),
                            ],
                          ],
                        ],
                      ),
                    );
                  },
                );
              },
            ),
          ),
        ],
      ),
    );
  }
}
