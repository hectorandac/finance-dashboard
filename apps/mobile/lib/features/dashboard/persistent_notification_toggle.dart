import 'dart:io';
import 'package:flutter/material.dart';
import '../../core/net_worth_notification_service.dart';

/// Android-only opt-in: an ongoing status-bar notification showing net
/// worth, refreshed on a timer even while the app is backgrounded — the
/// same idea as a music player's now-playing notification.
class PersistentNotificationToggle extends StatefulWidget {
  const PersistentNotificationToggle({super.key});

  @override
  State<PersistentNotificationToggle> createState() => _PersistentNotificationToggleState();
}

class _PersistentNotificationToggleState extends State<PersistentNotificationToggle> {
  bool _isRunning = false;
  bool _isLoading = true;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    final running = await NetWorthNotificationService.isRunning();
    if (!mounted) return;
    setState(() {
      _isRunning = running;
      _isLoading = false;
    });
  }

  Future<void> _toggle(bool value) async {
    setState(() => _isLoading = true);
    if (value) {
      await NetWorthNotificationService.start();
    } else {
      await NetWorthNotificationService.stop();
    }
    if (!mounted) return;
    setState(() {
      _isRunning = value;
      _isLoading = false;
    });
  }

  @override
  Widget build(BuildContext context) {
    if (!Platform.isAndroid) return const SizedBox.shrink();

    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Row(
          children: [
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('Persistent notification', style: Theme.of(context).textTheme.titleSmall),
                  const SizedBox(height: 4),
                  Text(
                    'A budget dashboard (net worth, top categories, spending trend) in your '
                    'notifications, refreshed every 15 minutes.',
                    style: Theme.of(context).textTheme.bodySmall,
                  ),
                ],
              ),
            ),
            const SizedBox(width: 12),
            if (_isLoading)
              const SizedBox(
                width: 24,
                height: 24,
                child: CircularProgressIndicator(strokeWidth: 2),
              )
            else
              Switch(value: _isRunning, onChanged: _toggle),
          ],
        ),
      ),
    );
  }
}
