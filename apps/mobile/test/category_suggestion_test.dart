import 'package:flutter_test/flutter_test.dart';
import 'package:mobile/core/category_suggestion.dart';
import 'package:mobile/core/local_expense_store.dart';

LocalExpenseEntry _entry(String categoryId, String description) {
  return LocalExpenseEntry(
    categoryId: categoryId,
    amount: 10,
    currency: 'USD',
    date: DateTime(2026, 1, 1),
    description: description,
  );
}

void main() {
  group('suggestCategoryIdFromHistory', () {
    test('suggests the category most associated with a similar description', () {
      final history = [
        _entry('dining-out', 'Starbucks Coffee #4521'),
        _entry('dining-out', 'Starbucks downtown'),
        _entry('groceries', 'Walmart grocery run'),
      ];
      expect(suggestCategoryIdFromHistory('Starbucks Coffee #9981', history), 'dining-out');
    });

    test('picks the category with the strongest total overlap when several match a little', () {
      final history = [
        _entry('dining-out', 'Coffee shop downtown'),
        _entry('transportation', 'Downtown parking'),
        _entry('transportation', 'Downtown metro pass'),
      ];
      expect(suggestCategoryIdFromHistory('Downtown', history), 'transportation');
    });

    test('returns null when nothing in history is similar', () {
      final history = [_entry('groceries', 'Walmart grocery run')];
      expect(suggestCategoryIdFromHistory('Netflix subscription', history), isNull);
    });

    test('returns null against empty history', () {
      expect(suggestCategoryIdFromHistory('Starbucks', []), isNull);
    });

    test('returns null for a description with no significant words', () {
      final history = [_entry('groceries', 'the a of')];
      expect(suggestCategoryIdFromHistory('at to for', history), isNull);
    });

    test('ignores entries with no description', () {
      final history = [
        LocalExpenseEntry(categoryId: 'other', amount: 5, currency: 'USD', date: DateTime(2026, 1, 1)),
      ];
      expect(suggestCategoryIdFromHistory('Starbucks', history), isNull);
    });
  });
}
