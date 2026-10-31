// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'local_expense_sync_category_entry.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$LocalExpenseSyncCategoryEntry extends LocalExpenseSyncCategoryEntry {
  @override
  final String categoryId;
  @override
  final MoneyAmount amount;

  factory _$LocalExpenseSyncCategoryEntry(
          [void Function(LocalExpenseSyncCategoryEntryBuilder)? updates]) =>
      (LocalExpenseSyncCategoryEntryBuilder()..update(updates))._build();

  _$LocalExpenseSyncCategoryEntry._(
      {required this.categoryId, required this.amount})
      : super._();
  @override
  LocalExpenseSyncCategoryEntry rebuild(
          void Function(LocalExpenseSyncCategoryEntryBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  LocalExpenseSyncCategoryEntryBuilder toBuilder() =>
      LocalExpenseSyncCategoryEntryBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is LocalExpenseSyncCategoryEntry &&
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
    return (newBuiltValueToStringHelper(r'LocalExpenseSyncCategoryEntry')
          ..add('categoryId', categoryId)
          ..add('amount', amount))
        .toString();
  }
}

class LocalExpenseSyncCategoryEntryBuilder
    implements
        Builder<LocalExpenseSyncCategoryEntry,
            LocalExpenseSyncCategoryEntryBuilder> {
  _$LocalExpenseSyncCategoryEntry? _$v;

  String? _categoryId;
  String? get categoryId => _$this._categoryId;
  set categoryId(String? categoryId) => _$this._categoryId = categoryId;

  MoneyAmountBuilder? _amount;
  MoneyAmountBuilder get amount => _$this._amount ??= MoneyAmountBuilder();
  set amount(MoneyAmountBuilder? amount) => _$this._amount = amount;

  LocalExpenseSyncCategoryEntryBuilder() {
    LocalExpenseSyncCategoryEntry._defaults(this);
  }

  LocalExpenseSyncCategoryEntryBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _categoryId = $v.categoryId;
      _amount = $v.amount.toBuilder();
      _$v = null;
    }
    return this;
  }

  @override
  void replace(LocalExpenseSyncCategoryEntry other) {
    _$v = other as _$LocalExpenseSyncCategoryEntry;
  }

  @override
  void update(void Function(LocalExpenseSyncCategoryEntryBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  LocalExpenseSyncCategoryEntry build() => _build();

  _$LocalExpenseSyncCategoryEntry _build() {
    _$LocalExpenseSyncCategoryEntry _$result;
    try {
      _$result = _$v ??
          _$LocalExpenseSyncCategoryEntry._(
            categoryId: BuiltValueNullFieldError.checkNotNull(
                categoryId, r'LocalExpenseSyncCategoryEntry', 'categoryId'),
            amount: amount.build(),
          );
    } catch (_) {
      late String _$failedField;
      try {
        _$failedField = 'amount';
        amount.build();
      } catch (e) {
        throw BuiltValueNestedFieldError(
            r'LocalExpenseSyncCategoryEntry', _$failedField, e.toString());
      }
      rethrow;
    }
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
