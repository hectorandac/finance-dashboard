import 'dart:typed_data';
import 'dart:ui' as ui;

import 'package:finance_api_client/finance_api_client.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'local_expense_store.dart';
import 'month_utils.dart';

const _apiBaseUrl = String.fromEnvironment(
  'API_BASE_URL',
  defaultValue: 'http://localhost:4000',
);

/// Matches the storage key ApiClient uses — this runs from a plain Timer in
/// the app's own isolate (see NetWorthNotificationService), which has no
/// access to the widget tree's ProviderScope, so it reads the persisted
/// token directly instead of sharing state with the UI.
const _tokenStorageKey = 'finance_auth_token';

// Android's notification shade center-crops BigPictureStyle images toward a
// roughly-square aspect — a taller image gets its top AND bottom clipped
// regardless of how much total canvas height it has, so the layout budget
// below is tuned to fit fully within a near-square frame instead of relying
// on a tall image and hoping it isn't cropped.
const _maxCategoryRows = 3;
const _imageWidth = 480.0;
const _imageHeight = 460.0;
const _graphHeight = 100.0;
const _padding = 24.0;
const _topPadding = 28.0;

String formatMoneyAmount(num amount) {
  final rounded = amount.round();
  final digits = rounded.abs().toString().replaceAllMapped(
        RegExp(r'\B(?=(\d{3})+(?!\d))'),
        (match) => ',',
      );
  return rounded < 0 ? '-$digits' : digits;
}

class _BudgetRow {
  const _BudgetRow({
    required this.name,
    required this.spent,
    required this.spentCurrency,
    required this.target,
    required this.targetCurrency,
    this.color,
  });

  final String name;
  final double spent;
  final String? spentCurrency;
  final double target;
  final String targetCurrency;
  final String? color;

  /// Only meaningful when the tracked spend is in the same currency as the
  /// target — otherwise there's nothing sound to compare, so callers must
  /// check this before showing a percent/bar.
  bool get currenciesMatch => spentCurrency == null || spentCurrency == targetCurrency;
  double get percent => target > 0 && currenciesMatch ? spent / target : 0;
}

/// One shared fetch (live categories + budget targets, local month-to-date
/// spend) driving both the bars and the trend chart, so they can never
/// disagree.
Future<List<_BudgetRow>> _fetchBudgetRows(FinanceApiClient client) async {
  final store = LocalExpenseStore();
  final entries = await store.getEntries(monthKey());
  final categoriesRes = await client.getDefaultApi().listCategories();
  final categories = categoriesRes.data?.categories?.toList() ?? [];
  return categories.where((c) => c.monthlyBudgetTarget != null).map((c) {
    final total = entries[c.id];
    return _BudgetRow(
      name: c.name,
      spent: total?.amount ?? 0,
      spentCurrency: total?.currency,
      target: c.monthlyBudgetTarget!.amount.toDouble(),
      targetCurrency: c.monthlyBudgetTarget!.currency,
      color: c.color,
    );
  }).toList();
}

const _fallbackSliceColors = [0xFF0F0F0F, 0xFFA3A3A3, 0xFF333333, 0xFFD4D4D4, 0xFF737373, 0xFFE5E5E5];

ui.Color _categoryColor(String? hex, int index) {
  if (hex != null && hex.length == 7 && hex.startsWith('#')) {
    final value = int.tryParse(hex.substring(1), radix: 16);
    if (value != null) return ui.Color(0xFF000000 | value);
  }
  return ui.Color(_fallbackSliceColors[index % _fallbackSliceColors.length]);
}

void _drawText(
  ui.Canvas canvas,
  String text, {
  required double x,
  required double y,
  required double fontSize,
  required ui.Color color,
  ui.FontWeight weight = ui.FontWeight.normal,
  double maxWidth = _imageWidth - _padding * 2,
  ui.TextAlign align = ui.TextAlign.left,
}) {
  final builder = ui.ParagraphBuilder(
    ui.ParagraphStyle(textAlign: align, fontWeight: weight, fontSize: fontSize),
  )
    ..pushStyle(ui.TextStyle(color: color))
    ..addText(text);
  final paragraph = builder.build()..layout(ui.ParagraphConstraints(width: maxWidth));
  canvas.drawParagraph(paragraph, ui.Offset(x, y));
}

void _drawDashedLine(ui.Canvas canvas, ui.Offset start, ui.Offset end, ui.Paint paint) {
  const dashLength = 6.0, gapLength = 5.0;
  final total = (end - start).distance;
  if (total == 0) return;
  final direction = ui.Offset((end.dx - start.dx) / total, (end.dy - start.dy) / total);
  var travelled = 0.0;
  while (travelled < total) {
    final segmentEnd = (travelled + dashLength).clamp(0, total);
    canvas.drawLine(
      start + direction * travelled,
      start + direction * segmentEnd.toDouble(),
      paint,
    );
    travelled += dashLength + gapLength;
  }
}

