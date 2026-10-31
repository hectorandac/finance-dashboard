import 'dart:io';

import 'package:flutter/material.dart';

/// Pinch-to-zoom (via [InteractiveViewer]'s own built-in handling) plus a
/// second, faster gesture: tap twice quickly, keep the second tap held down,
/// then drag — dragging down zooms in, dragging up zooms out, centered on
/// the tap point. The same one-handed zoom gesture Instagram/Snapchat use.
///
/// Implemented with a raw [Listener] (which always observes every pointer
/// event regardless of which recognizer wins the gesture arena) layered over
/// [InteractiveViewer], rather than trying to make InteractiveViewer itself
/// understand a gesture it has no concept of. `panEnabled` is toggled off for
/// the duration of the zoom-drag so the two don't fight over the same
/// single-finger drag.
class ZoomableImage extends StatefulWidget {
  const ZoomableImage({required this.imageFile, this.minScale = 1, this.maxScale = 6, super.key});

  final File imageFile;
  final double minScale;
  final double maxScale;

  @override
  State<ZoomableImage> createState() => _ZoomableImageState();
}

class _ZoomableImageState extends State<ZoomableImage> {
  final _transformationController = TransformationController();
  bool _panEnabled = true;

  DateTime? _lastTapDownTime;
  Offset? _lastTapDownPosition;
  bool _isZoomDragging = false;
  double _dragLastY = 0;
  Offset? _zoomFocalPoint;

  static const _doubleTapTimeout = Duration(milliseconds: 300);
  static const _doubleTapSlop = 40.0;
  static const _dragSensitivity = 0.01; // scale change per logical pixel of vertical drag

  double get _currentScale => _transformationController.value.getMaxScaleOnAxis();

  void _onPointerDown(PointerDownEvent event) {
    final now = DateTime.now();
    final last = _lastTapDownTime;
    final lastPos = _lastTapDownPosition;
    final isSecondTap = last != null &&
        lastPos != null &&
        now.difference(last) < _doubleTapTimeout &&
        (event.position - lastPos).distance < _doubleTapSlop;

    if (isSecondTap) {
      _isZoomDragging = true;
      _dragLastY = event.position.dy;
      _zoomFocalPoint = event.localPosition;
      _lastTapDownTime = null;
      _lastTapDownPosition = null;
      setState(() => _panEnabled = false);
    } else {
      _lastTapDownTime = now;
      _lastTapDownPosition = event.position;
    }
  }

  void _onPointerMove(PointerMoveEvent event) {
    if (!_isZoomDragging) return;
    final dy = event.position.dy - _dragLastY;
    _dragLastY = event.position.dy;
    if (dy == 0) return;

    final scaleFactor = 1 + dy * _dragSensitivity;
    final current = _currentScale;
    final targetScale = (current * scaleFactor).clamp(widget.minScale, widget.maxScale);
    final appliedFactor = targetScale / current;
    if (appliedFactor == 1) return;

    final focal = _zoomFocalPoint;
    if (focal == null) return;
    final scenePoint = _transformationController.toScene(focal);
    _transformationController.value = _transformationController.value.clone()
      ..translateByDouble(scenePoint.dx, scenePoint.dy, 0, 1)
      ..scaleByDouble(appliedFactor, appliedFactor, appliedFactor, 1)
      ..translateByDouble(-scenePoint.dx, -scenePoint.dy, 0, 1);
  }

  void _endZoomDrag() {
    if (!_isZoomDragging) return;
    setState(() {
      _isZoomDragging = false;
      _panEnabled = true;
    });
  }

  @override
  void dispose() {
    _transformationController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Listener(
      onPointerDown: _onPointerDown,
      onPointerMove: _onPointerMove,
      onPointerUp: (_) => _endZoomDrag(),
      onPointerCancel: (_) => _endZoomDrag(),
      child: InteractiveViewer(
        transformationController: _transformationController,
        minScale: widget.minScale,
        maxScale: widget.maxScale,
        panEnabled: _panEnabled,
        child: Image.file(widget.imageFile, fit: BoxFit.contain),
      ),
    );
  }
}
