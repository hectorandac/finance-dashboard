import 'dart:async';
import 'dart:io';
import 'package:flutter_local_notifications/flutter_local_notifications.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:shared_preferences_android/shared_preferences_android.dart';
import 'dashboard_notification_content.dart';

/// Starts/stops the persistent budget-dashboard notification. Uses
/// flutter_local_notifications' own Android foreground-service support
/// directly (`startForegroundService`/`stopForegroundService`) — a single
/// notification with a real BigPictureStyle image, rather than pairing this
/// plugin with a second one (e.g. flutter_foreground_task) just to keep a
/// process alive, which would mean two separate notification entries.
///
/// The refresh timer lives in the app's own main isolate: as long as the
/// foreground service is running, Android won't kill this process (that's
/// the whole point of a foreground service), so a plain Timer.periodic here
/// keeps firing even while the app is backgrounded or removed from recents
/// (see android:stopWithTask="false" on the manifest's service entry).
class NetWorthNotificationService {
  static const _refreshInterval = Duration(minutes: 15);
  static const _notificationId = 300;
  static const _channelId = 'personal_finance_dashboard';
  static const _enabledKey = 'notification_enabled';

  /// SharedPreferences file shared with the Kotlin BootReceiver.
  static const _bootEnabledKey = 'notification_boot_enabled';

  static final _plugin = FlutterLocalNotificationsPlugin();
  static Timer? _timer;
  static bool _pluginInitialized = false;

  static Future<void> _ensureInitialized() async {
    if (_pluginInitialized) return;
    const androidSettings = AndroidInitializationSettings('@drawable/ic_stat_finance');
    await _plugin.initialize(settings: const InitializationSettings(android: androidSettings));
    _pluginInitialized = true;
  }

  static AndroidFlutterLocalNotificationsPlugin? get _android =>
      _plugin.resolvePlatformSpecificImplementation<AndroidFlutterLocalNotificationsPlugin>();

  /// Reflects the user's last toggle choice — there's no OS API to ask "is a
  /// foreground service currently running", so this is tracked explicitly
  /// and kept in sync with start()/stop().
  static Future<bool> isRunning() async {
    return await SharedPreferencesAsync().getBool(_enabledKey) ?? false;
  }

  static Future<void> start() async {
    await _ensureInitialized();
    if (Platform.isAndroid) {
      await _android?.requestNotificationsPermission();
    }
    await SharedPreferencesAsync().setBool(_enabledKey, true);
    await _setBootPrefs(true);
    await _refresh(isFirstStart: true);
    _timer?.cancel();
    _timer = Timer.periodic(_refreshInterval, (_) => _refresh());
  }

  static Future<void> stop() async {
    await SharedPreferencesAsync().setBool(_enabledKey, false);
    await _setBootPrefs(false);
    _timer?.cancel();
    _timer = null;
    await _android?.stopForegroundService();
  }

  /// Write to a plain SharedPreferences file (not DataStore) so the Kotlin
  /// [NotificationBootReceiver] can read it on BOOT_COMPLETED.
  static Future<void> _setBootPrefs(bool enabled) async {
    if (!Platform.isAndroid) return;
    const options = SharedPreferencesAsyncAndroidOptions(
      backend: SharedPreferencesAndroidBackendLibrary.SharedPreferences,
      originalSharedPreferencesOptions: AndroidSharedPreferencesStoreOptions(
        fileName: 'finance_notification_boot',
      ),
    );
    final prefs = SharedPreferencesAsync(options: options);
    await prefs.setBool(_bootEnabledKey, enabled);
  }

  static Future<void> _refresh({bool isFirstStart = false}) async {
    await _ensureInitialized();
    final content = await buildDashboardNotificationContent();
    final title = content?.title ?? 'Personal Finance';
    final body = content?.summary ?? 'Not signed in';

    final details = AndroidNotificationDetails(
      _channelId,
      'Personal Finance',
      channelDescription: "Budget dashboard — net worth, top categories, spending trend",
      importance: Importance.low,
      priority: Priority.low,
      ongoing: true,
      autoCancel: false,
      onlyAlertOnce: true,
      styleInformation: content == null
          ? null
          : BigPictureStyleInformation(
              ByteArrayAndroidBitmap(content.imageBytes),
              contentTitle: title,
              summaryText: body,
            ),
    );

    // Per flutter_local_notifications' own docs: calling startForegroundService
    // again is how you update an already-running foreground notification —
    // there's no separate "update" method, and it's a no-op cost either way.
    await _android?.startForegroundService(
      id: _notificationId,
      title: title,
      body: body,
      notificationDetails: details,
    );
  }
}