/// Renders one consolidated "mini dashboard" image: net worth headline, the
/// top budgeted categories as name + digits + a progress bar each, and a
/// month-to-date spending trend line (solid) with a linear projection to
/// month-end (dashed) against a reference line for the combined budget.
/// Background is a translucent dark panel rather than opaque white — it
/// reads legibly in both the light and dark notification shade, which a
/// fully transparent canvas can't guarantee (text contrast would break in
/// whichever theme wasn't anticipated).
Future<Uint8List> _renderDashboardImage({
  required num netWorth,
  required List<_BudgetRow> rows,
  required List<double> cumulativeByDay,
  required int daysInMonth,
  required String chartCurrency,
}) async {
  final recorder = ui.PictureRecorder();
  final canvas = ui.Canvas(recorder, ui.Rect.fromLTWH(0, 0, _imageWidth, _imageHeight));

  const textColor = ui.Color(0xFFF5F5F5);
  const mutedColor = ui.Color(0xFFB5B5B5);
  const gridColor = ui.Color(0x33FFFFFF);
  const trackColor = ui.Color(0x2AFFFFFF);
  const dangerColor = ui.Color(0xFFE56B66);

  // Translucent dark card, rounded, instead of an opaque white fill.
  final panelRRect = ui.RRect.fromRectAndRadius(
    ui.Rect.fromLTWH(0, 0, _imageWidth, _imageHeight),
    const ui.Radius.circular(28),
  );
  canvas.drawRRect(panelRRect, ui.Paint()..color = const ui.Color(0xE6161616));

  var y = _topPadding;
  _drawText(canvas, 'Net worth: ${formatMoneyAmount(netWorth)} USD', x: _padding, y: y, fontSize: 26, color: textColor, weight: ui.FontWeight.bold);
  y += 36;
  _drawText(canvas, '${monthKey()} · top budgeted categories', x: _padding, y: y, fontSize: 13, color: mutedColor);
  y += 30;

  final sorted = [...rows]..sort((a, b) => b.percent.compareTo(a.percent));
  final top = sorted.take(_maxCategoryRows).toList();
  const barWidth = _imageWidth - _padding * 2;
  const barHeight = 10.0;

  for (var i = 0; i < top.length; i++) {
    final row = top[i];
    final over = row.percent > 1;
    _drawText(canvas, row.name, x: _padding, y: y, fontSize: 15, color: textColor, weight: ui.FontWeight.w600, maxWidth: barWidth * 0.6);
    final amountText = row.currenciesMatch
        ? '${formatMoneyAmount(row.spent)} / ${formatMoneyAmount(row.target)} ${row.targetCurrency}'
        : '${formatMoneyAmount(row.spent)} ${row.spentCurrency}';
    _drawText(canvas, amountText, x: _padding, y: y, fontSize: 13, color: mutedColor, maxWidth: barWidth, align: ui.TextAlign.right);
    y += 24;

    final trackRRect = ui.RRect.fromRectAndRadius(
      ui.Rect.fromLTWH(_padding, y, barWidth, barHeight),
      const ui.Radius.circular(5),
    );
    canvas.drawRRect(trackRRect, ui.Paint()..color = trackColor);
    final fillWidth = barWidth * row.percent.clamp(0.0, 1.0);
    if (fillWidth > 0) {
      final fillRRect = ui.RRect.fromRectAndRadius(
        ui.Rect.fromLTWH(_padding, y, fillWidth, barHeight),
        const ui.Radius.circular(5),
      );
      canvas.drawRRect(fillRRect, ui.Paint()..color = over ? dangerColor : _categoryColor(row.color, i));
    }
    y += barHeight + 18;
  }

  y += 8;
  canvas.drawLine(ui.Offset(_padding, y), ui.Offset(_imageWidth - _padding, y), ui.Paint()..color = gridColor..strokeWidth = 1);
  y += 20;
  _drawText(canvas, 'Spending trend ($chartCurrency)', x: _padding, y: y, fontSize: 13, color: mutedColor);
  y += 24;

  final graphArea = ui.Rect.fromLTWH(_padding, y, barWidth, _graphHeight);
  if (cumulativeByDay.isNotEmpty) {
    final daysElapsed = cumulativeByDay.length;
    final lastActual = cumulativeByDay.last;
    final progress = daysElapsed / daysInMonth;
    final projectedEnd = progress > 0 ? lastActual / progress : lastActual;
    final combinedTarget = top
        .where((r) => r.targetCurrency == chartCurrency)
        .fold<double>(0, (sum, r) => sum + r.target);
    final maxValue = [lastActual, projectedEnd, combinedTarget].reduce((a, b) => a > b ? a : b) * 1.15;

    if (maxValue > 0) {
      double xFor(int day) => graphArea.left + graphArea.width * (day / (daysInMonth - 1).clamp(1, 1 << 30));
      double yFor(double value) => graphArea.bottom - (value / maxValue) * graphArea.height;

      canvas.drawLine(ui.Offset(graphArea.left, graphArea.bottom), ui.Offset(graphArea.right, graphArea.bottom), ui.Paint()..color = gridColor..strokeWidth = 1);

      if (combinedTarget > 0 && combinedTarget <= maxValue) {
        final targetY = yFor(combinedTarget);
        _drawDashedLine(canvas, ui.Offset(graphArea.left, targetY), ui.Offset(graphArea.right, targetY), ui.Paint()..color = gridColor..strokeWidth = 1.5);
        _drawText(canvas, 'budget', x: graphArea.right - 60, y: targetY - 16, fontSize: 10, color: mutedColor);
      }

      final path = ui.Path();
      for (var i = 0; i < cumulativeByDay.length; i++) {
        final point = ui.Offset(xFor(i), yFor(cumulativeByDay[i]));
        if (i == 0) {
          path.moveTo(point.dx, point.dy);
        } else {
          path.lineTo(point.dx, point.dy);
        }
      }
      canvas.drawPath(
        path,
        ui.Paint()
          ..style = ui.PaintingStyle.stroke
          ..strokeWidth = 3.5
          ..strokeCap = ui.StrokeCap.round
          ..color = textColor,
      );

      if (daysElapsed < daysInMonth) {
        final start = ui.Offset(xFor(daysElapsed - 1), yFor(lastActual));
        final end = ui.Offset(xFor(daysInMonth - 1), yFor(projectedEnd));
        _drawDashedLine(canvas, start, end, ui.Paint()..color = mutedColor..strokeWidth = 2.5);
        canvas.drawCircle(end, 3.5, ui.Paint()..color = mutedColor);
      }
    }
    y += _graphHeight + 16;
    final combinedTargetText = combinedTarget > 0
        ? (projectedEnd > combinedTarget
            ? 'Projected over by ~${formatMoneyAmount(projectedEnd - combinedTarget)} $chartCurrency'
            : 'Projected on track — ~${formatMoneyAmount(combinedTarget - projectedEnd)} $chartCurrency to spare')
        : 'Projected month-end: ${formatMoneyAmount(projectedEnd)} $chartCurrency';
    _drawText(canvas, combinedTargetText, x: _padding, y: y, fontSize: 13, color: textColor, weight: ui.FontWeight.w600);
  } else {
    _drawText(canvas, 'No spending tracked yet this month', x: _padding, y: y + 50, fontSize: 13, color: mutedColor);
  }

  final picture = recorder.endRecording();
  final image = await picture.toImage(_imageWidth.toInt(), _imageHeight.toInt());
  final byteData = await image.toByteData(format: ui.ImageByteFormat.png);
  return byteData!.buffer.asUint8List();
}

