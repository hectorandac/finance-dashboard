import 'dart:convert';
import 'dart:io';

import 'package:finance_api_client/finance_api_client.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences_platform_interface/in_memory_shared_preferences_async.dart';
import 'package:shared_preferences_platform_interface/shared_preferences_async_platform_interface.dart';

import 'package:mobile/features/ocr_expense/screenshot_review_screen.dart';
import 'package:mobile/features/quick_add_expense/quick_add_screen.dart' show categoriesProvider;

// A minimal 1x1 transparent PNG, so Image.file has real, decodable bytes.
final _pngBytes = base64Decode(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
);

Category _category(String id, String name) {
  return Category((b) => b
    ..id = id
    ..ownerId = 'owner-1'
    ..name = name
    ..active = true
    ..createdAt = DateTime.utc(2026, 1, 1)
    ..updatedAt = DateTime.utc(2026, 1, 1));
}

ExtractedTransaction _transaction({
  Category? category,
  double amount = 12.5,
  String currency = 'USD',
  String description = 'Coffee shop',
}) {
  return ExtractedTransaction((b) {
    b
      ..suggestedCategoryName = category?.name ?? 'Unknown'
      ..amount = amount
      ..currency = currency
      ..description = description;
    if (category != null) b.category.replace(category);
  });
}

void main() {
  late File imageFile;

  setUp(() async {
    // ScreenshotReviewScreen looks up local history on init (to suggest a
    // category for anything the LLM didn't match) — give it an empty
    // in-memory SharedPreferencesAsync backend rather than the real
    // platform channel, which isn't available under flutter_test.
    SharedPreferencesAsyncPlatform.instance = InMemorySharedPreferencesAsync.empty();
    final dir = await Directory.systemTemp.createTemp('screenshot_review_test');
    imageFile = File('${dir.path}/screenshot.png');
    await imageFile.writeAsBytes(_pngBytes);
  });

  Widget buildTestWidget(List<ExtractedTransaction> transactions) {
    return ProviderScope(
      overrides: [
        categoriesProvider.overrideWith(
          (ref) async => [_category('cat-1', 'Groceries'), _category('cat-2', 'Transport')],
        ),
      ],
      child: MaterialApp(
        home: ScreenshotReviewScreen(imageFile: imageFile, transactions: transactions),
      ),
    );
  }

  testWidgets('renders a row per detected transaction', (tester) async {
    await tester.pumpWidget(buildTestWidget([
      _transaction(category: _category('cat-1', 'Groceries'), description: 'Corner store'),
      _transaction(category: null, description: 'Unmatched charge'),
    ]));
    await tester.pumpAndSettle();

    expect(find.text('Corner store'), findsOneWidget);
    expect(find.text('Unmatched charge'), findsOneWidget);
    expect(find.text('2 transactions'), findsOneWidget);
  });

  testWidgets('shows the empty state when there are no rows', (tester) async {
    await tester.pumpWidget(buildTestWidget([]));
    await tester.pumpAndSettle();

    expect(find.text('No transactions detected in this screenshot'), findsOneWidget);
  });

  testWidgets('Commit all is disabled while any row has no category', (tester) async {
    await tester.pumpWidget(buildTestWidget([
      _transaction(category: null),
    ]));
    await tester.pumpAndSettle();

    final button = tester.widget<ElevatedButton>(find.widgetWithText(ElevatedButton, 'Commit all'));
    expect(button.onPressed, isNull);
    expect(find.text('Pick a category'), findsOneWidget);
  });

  testWidgets('Commit all enables once every row has a category', (tester) async {
    await tester.pumpWidget(buildTestWidget([
      _transaction(category: _category('cat-1', 'Groceries')),
    ]));
    await tester.pumpAndSettle();

    final button = tester.widget<ElevatedButton>(find.widgetWithText(ElevatedButton, 'Commit all'));
    expect(button.onPressed, isNotNull);
  });

  testWidgets('removing a row updates the list and count', (tester) async {
    await tester.pumpWidget(buildTestWidget([
      _transaction(category: _category('cat-1', 'Groceries'), description: 'Row one'),
      _transaction(category: _category('cat-2', 'Transport'), description: 'Row two'),
    ]));
    await tester.pumpAndSettle();

    expect(find.text('2 transactions'), findsOneWidget);

    await tester.tap(find.byIcon(Icons.delete_outline).first);
    await tester.pumpAndSettle();

    expect(find.text('1 transaction'), findsOneWidget);
    expect(find.text('Row one'), findsNothing);
    expect(find.text('Row two'), findsOneWidget);
  });
}
