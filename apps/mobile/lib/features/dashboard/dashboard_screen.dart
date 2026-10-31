import 'package:built_collection/built_collection.dart';
import 'package:finance_api_client/finance_api_client.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../core/auth_controller.dart';
import '../../core/currencies.dart';
import '../../core/month_utils.dart';
import '../../theme/tokens.dart';
import '../close_month/close_month_screen.dart';
import 'persistent_notification_toggle.dart';

const mainCurrency = 'USD';

/// Mirrors the web dashboard: one fetch per supported currency, each
/// returning the same underlying holdings converted into that currency's
/// terms plus an identical (currency-independent) native breakdown.
final dashboardSummariesProvider = FutureProvider.autoDispose<Map<String, DashboardSummary>>((ref) async {
  final apiClient = ref.watch(apiClientProvider);
  final entries = await Future.wait(supportedCurrencies.map((currency) async {
    final res = await apiClient.api.getDashboardSummary(currency: currency);
    return MapEntry(currency, res.data!);
  }));
  return Map.fromEntries(entries);
});

/// Months that still have unclosed local expense tracking, and whether the
/// current month is close enough to its end to nudge the user.
///
/// A month can be closed from either the phone (which clears its own local
/// tracking when it does) or the web app (which has no way to touch the
/// phone's on-device store) — so a month can be genuinely closed server-side
/// while the phone still thinks it's pending. This checks the server's own
/// closed-months list to filter those out of the *suggestion*. It
/// deliberately leaves the local entries themselves alone — History reads
/// from the same store to let you browse past months, and a month being
/// closed doesn't make what you tracked for it any less worth keeping around
/// to look back on.
final closeMonthSuggestionProvider = FutureProvider.autoDispose<List<String>>((ref) async {
  final store = ref.watch(localExpenseStoreProvider);
  final tracked = await store.listTrackedMonths();
  final current = monthKey();
  final overdue = tracked.where((m) => m != current).toList()..sort();
  final currentEntries = await store.getEntries(current);
  final candidates = [...overdue];
  if (currentEntries.isNotEmpty && isNearMonthEnd(DateTime.now())) {
    candidates.add(current);
  }
  if (candidates.isEmpty) return candidates;

  final apiClient = ref.watch(apiClientProvider);
  Set<String> closedMonths;
  try {
    final res = await apiClient.api.listMonthlyCloses();
    closedMonths = res.data?.monthlyCloses?.map((c) => c.month).toSet() ?? {};
  } catch (_) {
    // Offline or the server's unreachable — fall back to the local-only
    // view rather than blocking the suggestion entirely.
    return candidates;
  }

  return candidates.where((month) => !closedMonths.contains(month)).toList();
});

String formatAmount(num amount) {
  final rounded = amount.round();
  final negative = rounded < 0;
  final digits = rounded.abs().toString();
  final withCommas = digits.replaceAllMapped(
    RegExp(r'\B(?=(\d{3})+(?!\d))'),
    (match) => ',',
  );
  return negative ? '-$withCommas' : withCommas;
}

final _dismissedCloseSuggestionsProvider = StateProvider<Set<String>>((ref) => {});

class DashboardScreen extends ConsumerWidget {
  const DashboardScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final summariesAsync = ref.watch(dashboardSummariesProvider);
    final authState = ref.watch(authControllerProvider);
    final suggestionsAsync = ref.watch(closeMonthSuggestionProvider);
    final dismissed = ref.watch(_dismissedCloseSuggestionsProvider);
    final pendingSuggestions = (suggestionsAsync.value ?? []).where((m) => !dismissed.contains(m)).toList();

