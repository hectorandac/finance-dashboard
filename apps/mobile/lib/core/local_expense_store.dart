import 'dart:convert';
import 'package:shared_preferences/shared_preferences.dart';

class LocalExpenseEntry {
  const LocalExpenseEntry({
    required this.categoryId,
    required this.amount,
    required this.currency,
    required this.date,
    this.description,
  });

  final String categoryId;
  final double amount;
  final String currency;
  final DateTime date;
  final String? description;

  Map<String, dynamic> toJson() => {
        'categoryId': categoryId,
        'amount': amount,
        'currency': currency,
        'date': date.toIso8601String(),
        if (description != null) 'description': description,
      };

  /// Null-safe parsing: old stored JSON that predates the `description`
  /// field must still parse cleanly, and a corrupt/unexpected record is
  /// dropped rather than thrown.
  static LocalExpenseEntry? tryFromJson(dynamic json) {
    if (json is! Map) return null;
    final categoryId = json['categoryId'];
    final amount = json['amount'];
    final currency = json['currency'];
    final date = json['date'];
    if (categoryId is! String || amount is! num || currency is! String || date is! String) return null;
    final parsedDate = DateTime.tryParse(date);
    if (parsedDate == null) return null;
    final description = json['description'];
    return LocalExpenseEntry(
      categoryId: categoryId,
      amount: amount.toDouble(),
      currency: currency,
      date: parsedDate,
      description: description is String ? description : null,
    );
  }
}

/// A category's running total this month, in whatever currency it was
/// tracked in — normally that category's own budget-target currency, so a
/// spent-vs-target comparison is never a currency mismatch (see
/// QuickAddScreen, which passes the category's own target currency into
/// addExpense rather than a single global one).
class CategoryTotal {
  const CategoryTotal(this.amount, this.currency);
  final double amount;
  final String currency;
}

/// Tracks expenses entered via quick-add ON THE DEVICE ONLY, keyed by month
/// ("YYYY-MM"). Nothing here touches the server's MonthlyClose record — a
/// month only becomes a real, recorded close when the user deliberately
/// closes it (see CloseMonthScreen), which reads this store, lets them
/// confirm/adjust the figures and add income/saved, and clears it on
/// success. This is what keeps day-to-day budget tracking from silently
/// mutating the server's month-end aggregate the way the old
/// server-side quick-add endpoint used to.
///
/// Entries are stored individually (with a date), not just summed into a
/// running total — that's what lets the notification draw a real
/// day-by-day trend line, not just a single current number.
class LocalExpenseStore {
  LocalExpenseStore({SharedPreferencesAsync? storage}) : _storage = storage ?? SharedPreferencesAsync();

  final SharedPreferencesAsync _storage;

  static const _monthsIndexKey = 'local_expense_months';

  String _entriesKey(String month) => 'local_expenses_$month';
  String _defaultCurrencyKey(String month) => 'local_expenses_currency_$month';

  Future<List<String>> listTrackedMonths() async {
    return await _storage.getStringList(_monthsIndexKey) ?? [];
  }

  /// Every entry ever tracked on this device, across all months — the raw
  /// material for on-device category suggestion (see core/category_suggestion.dart),
  /// which needs the widest possible history to learn from.
  Future<List<LocalExpenseEntry>> listAllRawEntries() async {
    final months = await listTrackedMonths();
    final all = <LocalExpenseEntry>[];
    for (final month in months) {
      all.addAll(await listRawEntries(month));
    }
    return all;
  }

  Future<void> _rememberMonth(String month) async {
    final months = await listTrackedMonths();
    if (!months.contains(month)) {
      await _storage.setStringList(_monthsIndexKey, [...months, month]);
    }
  }

  Future<List<LocalExpenseEntry>> listRawEntries(String month) async {
    final raw = await _storage.getString(_entriesKey(month));
    if (raw == null) return [];
    try {
      final decoded = jsonDecode(raw);
      if (decoded is! List) return [];
      return decoded.map(LocalExpenseEntry.tryFromJson).whereType<LocalExpenseEntry>().toList();
    } catch (_) {
      return [];
    }
  }

