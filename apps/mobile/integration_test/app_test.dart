import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:integration_test/integration_test.dart';
import 'package:mobile/main.dart';
import 'package:shared_preferences/shared_preferences.dart';

/// Drives the real app against a live API (see api-integration-test.log /
/// the seed script for the credentials) via the Linux desktop target —
/// run with:
///   flutter test integration_test/app_test.dart -d linux \
///     --dart-define=API_BASE_URL=http://localhost:PORT
void main() {
  IntegrationTestWidgetsFlutterBinding.ensureInitialized();

  testWidgets('logs in and quick-adds an expense', (tester) async {
    await SharedPreferencesAsync().clear();

    await tester.pumpWidget(const ProviderScope(child: FinanceApp()));
    await tester.pumpAndSettle();

    expect(find.text('Sign in'), findsWidgets);

    await tester.enterText(find.widgetWithText(TextField, 'Username'), 'hector');
    await tester.enterText(find.widgetWithText(TextField, 'Password'), 'smoketest123');
    await tester.tap(find.widgetWithText(ElevatedButton, 'Sign in'));
    await tester.pumpAndSettle(const Duration(seconds: 2));

    expect(find.text('Quick add expense'), findsOneWidget);

    final categoryButton = find.byType(OutlinedButton).first;
    await tester.tap(categoryButton);
    await tester.pumpAndSettle();

    await tester.enterText(find.byType(TextField).last, '12.50');
    await tester.tap(find.widgetWithText(ElevatedButton, 'Add'));
    await tester.pumpAndSettle(const Duration(seconds: 2));

    expect(find.textContaining('Added 12.5'), findsOneWidget);
  });
}
