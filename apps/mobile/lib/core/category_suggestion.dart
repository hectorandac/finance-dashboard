import 'local_expense_store.dart';

/// Very lightweight, on-device "learn from what you already do" category
/// suggestion. An LLM reading a bank notification has no idea "Starbucks" is
/// what YOU personally file under Dining Out — but your own tracked history
/// does. This looks at past entries with a similar description and suggests
/// whichever category was used most often for close matches; no network
/// call, no ML, just word-overlap scoring over local data that only grows
/// more accurate the more you track.
///
/// Returns null (never a guess out of thin air) when nothing in history is
/// similar enough to say anything useful.
String? suggestCategoryIdFromHistory(String description, List<LocalExpenseEntry> history) {
  final needleWords = significantWords(description);
  if (needleWords.isEmpty) return null;

  final scores = <String, double>{};
  for (final entry in history) {
    final entryDescription = entry.description;
    if (entryDescription == null || entryDescription.isEmpty) continue;
    final entryWords = significantWords(entryDescription);
    if (entryWords.isEmpty) continue;

    final overlap = needleWords.intersection(entryWords).length;
    if (overlap == 0) continue;

    // Weight by how much of the (shorter) description matched, so a strong
    // partial hit ("Starbucks" inside "Starbucks Coffee #4521") counts for
    // more than a single incidental shared word.
    final shorterWordCount = needleWords.length < entryWords.length ? needleWords.length : entryWords.length;
    final score = overlap / shorterWordCount;
    scores[entry.categoryId] = (scores[entry.categoryId] ?? 0) + score;
  }

  if (scores.isEmpty) return null;
  return scores.entries.reduce((a, b) => a.value >= b.value ? a : b).key;
}

/// Common filler words stripped out before comparing descriptions, so they
/// never drive a match on their own (e.g. two unrelated "the store payment"
/// descriptions shouldn't look similar).
const _stopWords = {
  'the', 'a', 'an', 'at', 'to', 'for', 'of', 'in', 'on', 'and', 'or', 'inc',
  'llc', 'co', 'ltd', 'store', 'shop', 'purchase', 'payment', 'charge',
};

Set<String> significantWords(String text) {
  return text
      .toLowerCase()
      .split(RegExp(r'[^a-z0-9]+'))
      .where((w) => w.length >= 3 && !_stopWords.contains(w))
      .toSet();
}