  Future<void> _saveRawEntries(String month, List<LocalExpenseEntry> entries) async {
    await _storage.setString(_entriesKey(month), jsonEncode(entries.map((e) => e.toJson()).toList()));
  }

  /// Replaces one entry in place, addressed by its position in
  /// [listRawEntries]'s result for that month — for correcting a mis-picked
  /// category or a typo'd amount after the fact, without clearing and
  /// redoing the whole month. Callers must re-fetch the list (via
  /// [listRawEntries]) right before editing, since [index] only makes sense
  /// against that exact ordering.
  Future<void> updateEntry(String month, int index, LocalExpenseEntry updated) async {
    final raw = await listRawEntries(month);
    if (index < 0 || index >= raw.length) return;
    raw[index] = updated;
    await _saveRawEntries(month, raw);
  }

  /// Same addressing rule as [updateEntry].
  Future<void> deleteEntry(String month, int index) async {
    final raw = await listRawEntries(month);
    if (index < 0 || index >= raw.length) return;
    raw.removeAt(index);
    await _saveRawEntries(month, raw);
  }

  Future<Map<String, CategoryTotal>> getEntries(String month) async {
    final raw = await listRawEntries(month);
    final totals = <String, CategoryTotal>{};
    for (final entry in raw) {
      final existing = totals[entry.categoryId];
      totals[entry.categoryId] = CategoryTotal((existing?.amount ?? 0) + entry.amount, entry.currency);
    }
    return totals;
  }

  Future<void> addExpense(
    String month,
    String categoryId,
    double amount,
    String currency, {
    String? description,
  }) async {
    final raw = await listRawEntries(month);
    raw.add(LocalExpenseEntry(
      categoryId: categoryId,
      amount: amount,
      currency: currency,
      date: DateTime.now(),
      description: description,
    ));
    await _saveRawEntries(month, raw);
    await _rememberMonth(month);
  }

  /// Cumulative day-by-day total (in [currency] only) across the elapsed
  /// part of the month — a flat trend-line input for the notification's
  /// chart, spanning day 1 through today (or through month-end, for a past
  /// unclosed month).
  Future<List<double>> cumulativeByDay(String month, String currency) async {
    final raw = await listRawEntries(month);
    final parts = month.split('-');
    final year = int.parse(parts[0]);
    final monthNum = int.parse(parts[1]);
    final now = DateTime.now();
    final daysElapsed =
        (now.year == year && now.month == monthNum) ? now.day : DateTime(year, monthNum + 1, 0).day;

    final byDay = List<double>.filled(daysElapsed, 0);
    for (final entry in raw) {
      if (entry.currency != currency) continue;
      if (entry.date.year != year || entry.date.month != monthNum) continue;
      final dayIndex = (entry.date.day - 1).clamp(0, daysElapsed - 1);
      byDay[dayIndex] += entry.amount;
    }
    var running = 0.0;
    return byDay.map((v) {
      running += v;
      return running;
    }).toList();
  }

  /// The currency with the most tracked spend this month — used to pick one
  /// coherent currency for the notification's chart when categories are
  /// tracked in more than one.
  Future<String?> dominantCurrency(String month) async {
    final raw = await listRawEntries(month);
    if (raw.isEmpty) return null;
    final totals = <String, double>{};
    for (final entry in raw) {
      totals[entry.currency] = (totals[entry.currency] ?? 0) + entry.amount;
    }
    return totals.entries.reduce((a, b) => a.value >= b.value ? a : b).key;
  }

  /// Only used for categories with no budget target of their own (so no
  /// inherent currency to track them in).
  Future<String> getDefaultCurrency(String month, {String fallback = 'USD'}) async {
    return await _storage.getString(_defaultCurrencyKey(month)) ?? fallback;
  }

  Future<void> setDefaultCurrency(String month, String currency) async {
    await _storage.setString(_defaultCurrencyKey(month), currency);
  }

  Future<void> clearMonth(String month) async {
    await _storage.remove(_entriesKey(month));
    await _storage.remove(_defaultCurrencyKey(month));
    final months = await listTrackedMonths();
    await _storage.setStringList(_monthsIndexKey, months.where((m) => m != month).toList());
  }
}
