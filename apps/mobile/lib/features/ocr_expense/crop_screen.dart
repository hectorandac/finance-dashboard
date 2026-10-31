import 'dart:io';
import 'dart:ui' as ui;

import 'package:flutter/material.dart';

/// Minimal, fast crop: drag once to draw a rectangle over the part of the
/// screenshot that matters (cutting out other notifications, status bar
/// clutter, etc. before it's sent for extraction), tap Done. No corner
/// handles, no multi-step editing — draw, confirm, move on. "Skip" (or
/// tapping Done without drawing anything) uses the screenshot as-is.
class CropScreen extends StatefulWidget {
  const CropScreen({required this.imageFile, super.key});

  final File imageFile;

  @override
  State<CropScreen> createState() => _CropScreenState();
}

class _CropScreenState extends State<CropScreen> {
  Offset? _dragStart;
  Rect? _cropRect;
  Size? _imageSize;
  Size? _lastBoxSize;
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _loadImageSize();
  }

  Future<void> _loadImageSize() async {
    final bytes = await widget.imageFile.readAsBytes();
    final codec = await ui.instantiateImageCodec(bytes);
    final frame = await codec.getNextFrame();
    if (!mounted) return;
    setState(() {
      _imageSize = Size(frame.image.width.toDouble(), frame.image.height.toDouble());
      _loading = false;
    });
  }

  /// Where the image actually renders inside [box] under BoxFit.contain
  /// (which letterboxes rather than filling the box) — needed to map a
  /// crop rectangle drawn in on-screen coordinates back to real image pixels.
  Rect _containRect(Size box, Size image) {
    final scale = (box.width / image.width < box.height / image.height)
        ? box.width / image.width
        : box.height / image.height;
    final renderedSize = Size(image.width * scale, image.height * scale);
    final offset = Offset((box.width - renderedSize.width) / 2, (box.height - renderedSize.height) / 2);
    return offset & renderedSize;
  }

  Future<void> _confirm() async {
    final imageSize = _imageSize;
    final boxSize = _lastBoxSize;
    final rect = _cropRect;
    if (imageSize == null || boxSize == null || rect == null || rect.width < 10 || rect.height < 10) {
      if (mounted) Navigator.of(context).pop(widget.imageFile);
      return;
    }

    final displayRect = _containRect(boxSize, imageSize);
    final clamped = rect.intersect(displayRect);
    if (clamped.width < 10 || clamped.height < 10) {
      if (mounted) Navigator.of(context).pop(widget.imageFile);
      return;
    }

    final scale = imageSize.width / displayRect.width;
    final srcRect = Rect.fromLTWH(
      (clamped.left - displayRect.left) * scale,
      (clamped.top - displayRect.top) * scale,
      clamped.width * scale,
      clamped.height * scale,
    );

    final bytes = await widget.imageFile.readAsBytes();
    final codec = await ui.instantiateImageCodec(bytes);
    final frame = await codec.getNextFrame();
    final recorder = ui.PictureRecorder();
    final canvas = Canvas(recorder);
    canvas.drawImageRect(frame.image, srcRect, Rect.fromLTWH(0, 0, srcRect.width, srcRect.height), Paint());
    final cropped = await recorder.endRecording().toImage(srcRect.width.round(), srcRect.height.round());
    final byteData = await cropped.toByteData(format: ui.ImageByteFormat.png);
    if (byteData == null) {
      if (mounted) Navigator.of(context).pop(widget.imageFile);
      return;
    }

    final croppedFile = File('${widget.imageFile.path}_cropped.png');
    await croppedFile.writeAsBytes(byteData.buffer.asUint8List());
    if (mounted) Navigator.of(context).pop(croppedFile);
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.black,
      appBar: AppBar(
        backgroundColor: Colors.black,
        foregroundColor: Colors.white,
        title: const Text('Crop (optional)'),
        actions: [
          TextButton(
            onPressed: () => Navigator.of(context).pop(widget.imageFile),
            child: const Text('Skip', style: TextStyle(color: Colors.white)),
          ),
        ],
      ),
      body: _loading
          ? const Center(child: CircularProgressIndicator())
          : Column(
              children: [
                Expanded(
                  child: LayoutBuilder(
                    builder: (context, constraints) {
                      _lastBoxSize = Size(constraints.maxWidth, constraints.maxHeight);
                      return GestureDetector(
                        onPanStart: (details) => setState(() {
                          _dragStart = details.localPosition;
                          _cropRect = Rect.fromPoints(details.localPosition, details.localPosition);
                        }),
                        onPanUpdate: (details) => setState(() {
                          final start = _dragStart;
                          if (start != null) _cropRect = Rect.fromPoints(start, details.localPosition);
                        }),
                        child: Stack(
                          fit: StackFit.expand,
                          children: [
                            Image.file(widget.imageFile, fit: BoxFit.contain),
                            if (_cropRect != null) CustomPaint(painter: _CropOverlayPainter(_cropRect!)),
                          ],
                        ),
                      );
                    },
                  ),
                ),
                SafeArea(
                  top: false,
                  child: Padding(
                    padding: const EdgeInsets.all(16),
                    child: Row(
                      children: [
                        Expanded(
                          child: OutlinedButton(
                            onPressed: () => setState(() => _cropRect = null),
                            style: OutlinedButton.styleFrom(
                              foregroundColor: Colors.white,
                              side: const BorderSide(color: Colors.white24),
                            ),
                            child: const Text('Reset'),
                          ),
                        ),
                        const SizedBox(width: 12),
                        Expanded(
                          child: ElevatedButton(
                            onPressed: _confirm,
                            child: const Text('Done'),
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
              ],
            ),
    );
  }
}

class _CropOverlayPainter extends CustomPainter {
  _CropOverlayPainter(this.rect);
  final Rect rect;

  @override
  void paint(Canvas canvas, Size size) {
    final overlay = Paint()..color = Colors.black54;
    final full = Path()..addRect(Offset.zero & size);
    final hole = Path()..addRect(rect);
    canvas.drawPath(Path.combine(PathOperation.difference, full, hole), overlay);

    final border = Paint()
      ..color = Colors.white
      ..style = PaintingStyle.stroke
      ..strokeWidth = 2;
    canvas.drawRect(rect, border);
  }

  @override
  bool shouldRepaint(covariant _CropOverlayPainter oldDelegate) => oldDelegate.rect != rect;
}
