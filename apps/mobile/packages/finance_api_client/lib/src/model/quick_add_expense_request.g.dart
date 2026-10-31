// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'quick_add_expense_request.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$QuickAddExpenseRequest extends QuickAddExpenseRequest {
  @override
  final String categoryId;
  @override
  final MoneyAmount amount;

  factory _$QuickAddExpenseRequest(
          [void Function(QuickAddExpenseRequestBuilder)? updates]) =>
      (QuickAddExpenseRequestBuilder()..update(updates))._build();

  _$QuickAddExpenseRequest._({required this.categoryId, required this.amount})
      : super._();
  @override
  QuickAddExpenseRequest rebuild(
          void Function(QuickAddExpenseRequestBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  QuickAddExpenseRequestBuilder toBuilder() =>
      QuickAddExpenseRequestBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is QuickAddExpenseRequest &&
        categoryId == other.categoryId &&
        amount == other.amount;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, categoryId.hashCode);
    _$hash = $jc(_$hash, amount.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'QuickAddExpenseRequest')
          ..add('categoryId', categoryId)
          ..add('amount', amount))
        .toString();
  }
}

class QuickAddExpenseRequestBuilder
    implements Builder<QuickAddExpenseRequest, QuickAddExpenseRequestBuilder> {
  _$QuickAddExpenseRequest? _$v;

  String? _categoryId;
  String? get categoryId => _$this._categoryId;
  set categoryId(String? categoryId) => _$this._categoryId = categoryId;

  MoneyAmountBuilder? _amount;
  MoneyAmountBuilder get amount => _$this._amount ??= MoneyAmountBuilder();
  set amount(MoneyAmountBuilder? amount) => _$this._amount = amount;

  QuickAddExpenseRequestBuilder() {
    QuickAddExpenseRequest._defaults(this);
  }

  QuickAddExpenseRequestBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _categoryId = $v.categoryId;
      _amount = $v.amount.toBuilder();
      _$v = null;
    }
    return this;
  }

  @override
  void replace(QuickAddExpenseRequest other) {
    _$v = other as _$QuickAddExpenseRequest;
  }

  @override
  void update(void Function(QuickAddExpenseRequestBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  QuickAddExpenseRequest build() => _build();

  _$QuickAddExpenseRequest _build() {
    _$QuickAddExpenseRequest _$result;
    try {
      _$result = _$v ??
          _$QuickAddExpenseRequest._(
            categoryId: BuiltValueNullFieldError.checkNotNull(
                categoryId, r'QuickAddExpenseRequest', 'categoryId'),
            amount: amount.build(),
          );
    } catch (_) {
      late String _$failedField;
      try {
        _$failedField = 'amount';
        amount.build();
      } catch (e) {
        throw BuiltValueNestedFieldError(
            r'QuickAddExpenseRequest', _$failedField, e.toString());
      }
      rethrow;
    }
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
