import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'core/auth_controller.dart';
import 'core/net_worth_notification_service.dart';
import 'core/share_intent_service.dart';
import 'features/auth/login_screen.dart';
import 'features/home/home_shell.dart';
import 'theme/tokens.dart';

/// Lets screens/dialogs be pushed without a live `BuildContext` — needed by
/// [ShareIntentService] since a cold-start share can arrive before any
/// widget exists.
final _navigatorKey = GlobalKey<NavigatorState>();

void main() async {
  WidgetsFlutterBinding.ensureInitialized();

  if (await NetWorthNotificationService.isRunning()) {
    NetWorthNotificationService.start();
  }

  // A standalone container lets non-widget services (ShareIntentService)
  // read providers before the widget tree exists; UncontrolledProviderScope
  // below hands that same container to the widget tree instead of creating
  // a second one.
  final container = ProviderContainer();

  final shareIntentService = ShareIntentService(container: container, navigatorKey: _navigatorKey);
  shareIntentService.start();

  runApp(
    UncontrolledProviderScope(
      container: container,
      child: const FinanceApp(),
    ),
  );
}

class FinanceApp extends StatelessWidget {
  const FinanceApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      navigatorKey: _navigatorKey,
      title: 'Personal Finance',
      debugShowCheckedModeBanner: false,
      theme: buildAppTheme(Brightness.light),
      darkTheme: buildAppTheme(Brightness.dark),
      home: const AuthGate(),
    );
  }
}

class AuthGate extends ConsumerWidget {
  const AuthGate({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final authState = ref.watch(authControllerProvider);

    switch (authState.status) {
      case AuthStatus.unknown:
        return const Scaffold(body: Center(child: CircularProgressIndicator()));
      case AuthStatus.unauthenticated:
        return const LoginScreen();
      case AuthStatus.authenticated:
        return const HomeShell();
    }
  }
}
