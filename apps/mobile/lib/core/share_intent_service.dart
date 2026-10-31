import 'dart:async';
import 'dart:io';

import 'package:dio/dio.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:receive_sharing_intent/receive_sharing_intent.dart';

import '../features/ocr_expense/crop_screen.dart';
import '../features/ocr_expense/screenshot_review_screen.dart';
import 'auth_controller.dart' show apiClientProvider;

/// Owns the Android share-intent subscription for images shared into the app
/// (e.g. a bank-notification screenshot from the Share sheet). On receiving
/// one, uploads it for LLM extraction and pushes the Screenshot Review
/// screen with the result.
///
/// A cold-start share can arrive before any widget exists, so this reaches
/// Riverpod through a [ProviderContainer] (rather than a `WidgetRef`) and
/// navigation through a [GlobalKey<NavigatorState>] (rather than a live
/// `BuildContext`) — both handed in from `main()`.
class ShareIntentService {
  ShareIntentService({required this.container, required this.navigatorKey});

  final ProviderContainer container;
  final GlobalKey<NavigatorState> navigatorKey;

  StreamSubscription<List<SharedMediaFile>>? _subscription;

  /// Starts listening for both a cold-start share (the app was launched by
  /// the Share sheet) and a warm-start share (the app was already running).
  void start() {
    ReceiveSharingIntent.instance.getInitialMedia().then((files) {
      ReceiveSharingIntent.instance.reset();
      _handleShared(files);
    });

    _subscription = ReceiveSharingIntent.instance.getMediaStream().listen(
      _handleShared,
      onError: (_) {},
    );
  }

  void dispose() {
    _subscription?.cancel();
  }

  void _handleShared(List<SharedMediaFile> files) {
    SharedMediaFile? image;
    for (final file in files) {
      if (file.type == SharedMediaType.image) {
        image = file;
        break;
      }
    }
    if (image == null) return;
    _startFlow(image.path);
  }

  /// Crop is a one-time step per share — offered before the (potentially
  /// slow) upload, not on every retry. Backing out of the crop screen
  /// entirely (rather than tapping Skip/Done) abandons the share.
  Future<void> _startFlow(String path) async {
    final navigatorState = navigatorKey.currentState;
    if (navigatorState == null) return;

    final croppedFile = await navigatorState.push<File>(
      MaterialPageRoute(builder: (_) => CropScreen(imageFile: File(path))),
    );
    if (croppedFile == null) return;

    await _extract(croppedFile.path);
  }

  Future<void> _extract(String path) async {
    final navigatorState = navigatorKey.currentState;
    final dialogContext = navigatorKey.currentContext;
    if (navigatorState == null || dialogContext == null) return;

    showDialog<void>(
      context: dialogContext,
      barrierDismissible: false,
      builder: (_) => const Dialog(
        child: Padding(
          padding: EdgeInsets.all(24),
          child: Row(
            mainAxisSize: MainAxisSize.min,
            children: [
              CircularProgressIndicator(),
              SizedBox(width: 16),
              Flexible(child: Text('Reading screenshot…')),
            ],
          ),
        ),
      ),
    );

    try {
      final apiClient = container.read(apiClientProvider);
      final response = await apiClient.api.extractExpense(
        image: await MultipartFile.fromFile(path, filename: 'screenshot.jpg'),
      );
      navigatorState.pop();

      final transactions = response.data?.transactions.toList() ?? [];
      navigatorState.push(
        MaterialPageRoute(
          builder: (_) => ScreenshotReviewScreen(imageFile: File(path), transactions: transactions),
        ),
      );
    } catch (error) {
      navigatorState.pop();
      final context = navigatorKey.currentContext;
      if (context == null || !context.mounted) return;
      final message = error is DioException ? (error.message ?? 'Network error') : error.toString();
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text('Failed to read screenshot: $message'),
          action: SnackBarAction(label: 'Retry', onPressed: () => _extract(path)),
        ),
      );
    }
  }
}
