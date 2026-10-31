// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'category_entry_input.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$CategoryEntryInput extends CategoryEntryInput {
  @override
  final String categoryId;
  @override
  final MoneyAmount amount;

  factory _$CategoryEntryInput(
          [void Function(CategoryEntryInputBuilder)? updates]) =>
      (CategoryEntryInputBuilder()..update(updates))._build();

  _$CategoryEntryInput._({required this.categoryId, required this.amount})
      : super._();
  @override
  CategoryEntryInput rebuild(
          void Function(CategoryEntryInputBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  CategoryEntryInputBuilder toBuilder() =>
      CategoryEntryInputBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is CategoryEntryInput &&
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
    return (newBuiltValueToStringHelper(r'CategoryEntryInput')
          ..add('categoryId', categoryId)
          ..add('amount', amount))
        .toString();
  }
}

class CategoryEntryInputBuilder
    implements Builder<CategoryEntryInput, CategoryEntryInputBuilder> {
  _$CategoryEntryInput? _$v;

  String? _categoryId;
  String? get categoryId => _$this._categoryId;
  set categoryId(String? categoryId) => _$this._categoryId = categoryId;

  MoneyAmountBuilder? _amount;
  MoneyAmountBuilder get amount => _$this._amount ??= MoneyAmountBuilder();
  set amount(MoneyAmountBuilder? amount) => _$this._amount = amount;

  CategoryEntryInputBuilder() {
    CategoryEntryInput._defaults(this);
  }

  CategoryEntryInputBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _categoryId = $v.categoryId;
      _amount = $v.amount.toBuilder();
      _$v = null;
    }
    return this;
  }

  @override
  void replace(CategoryEntryInput other) {
    _$v = other as _$CategoryEntryInput;
  }

  @override
  void update(void Function(CategoryEntryInputBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  CategoryEntryInput build() => _build();

  _$CategoryEntryInput _build() {
    _$CategoryEntryInput _$result;
    try {
      _$result = _$v ??
          _$CategoryEntryInput._(
            categoryId: BuiltValueNullFieldError.checkNotNull(
                categoryId, r'CategoryEntryInput', 'categoryId'),
            amount: amount.build(),
          );
    } catch (_) {
      late String _$failedField;
      try {
        _$failedField = 'amount';
        amount.build();
      } catch (e) {
        throw BuiltValueNestedFieldError(
            r'CategoryEntryInput', _$failedField, e.toString());
      }
      rethrow;
    }
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
