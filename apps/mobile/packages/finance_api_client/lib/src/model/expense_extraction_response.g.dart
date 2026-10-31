// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'expense_extraction_response.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$ExpenseExtractionResponse extends ExpenseExtractionResponse {
  @override
  final BuiltList<ExtractedTransaction> transactions;

  factory _$ExpenseExtractionResponse(
          [void Function(ExpenseExtractionResponseBuilder)? updates]) =>
      (ExpenseExtractionResponseBuilder()..update(updates))._build();

  _$ExpenseExtractionResponse._({required this.transactions}) : super._();
  @override
  ExpenseExtractionResponse rebuild(
          void Function(ExpenseExtractionResponseBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  ExpenseExtractionResponseBuilder toBuilder() =>
      ExpenseExtractionResponseBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is ExpenseExtractionResponse &&
        transactions == other.transactions;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, transactions.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'ExpenseExtractionResponse')
          ..add('transactions', transactions))
        .toString();
  }
}

class ExpenseExtractionResponseBuilder
    implements
        Builder<ExpenseExtractionResponse, ExpenseExtractionResponseBuilder> {
  _$ExpenseExtractionResponse? _$v;

  ListBuilder<ExtractedTransaction>? _transactions;
  ListBuilder<ExtractedTransaction> get transactions =>
      _$this._transactions ??= ListBuilder<ExtractedTransaction>();
  set transactions(ListBuilder<ExtractedTransaction>? transactions) =>
      _$this._transactions = transactions;

  ExpenseExtractionResponseBuilder() {
    ExpenseExtractionResponse._defaults(this);
  }

  ExpenseExtractionResponseBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _transactions = $v.transactions.toBuilder();
      _$v = null;
    }
    return this;
  }

  @override
  void replace(ExpenseExtractionResponse other) {
    _$v = other as _$ExpenseExtractionResponse;
  }

  @override
  void update(void Function(ExpenseExtractionResponseBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  ExpenseExtractionResponse build() => _build();

  _$ExpenseExtractionResponse _build() {
    _$ExpenseExtractionResponse _$result;
    try {
      _$result = _$v ??
          _$ExpenseExtractionResponse._(
            transactions: transactions.build(),
          );
    } catch (_) {
      late String _$failedField;
      try {
        _$failedField = 'transactions';
        transactions.build();
      } catch (e) {
        throw BuiltValueNestedFieldError(
            r'ExpenseExtractionResponse', _$failedField, e.toString());
      }
      rethrow;
    }
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