    return Scaffold(
      appBar: AppBar(
        title: const Text('Dashboard'),
        actions: [
          IconButton(
            icon: const Icon(Icons.logout),
            tooltip: 'Log out',
            onPressed: () => ref.read(authControllerProvider.notifier).logout(),
          ),
        ],
      ),
      body: RefreshIndicator(
        onRefresh: () => ref.refresh(dashboardSummariesProvider.future),
        child: summariesAsync.when(
          loading: () => const Center(child: CircularProgressIndicator()),
          error: (err, _) => Center(child: Text('Failed to load dashboard: $err')),
          data: (summaries) {
            final main = summaries[mainCurrency];
            if (main == null) return const Center(child: Text('No data'));
            final mainTotal = main.fundsTotal.amount + main.investmentsTotal.amount + main.atRiskTotal.amount;
            final otherCurrencies = supportedCurrencies.where((c) => c != mainCurrency).toList();

            return ListView(
              padding: const EdgeInsets.all(16),
              children: [
                if (authState.username != null)
                  Padding(
                    padding: const EdgeInsets.only(bottom: 12),
                    child: Text(
                      'Signed in as ${authState.username}',
                      style: Theme.of(context).textTheme.bodySmall,
                    ),
                  ),
                if (pendingSuggestions.isNotEmpty) ...[
                  ...pendingSuggestions.map((month) => Padding(
                        padding: const EdgeInsets.only(bottom: 12),
                        child: _CloseMonthSuggestionCard(month: month),
                      )),
                ],
                _NetWorthCard(main: main, mainTotal: mainTotal, otherCurrencies: otherCurrencies, summaries: summaries),
                const SizedBox(height: 16),
                const PersistentNotificationToggle(),
                const SizedBox(height: 16),
                _HoldingsCard(breakdown: main.breakdown),
                const SizedBox(height: 16),
                _AllocationCard(main: main),
              ],
            );
          },
        ),
      ),
    );
  }
}

class _CloseMonthSuggestionCard extends ConsumerWidget {
  const _CloseMonthSuggestionCard({required this.month});

  final String month;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final isOverdue = month != monthKey();
    return Card(
      color: Theme.of(context).colorScheme.surface,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(AppRadius.lg),
        side: BorderSide(color: isOverdue ? AppColors.danger : Theme.of(context).dividerColor),
      ),
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Row(
          children: [
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    isOverdue ? "$month wasn't closed yet" : 'Close $month soon?',
                    style: Theme.of(context).textTheme.titleSmall,
                  ),
                  const SizedBox(height: 4),
                  Text(
                    isOverdue
                        ? 'You tracked expenses locally for $month but never recorded it as a real month.'
                        : "The month's almost over — record it when you're ready.",
                    style: Theme.of(context).textTheme.bodySmall,
                  ),
                ],
              ),
            ),
            Column(
              children: [
                ElevatedButton(
                  onPressed: () async {
                    await Navigator.of(context).push(
                      MaterialPageRoute(builder: (_) => CloseMonthScreen(month: month)),
                    );
                    ref.invalidate(closeMonthSuggestionProvider);
                    ref.invalidate(dashboardSummariesProvider);
                  },
                  child: const Text('Close'),
                ),
                TextButton(
                  onPressed: () {
                    ref.read(_dismissedCloseSuggestionsProvider.notifier).update((s) => {...s, month});
                  },
                  child: const Text('Not now'),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }
}

class _NetWorthCard extends StatelessWidget {
  const _NetWorthCard({
    required this.main,
    required this.mainTotal,
    required this.otherCurrencies,
    required this.summaries,
  });

  final DashboardSummary main;
  final num mainTotal;
  final List<String> otherCurrencies;
  final Map<String, DashboardSummary> summaries;

  @override
  Widget build(BuildContext context) {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text('Net worth', style: Theme.of(context).textTheme.labelMedium),
            const SizedBox(height: 8),
            Row(
              crossAxisAlignment: CrossAxisAlignment.baseline,
              textBaseline: TextBaseline.alphabetic,
              children: [
                Text(formatAmount(mainTotal), style: const TextStyle(fontSize: 32, fontWeight: FontWeight.w600)),
                const SizedBox(width: 6),
                Text(mainCurrency, style: Theme.of(context).textTheme.bodyLarge),
              ],
            ),
            Text(
              'Funds + investments + at-risk capital, converted to $mainCurrency.',
              style: Theme.of(context).textTheme.bodySmall,
            ),
            const SizedBox(height: 12),
            Row(
              children: otherCurrencies.map((currency) {
                final s = summaries[currency];
                final total = s == null ? 0 : s.fundsTotal.amount + s.investmentsTotal.amount + s.atRiskTotal.amount;
                return Expanded(
                  child: Container(
                    margin: const EdgeInsets.only(right: 8),
                    padding: const EdgeInsets.all(10),
                    decoration: BoxDecoration(
                      border: Border.all(color: Theme.of(context).dividerColor),
                      borderRadius: BorderRadius.circular(AppRadius.md),
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text('≈ in $currency', style: Theme.of(context).textTheme.labelSmall),
                        Text(formatAmount(total), style: Theme.of(context).textTheme.titleMedium),
                      ],
                    ),
                  ),
                );
              }).toList(),
            ),
          ],
        ),
      ),
    );
  }
}

