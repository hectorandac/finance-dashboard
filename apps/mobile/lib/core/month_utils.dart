/// "YYYY-MM" for the given date (defaults to now) — matches the server's
/// MonthlyClose.month format.
String monthKey([DateTime? date]) {
  final d = date ?? DateTime.now();
  return '${d.year.toString().padLeft(4, '0')}-${d.month.toString().padLeft(2, '0')}';
}

int daysInMonth(DateTime date) => DateTime(date.year, date.month + 1, 0).day;

/// Fraction of the month elapsed so far (1/30 on the 1st, 1.0 on the last day) —
/// used to linearly project a category's end-of-month spend from its
/// month-to-date total.
double monthProgress([DateTime? date]) {
  final d = date ?? DateTime.now();
  return d.day / daysInMonth(d);
}

/// True once the month is within [withinDays] of ending — used to decide
/// when to nudge the user to close the month, without forcing it.
bool isNearMonthEnd(DateTime date, {int withinDays = 5}) {
  return daysInMonth(date) - date.day <= withinDays;
}