int _daysInMonth(DateTime date) => DateTime(date.year, date.month + 1, 0).day;

class DashboardNotificationContent {
  const DashboardNotificationContent({required this.title, required this.summary, required this.imageBytes});
  final String title;
  final String summary;
  final Uint8List imageBytes;
}

/// Builds everything the notification needs in one pass: title, one-line
/// summary (used for the collapsed view and as the BigPictureStyle summary
/// line), and the rendered dashboard image. Returns null if there's no
/// signed-in session to fetch with.
Future<DashboardNotificationContent?> buildDashboardNotificationContent() async {
  final token = await SharedPreferencesAsync().getString(_tokenStorageKey);
  if (token == null) return null;

  final client = FinanceApiClient(basePathOverride: _apiBaseUrl);
  client.setBearerAuth('bearerAuth', token);

  final summaryRes = await client.getDefaultApi().getDashboardSummary(currency: 'USD');
  final summary = summaryRes.data;
  final netWorth = summary == null
      ? 0
      : summary.fundsTotal.amount + summary.investmentsTotal.amount + summary.atRiskTotal.amount;

  final rows = await _fetchBudgetRows(client);
  final store = LocalExpenseStore();
  final month = monthKey();
  final chartCurrency = await store.dominantCurrency(month) ?? 'USD';
  final cumulative = await store.cumulativeByDay(month, chartCurrency);
  final daysInMonth = _daysInMonth(DateTime.now());

  final imageBytes = await _renderDashboardImage(
    netWorth: netWorth,
    rows: rows,
    cumulativeByDay: cumulative,
    daysInMonth: daysInMonth,
    chartCurrency: chartCurrency,
  );

  return DashboardNotificationContent(
    title: 'Personal Finance',
    summary: '${formatMoneyAmount(netWorth)} USD · $month budget snapshot',
    imageBytes: imageBytes,
  );
}
