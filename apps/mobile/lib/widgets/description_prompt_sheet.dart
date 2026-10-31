import 'package:flutter/material.dart';

/// A lightweight, optional single-line note prompt shown right after an
/// amount is entered — kept as its own tiny sheet rather than folded into
/// [MoneyKeypadSheet] itself, matching the same separation of concerns used
/// throughout the app (currency is its own control too, never merged into
/// the keypad). Always has a one-tap "Skip" so it never becomes a required
/// extra step for the fast quick-add flow.
class DescriptionPromptSheet extends StatefulWidget {
  const DescriptionPromptSheet({required this.label, super.key});

  final String label;

  /// Shows the sheet and returns the entered note, or null if skipped/
  /// dismissed. An empty/whitespace-only note is also returned as null.
  static Future<String?> show(BuildContext context, {required String label}) {
    return showModalBottomSheet<String>(
      context: context,
      isScrollControlled: true,
      builder: (context) => DescriptionPromptSheet(label: label),
    );
  }

  @override
  State<DescriptionPromptSheet> createState() => _DescriptionPromptSheetState();
}

class _DescriptionPromptSheetState extends State<DescriptionPromptSheet> {
  final _controller = TextEditingController();

  void _submit() {
    final text = _controller.text.trim();
    Navigator.of(context).pop(text.isEmpty ? null : text);
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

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
          Text(
            'Add a note for ${widget.label}? (optional)',
            style: Theme.of(context).textTheme.titleMedium,
            textAlign: TextAlign.center,
          ),
          const SizedBox(height: 16),
          TextField(
            controller: _controller,
            autofocus: true,
            textInputAction: TextInputAction.done,
            decoration: const InputDecoration(hintText: 'e.g. Weekly groceries', border: OutlineInputBorder()),
            onSubmitted: (_) => _submit(),
          ),
          const SizedBox(height: 16),
          Row(
            children: [
              Expanded(
                child: OutlinedButton(
                  onPressed: () => Navigator.of(context).pop(),
                  child: const Text('Skip'),
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: ElevatedButton(
                  onPressed: _submit,
                  child: const Text('Save'),
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }
}
