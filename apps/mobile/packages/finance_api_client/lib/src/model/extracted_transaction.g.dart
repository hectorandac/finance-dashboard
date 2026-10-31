// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'extracted_transaction.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$ExtractedTransaction extends ExtractedTransaction {
  @override
  final Category? category;
  @override
  final String suggestedCategoryName;
  @override
  final num amount;
  @override
  final String currency;
  @override
  final String description;

  factory _$ExtractedTransaction(
          [void Function(ExtractedTransactionBuilder)? updates]) =>
      (ExtractedTransactionBuilder()..update(updates))._build();

  _$ExtractedTransaction._(
      {this.category,
      required this.suggestedCategoryName,
      required this.amount,
      required this.currency,
      required this.description})
      : super._();
  @override
  ExtractedTransaction rebuild(
          void Function(ExtractedTransactionBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  ExtractedTransactionBuilder toBuilder() =>
      ExtractedTransactionBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is ExtractedTransaction &&
        category == other.category &&
        suggestedCategoryName == other.suggestedCategoryName &&
        amount == other.amount &&
        currency == other.currency &&
        description == other.description;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, category.hashCode);
    _$hash = $jc(_$hash, suggestedCategoryName.hashCode);
    _$hash = $jc(_$hash, amount.hashCode);
    _$hash = $jc(_$hash, currency.hashCode);
    _$hash = $jc(_$hash, description.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'ExtractedTransaction')
          ..add('category', category)
          ..add('suggestedCategoryName', suggestedCategoryName)
          ..add('amount', amount)
          ..add('currency', currency)
          ..add('description', description))
        .toString();
  }
}

class ExtractedTransactionBuilder
    implements Builder<ExtractedTransaction, ExtractedTransactionBuilder> {
  _$ExtractedTransaction? _$v;

  CategoryBuilder? _category;
  CategoryBuilder get category => _$this._category ??= CategoryBuilder();
  set category(CategoryBuilder? category) => _$this._category = category;

  String? _suggestedCategoryName;
  String? get suggestedCategoryName => _$this._suggestedCategoryName;
  set suggestedCategoryName(String? suggestedCategoryName) =>
      _$this._suggestedCategoryName = suggestedCategoryName;

  num? _amount;
  num? get amount => _$this._amount;
  set amount(num? amount) => _$this._amount = amount;

  String? _currency;
  String? get currency => _$this._currency;
  set currency(String? currency) => _$this._currency = currency;

  String? _description;
  String? get description => _$this._description;
  set description(String? description) => _$this._description = description;

  ExtractedTransactionBuilder() {
    ExtractedTransaction._defaults(this);
  }

  ExtractedTransactionBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _category = $v.category?.toBuilder();
      _suggestedCategoryName = $v.suggestedCategoryName;
      _amount = $v.amount;
      _currency = $v.currency;
      _description = $v.description;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(ExtractedTransaction other) {
    _$v = other as _$ExtractedTransaction;
  }

  @override
  void update(void Function(ExtractedTransactionBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  ExtractedTransaction build() => _build();

  _$ExtractedTransaction _build() {
    _$ExtractedTransaction _$result;
    try {
      _$result = _$v ??
          _$ExtractedTransaction._(
            category: _category?.build(),
            suggestedCategoryName: BuiltValueNullFieldError.checkNotNull(
                suggestedCategoryName,
                r'ExtractedTransaction',
                'suggestedCategoryName'),
            amount: BuiltValueNullFieldError.checkNotNull(
                amount, r'ExtractedTransaction', 'amount'),
            currency: BuiltValueNullFieldError.checkNotNull(
                currency, r'ExtractedTransaction', 'currency'),
            description: BuiltValueNullFieldError.checkNotNull(
                description, r'ExtractedTransaction', 'description'),
          );
    } catch (_) {
      late String _$failedField;
      try {
        _$failedField = 'category';
        _category?.build();
      } catch (e) {
        throw BuiltValueNestedFieldError(
            r'ExtractedTransaction', _$failedField, e.toString());
      }
      rethrow;
    }
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
