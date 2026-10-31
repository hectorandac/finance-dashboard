// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'category_entry_snapshot.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$CategoryEntrySnapshot extends CategoryEntrySnapshot {
  @override
  final String categoryId;
  @override
  final String categoryNameAtClose;
  @override
  final String? categoryColorAtClose;
  @override
  final MoneyAmount amount;

  factory _$CategoryEntrySnapshot(
          [void Function(CategoryEntrySnapshotBuilder)? updates]) =>
      (CategoryEntrySnapshotBuilder()..update(updates))._build();

  _$CategoryEntrySnapshot._(
      {required this.categoryId,
      required this.categoryNameAtClose,
      this.categoryColorAtClose,
      required this.amount})
      : super._();
  @override
  CategoryEntrySnapshot rebuild(
          void Function(CategoryEntrySnapshotBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  CategoryEntrySnapshotBuilder toBuilder() =>
      CategoryEntrySnapshotBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is CategoryEntrySnapshot &&
        categoryId == other.categoryId &&
        categoryNameAtClose == other.categoryNameAtClose &&
        categoryColorAtClose == other.categoryColorAtClose &&
        amount == other.amount;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, categoryId.hashCode);
    _$hash = $jc(_$hash, categoryNameAtClose.hashCode);
    _$hash = $jc(_$hash, categoryColorAtClose.hashCode);
    _$hash = $jc(_$hash, amount.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'CategoryEntrySnapshot')
          ..add('categoryId', categoryId)
          ..add('categoryNameAtClose', categoryNameAtClose)
          ..add('categoryColorAtClose', categoryColorAtClose)
          ..add('amount', amount))
        .toString();
  }
}

class CategoryEntrySnapshotBuilder
    implements Builder<CategoryEntrySnapshot, CategoryEntrySnapshotBuilder> {
  _$CategoryEntrySnapshot? _$v;

  String? _categoryId;
  String? get categoryId => _$this._categoryId;
  set categoryId(String? categoryId) => _$this._categoryId = categoryId;

  String? _categoryNameAtClose;
  String? get categoryNameAtClose => _$this._categoryNameAtClose;
  set categoryNameAtClose(String? categoryNameAtClose) =>
      _$this._categoryNameAtClose = categoryNameAtClose;

  String? _categoryColorAtClose;
  String? get categoryColorAtClose => _$this._categoryColorAtClose;
  set categoryColorAtClose(String? categoryColorAtClose) =>
      _$this._categoryColorAtClose = categoryColorAtClose;

  MoneyAmountBuilder? _amount;
  MoneyAmountBuilder get amount => _$this._amount ??= MoneyAmountBuilder();
  set amount(MoneyAmountBuilder? amount) => _$this._amount = amount;

  CategoryEntrySnapshotBuilder() {
    CategoryEntrySnapshot._defaults(this);
  }

  CategoryEntrySnapshotBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _categoryId = $v.categoryId;
      _categoryNameAtClose = $v.categoryNameAtClose;
      _categoryColorAtClose = $v.categoryColorAtClose;
      _amount = $v.amount.toBuilder();
      _$v = null;
    }
    return this;
  }

  @override
  void replace(CategoryEntrySnapshot other) {
    _$v = other as _$CategoryEntrySnapshot;
  }

  @override
  void update(void Function(CategoryEntrySnapshotBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  CategoryEntrySnapshot build() => _build();

  _$CategoryEntrySnapshot _build() {
    _$CategoryEntrySnapshot _$result;
    try {
      _$result = _$v ??
          _$CategoryEntrySnapshot._(
            categoryId: BuiltValueNullFieldError.checkNotNull(
                categoryId, r'CategoryEntrySnapshot', 'categoryId'),
            categoryNameAtClose: BuiltValueNullFieldError.checkNotNull(
                categoryNameAtClose,
                r'CategoryEntrySnapshot',
                'categoryNameAtClose'),
            categoryColorAtClose: categoryColorAtClose,
            amount: amount.build(),
          );
    } catch (_) {
      late String _$failedField;
      try {
        _$failedField = 'amount';
        amount.build();
      } catch (e) {
        throw BuiltValueNestedFieldError(
            r'CategoryEntrySnapshot', _$failedField, e.toString());
      }
      rethrow;
    }
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