class _HoldingsCard extends StatelessWidget {
  const _HoldingsCard({required this.breakdown});

  final BuiltList<CurrencyBreakdownRow> breakdown;

  @override
  Widget build(BuildContext context) {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text('Holdings by currency', style: Theme.of(context).textTheme.titleSmall),
            const SizedBox(height: 4),
            Text(
              "What's actually held in each currency, unconverted.",
              style: Theme.of(context).textTheme.bodySmall,
            ),
            const SizedBox(height: 12),
            if (breakdown.isEmpty)
              const Text('No funds or investments recorded yet.')
            else
              ...breakdown.map((row) {
                return Padding(
                  padding: const EdgeInsets.symmetric(vertical: 6),
                  child: Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Text(row.currency, style: Theme.of(context).textTheme.labelMedium),
                      Text('${formatAmount(row.funds + row.investments)} ${row.currency}'),
                    ],
                  ),
                );
              }),
          ],
        ),
      ),
    );
  }
}

class _AllocationCard extends StatelessWidget {
  const _AllocationCard({required this.main});

  final DashboardSummary main;

  @override
  Widget build(BuildContext context) {
    final fundsTotal = main.fundsTotal.amount.toDouble();
    final investmentsTotal = main.investmentsTotal.amount.toDouble();
    final atRiskTotal = main.atRiskTotal.amount.toDouble();
    final total = fundsTotal + investmentsTotal + atRiskTotal;

    final segments = [
      (label: 'Funds', value: fundsTotal, color: AppColors.gray900),
      (label: 'Investments', value: investmentsTotal, color: AppColors.gray500),
      (label: 'At-risk', value: atRiskTotal, color: AppColors.gray300),
    ].where((s) => s.value > 0).toList();

    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text('Allocation (in $mainCurrency)', style: Theme.of(context).textTheme.titleSmall),
            const SizedBox(height: 12),
            if (total <= 0)
              const Text('Nothing to show yet.')
            else ...[
              ClipRRect(
                borderRadius: BorderRadius.circular(4),
                child: Row(
                  children: segments.map((s) {
                    return Expanded(
                      flex: (s.value / total * 1000).round().clamp(1, 1000),
                      child: Container(height: 20, color: s.color),
                    );
                  }).toList(),
                ),
              ),
              const SizedBox(height: 8),
              Wrap(
                spacing: 12,
                runSpacing: 4,
                children: segments.map((s) {
                  return Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Container(
                        width: 10,
                        height: 10,
                        decoration: BoxDecoration(color: s.color, shape: BoxShape.circle),
                      ),
                      const SizedBox(width: 4),
                      Text(
                        '${s.label}: ${(s.value / total * 100).toStringAsFixed(0)}%',
                        style: Theme.of(context).textTheme.bodySmall,
                      ),
                    ],
                  );
                }).toList(),
              ),
            ],
          ],
        ),
      ),
    );
  }
}
