import 'package:flutter/material.dart';
import '../theme/tokens.dart';

/// A cash-register-style amount entry sheet: every tap is a digit (no
/// separate decimal-point key to hunt for), with the decimal point placed
/// automatically before the currency's minor-unit digits as you type — the
/// same input model used by Square/Cash App/most POS terminals, chosen
/// because it minimizes taps for money specifically (a "00" key jumps by two
/// digits at once, and there's never a mode-switch between digits and
/// punctuation).
class MoneyKeypadSheet extends StatefulWidget {
  const MoneyKeypadSheet({
    required this.label,
    required this.currency,
    required this.decimalDigits,
    this.initialAmount,
    super.key,
  });

  final String label;
  final String currency;
  final int decimalDigits;

  /// Pre-fills the keypad's digit buffer (still fully editable) — used when
  /// reviewing/correcting an amount the app already has a value for, e.g. an
  /// LLM-extracted transaction.
  final double? initialAmount;

  /// Shows the sheet and returns the entered amount, or null if cancelled.
  static Future<double?> show(
    BuildContext context, {
    required String label,
    required String currency,
    required int decimalDigits,
    double? initialAmount,
  }) {
    return showModalBottomSheet<double>(
      context: context,
      isScrollControlled: true,
      builder: (context) => MoneyKeypadSheet(
        label: label,
        currency: currency,
        decimalDigits: decimalDigits,
        initialAmount: initialAmount,
      ),
    );
  }

  @override
  State<MoneyKeypadSheet> createState() => _MoneyKeypadSheetState();
}

class _MoneyKeypadSheetState extends State<MoneyKeypadSheet> {
  late String _digits;

  static const _maxDigits = 10;

  @override
  void initState() {
    super.initState();
    final initial = widget.initialAmount;
    _digits = (initial == null || initial <= 0)
        ? ''
        : (initial * _magnitude).round().toString();
  }

  double get _amount {
    if (_digits.isEmpty) return 0;
    return int.parse(_digits) / _magnitude;
  }

  int get _magnitude {
    var m = 1;
    for (var i = 0; i < widget.decimalDigits; i++) {
      m *= 10;
    }
    return m;
  }

  String get _display {
    final decimals = widget.decimalDigits;
    final padded = _digits.padLeft(decimals + 1, '0');
    final wholePart = decimals > 0 ? padded.substring(0, padded.length - decimals) : padded;
    final fracPart = decimals > 0 ? padded.substring(padded.length - decimals) : '';
    final wholeNoLeadingZeros = wholePart.replaceFirst(RegExp(r'^0+(?=\d)'), '');
    final wholeWithCommas = wholeNoLeadingZeros.replaceAllMapped(
      RegExp(r'\B(?=(\d{3})+(?!\d))'),
      (m) => ',',
    );
    return decimals > 0 ? '$wholeWithCommas.$fracPart' : wholeWithCommas;
  }

  void _tapDigit(String d) {
    if (_digits.length >= _maxDigits) return;
    setState(() => _digits += d);
  }

  void _tapDoubleZero() {
    if (_digits.isEmpty || _digits.length > _maxDigits - 2) return;
    setState(() => _digits += '00');
  }

  void _backspace() {
    if (_digits.isEmpty) return;
    setState(() => _digits = _digits.substring(0, _digits.length - 1));
  }

  void _clear() => setState(() => _digits = '');

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: EdgeInsets.only(
        left: 20,
        right: 20,
        top: 20,
        bottom: MediaQuery.of(context).viewInsets.bottom + 20,
      ),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Text(widget.label, style: Theme.of(context).textTheme.titleMedium, textAlign: TextAlign.center),
          const SizedBox(height: 12),
          Row(
            mainAxisAlignment: MainAxisAlignment.center,
            crossAxisAlignment: CrossAxisAlignment.baseline,
            textBaseline: TextBaseline.alphabetic,
            children: [
              Flexible(
                child: Text(
                  _display,
                  textAlign: TextAlign.right,
                  overflow: TextOverflow.ellipsis,
                  style: const TextStyle(fontSize: 40, fontWeight: FontWeight.w600),
                ),
              ),
              const SizedBox(width: 8),
              Text(widget.currency, style: Theme.of(context).textTheme.titleMedium),
            ],
          ),
          const SizedBox(height: 20),
          _KeypadRow(labels: const ['1', '2', '3'], onTap: _tapDigit),
          _KeypadRow(labels: const ['4', '5', '6'], onTap: _tapDigit),
          _KeypadRow(labels: const ['7', '8', '9'], onTap: _tapDigit),
          Row(
            children: [
              _KeypadButton(label: '00', onTap: _tapDoubleZero),
              _KeypadButton(label: '0', onTap: () => _tapDigit('0')),
              _KeypadButton(
                onTap: _backspace,
                onLongPress: _clear,
                child: const Icon(Icons.backspace_outlined, size: 22),
              ),
            ],
          ),
          const SizedBox(height: 16),
          ElevatedButton(
            onPressed: _amount > 0 ? () => Navigator.of(context).pop(_amount) : null,
            child: const Text('Add'),
          ),
        ],
      ),
    );
  }
}

class _KeypadRow extends StatelessWidget {
  const _KeypadRow({required this.labels, required this.onTap});

  final List<String> labels;
  final void Function(String) onTap;

  @override
  Widget build(BuildContext context) {
    return Row(
      children: labels.map((label) => _KeypadButton(label: label, onTap: () => onTap(label))).toList(),
    );
  }
}

class _KeypadButton extends StatelessWidget {
  const _KeypadButton({this.label, this.child, required this.onTap, this.onLongPress});

  final String? label;
  final Widget? child;
  final VoidCallback onTap;
  final VoidCallback? onLongPress;

  @override
  Widget build(BuildContext context) {
    return Expanded(
      child: Padding(
        padding: const EdgeInsets.all(4),
        child: Material(
          color: Colors.transparent,
          child: InkWell(
            onTap: onTap,
            onLongPress: onLongPress,
            borderRadius: BorderRadius.circular(AppRadius.md),
            child: Container(
              height: 56,
              alignment: Alignment.center,
              decoration: BoxDecoration(
                border: Border.all(color: Theme.of(context).dividerColor),
                borderRadius: BorderRadius.circular(AppRadius.md),
              ),
              child: child ?? Text(label!, style: const TextStyle(fontSize: 22)),
            ),
          ),
        ),
      ),
    );
  }
}
