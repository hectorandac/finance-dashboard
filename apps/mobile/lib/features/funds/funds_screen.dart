import 'package:finance_api_client/finance_api_client.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../core/auth_controller.dart';
import '../../theme/tokens.dart';
import '../dashboard/dashboard_screen.dart' show formatAmount;

final fundsProvider = FutureProvider.autoDispose<List<Fund>>((ref) async {
  final apiClient = ref.watch(apiClientProvider);
  final res = await apiClient.api.listFunds();
  return res.data?.funds?.toList() ?? [];
});

/// How much of a currency's total sits in each individual fund, sorted
/// largest first. Balances are native per-currency (a fund can hold both
/// KRW and USD, say), so this groups by currency rather than converting to
/// one number — there's no fund-conversion endpoint, and a fabricated
/// "≈USD" total would misrepresent what's actually sitting in each fund.
class _CurrencySplit {
  _CurrencySplit(this.currency, this.entries);
  final String currency;
  final List<({Fund fund, num amount})> entries;

  num get total => entries.fold(0, (sum, e) => sum + e.amount);
}

List<_CurrencySplit> _buildSplits(List<Fund> funds) {
  final byCurrency = <String, List<({Fund fund, num amount})>>{};
  for (final fund in funds) {
    for (final balance in fund.balances ?? const <MoneyAmount>[]) {
      if (balance.amount <= 0) continue;
      byCurrency.putIfAbsent(balance.currency, () => []).add((fund: fund, amount: balance.amount));
    }
  }
  final splits = byCurrency.entries
      .map((e) => _CurrencySplit(e.key, e.value..sort((a, b) => b.amount.compareTo(a.amount))))
      .toList()
    ..sort((a, b) => b.total.compareTo(a.total));
  return splits;
}

// Mirrors the web app's ShareBar ramp: rank 0 (largest share) is most
// prominent, stepping lighter — mixed from the theme's own text/surface
// colors so it inverts correctly in dark mode, matching this app's
// grayscale-only design system.
const _rampMixPercents = [0.90, 0.65, 0.45, 0.28, 0.14];

Color _fillColor(BuildContext context, int rank) {
  final scheme = Theme.of(context).colorScheme;
  final mix = _rampMixPercents[rank < _rampMixPercents.length ? rank : _rampMixPercents.length - 1];
  return Color.lerp(scheme.surface, scheme.onSurface, mix)!;
}

class FundsScreen extends ConsumerWidget {
  const FundsScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final fundsAsync = ref.watch(fundsProvider);

    return Scaffold(
      appBar: AppBar(title: const Text('Funds')),
      body: RefreshIndicator(
        onRefresh: () async => ref.invalidate(fundsProvider),
        child: fundsAsync.when(
          loading: () => const Center(child: CircularProgressIndicator()),
          error: (err, _) => ListView(
            children: [
              const SizedBox(height: 120),
              Center(child: Text('Failed to load funds\n$err', textAlign: TextAlign.center)),
            ],
          ),
          data: (funds) {
            final splits = _buildSplits(funds);
            return ListView(
              padding: const EdgeInsets.all(16),
              children: [
                if (splits.isEmpty)
                  const Padding(
                    padding: EdgeInsets.symmetric(vertical: 40),
                    child: Center(child: Text('No fund balances yet — close a month to allocate savings.')),
                  )
                else
                  for (final split in splits) _CurrencySplitCard(split: split),
                const SizedBox(height: 24),
                Text('All funds', style: Theme.of(context).textTheme.titleSmall),
                const SizedBox(height: 8),
                for (final fund in funds) _FundRow(fund: fund),
              ],
            );
          },
        ),
      ),
    );
  }
}

class _CurrencySplitCard extends StatelessWidget {
  const _CurrencySplitCard({required this.split});
  final _CurrencySplit split;

  @override
  Widget build(BuildContext context) {
    final total = split.total;
    return Card(
      margin: const EdgeInsets.only(bottom: 16),
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              split.currency,
              style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w600, letterSpacing: 0.5),
            ),
            const SizedBox(height: 10),
            ClipRRect(
              borderRadius: BorderRadius.circular(AppRadius.sm),
              child: SizedBox(
                height: 28,
                child: Row(
                  children: [
                    for (var i = 0; i < split.entries.length; i++) ...[
                      if (i > 0) const SizedBox(width: 2),
                      Expanded(
                        flex: (split.entries[i].amount / total * 1000).round().clamp(1, 1000),
                        child: Container(color: _fillColor(context, i)),
                      ),
                    ],
                  ],
                ),
              ),
            ),
            const SizedBox(height: 12),
            Wrap(
              spacing: 16,
              runSpacing: 6,
              children: [
                for (var i = 0; i < split.entries.length; i++)
                  _LegendEntry(
                    color: _fillColor(context, i),
                    label: split.entries[i].fund.name,
                    amount: split.entries[i].amount,
                    currency: split.currency,
                    percent: total > 0 ? split.entries[i].amount / total * 100 : 0,
                  ),
              ],
            ),
          ],
        ),
      ),
    );
  }
}

class _LegendEntry extends StatelessWidget {
  const _LegendEntry({
    required this.color,
    required this.label,
    required this.amount,
    required this.currency,
    required this.percent,
  });
  final Color color;
  final String label;
  final num amount;
  final String currency;
  final double percent;

  @override
  Widget build(BuildContext context) {
    return Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        Container(
          width: 10,
          height: 10,
          decoration: BoxDecoration(color: color, borderRadius: BorderRadius.circular(2)),
        ),
        const SizedBox(width: 6),
        Text(label, style: Theme.of(context).textTheme.bodySmall),
        const SizedBox(width: 6),
        Text(
          '${formatAmount(amount)} $currency (${percent.toStringAsFixed(1)}%)',
          style: Theme.of(context).textTheme.bodySmall?.copyWith(color: Theme.of(context).colorScheme.onSurfaceVariant),
        ),
      ],
    );
  }
}

class _FundRow extends StatelessWidget {
  const _FundRow({required this.fund});
  final Fund fund;

  @override
  Widget build(BuildContext context) {
    final balances = fund.balances ?? const <MoneyAmount>[];
    return Card(
      margin: const EdgeInsets.only(bottom: 8),
      child: ListTile(
        title: Text(fund.name),
        subtitle: balances.isEmpty
            ? const Text('No balance yet')
            : Text(balances.map((b) => '${formatAmount(b.amount)} ${b.currency}').join(' · ')),
      ),
    );
  }
}
