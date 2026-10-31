// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'monthly_close.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$MonthlyClose extends MonthlyClose {
  @override
  final String id;
  @override
  final String ownerId;
  @override
  final String month;
  @override
  final MoneyAmount totalIncome;
  @override
  final MoneyAmount totalExpense;
  @override
  final MoneyAmount totalSaved;
  @override
  final BuiltList<CategoryEntrySnapshot> categoryEntries;
  @override
  final BuiltList<FundAllocationSnapshot> fundAllocations;
  @override
  final DateTime createdAt;
  @override
  final DateTime updatedAt;

  factory _$MonthlyClose([void Function(MonthlyCloseBuilder)? updates]) =>
      (MonthlyCloseBuilder()..update(updates))._build();

  _$MonthlyClose._(
      {required this.id,
      required this.ownerId,
      required this.month,
      required this.totalIncome,
      required this.totalExpense,
      required this.totalSaved,
      required this.categoryEntries,
      required this.fundAllocations,
      required this.createdAt,
      required this.updatedAt})
      : super._();
  @override
  MonthlyClose rebuild(void Function(MonthlyCloseBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  MonthlyCloseBuilder toBuilder() => MonthlyCloseBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is MonthlyClose &&
        id == other.id &&
        ownerId == other.ownerId &&
        month == other.month &&
        totalIncome == other.totalIncome &&
        totalExpense == other.totalExpense &&
        totalSaved == other.totalSaved &&
        categoryEntries == other.categoryEntries &&
        fundAllocations == other.fundAllocations &&
        createdAt == other.createdAt &&
        updatedAt == other.updatedAt;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, id.hashCode);
    _$hash = $jc(_$hash, ownerId.hashCode);
    _$hash = $jc(_$hash, month.hashCode);
    _$hash = $jc(_$hash, totalIncome.hashCode);
    _$hash = $jc(_$hash, totalExpense.hashCode);
    _$hash = $jc(_$hash, totalSaved.hashCode);
    _$hash = $jc(_$hash, categoryEntries.hashCode);
    _$hash = $jc(_$hash, fundAllocations.hashCode);
    _$hash = $jc(_$hash, createdAt.hashCode);
    _$hash = $jc(_$hash, updatedAt.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'MonthlyClose')
          ..add('id', id)
          ..add('ownerId', ownerId)
          ..add('month', month)
          ..add('totalIncome', totalIncome)
          ..add('totalExpense', totalExpense)
          ..add('totalSaved', totalSaved)
          ..add('categoryEntries', categoryEntries)
          ..add('fundAllocations', fundAllocations)
          ..add('createdAt', createdAt)
          ..add('updatedAt', updatedAt))
        .toString();
  }
}

class MonthlyCloseBuilder
    implements Builder<MonthlyClose, MonthlyCloseBuilder> {
  _$MonthlyClose? _$v;

  String? _id;
  String? get id => _$this._id;
  set id(String? id) => _$this._id = id;

  String? _ownerId;
  String? get ownerId => _$this._ownerId;
  set ownerId(String? ownerId) => _$this._ownerId = ownerId;

  String? _month;
  String? get month => _$this._month;
  set month(String? month) => _$this._month = month;

  MoneyAmountBuilder? _totalIncome;
  MoneyAmountBuilder get totalIncome =>
      _$this._totalIncome ??= MoneyAmountBuilder();
  set totalIncome(MoneyAmountBuilder? totalIncome) =>
      _$this._totalIncome = totalIncome;

  MoneyAmountBuilder? _totalExpense;
  MoneyAmountBuilder get totalExpense =>
      _$this._totalExpense ??= MoneyAmountBuilder();
  set totalExpense(MoneyAmountBuilder? totalExpense) =>
      _$this._totalExpense = totalExpense;

  MoneyAmountBuilder? _totalSaved;
  MoneyAmountBuilder get totalSaved =>
      _$this._totalSaved ??= MoneyAmountBuilder();
  set totalSaved(MoneyAmountBuilder? totalSaved) =>
      _$this._totalSaved = totalSaved;

  ListBuilder<CategoryEntrySnapshot>? _categoryEntries;
  ListBuilder<CategoryEntrySnapshot> get categoryEntries =>
      _$this._categoryEntries ??= ListBuilder<CategoryEntrySnapshot>();
  set categoryEntries(ListBuilder<CategoryEntrySnapshot>? categoryEntries) =>
      _$this._categoryEntries = categoryEntries;

  ListBuilder<FundAllocationSnapshot>? _fundAllocations;
  ListBuilder<FundAllocationSnapshot> get fundAllocations =>
      _$this._fundAllocations ??= ListBuilder<FundAllocationSnapshot>();
  set fundAllocations(ListBuilder<FundAllocationSnapshot>? fundAllocations) =>
      _$this._fundAllocations = fundAllocations;

  DateTime? _createdAt;
  DateTime? get createdAt => _$this._createdAt;
  set createdAt(DateTime? createdAt) => _$this._createdAt = createdAt;

  DateTime? _updatedAt;
  DateTime? get updatedAt => _$this._updatedAt;
  set updatedAt(DateTime? updatedAt) => _$this._updatedAt = updatedAt;

  MonthlyCloseBuilder() {
    MonthlyClose._defaults(this);
  }

  MonthlyCloseBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _id = $v.id;
      _ownerId = $v.ownerId;
      _month = $v.month;
      _totalIncome = $v.totalIncome.toBuilder();
      _totalExpense = $v.totalExpense.toBuilder();
      _totalSaved = $v.totalSaved.toBuilder();
      _categoryEntries = $v.categoryEntries.toBuilder();
      _fundAllocations = $v.fundAllocations.toBuilder();
      _createdAt = $v.createdAt;
      _updatedAt = $v.updatedAt;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(MonthlyClose other) {
    _$v = other as _$MonthlyClose;
  }

  @override
  void update(void Function(MonthlyCloseBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  MonthlyClose build() => _build();

  _$MonthlyClose _build() {
    _$MonthlyClose _$result;
    try {
      _$result = _$v ??
          _$MonthlyClose._(
            id: BuiltValueNullFieldError.checkNotNull(
                id, r'MonthlyClose', 'id'),
            ownerId: BuiltValueNullFieldError.checkNotNull(
                ownerId, r'MonthlyClose', 'ownerId'),
            month: BuiltValueNullFieldError.checkNotNull(
                month, r'MonthlyClose', 'month'),
            totalIncome: totalIncome.build(),
            totalExpense: totalExpense.build(),
            totalSaved: totalSaved.build(),
            categoryEntries: categoryEntries.build(),
            fundAllocations: fundAllocations.build(),
            createdAt: BuiltValueNullFieldError.checkNotNull(
                createdAt, r'MonthlyClose', 'createdAt'),
            updatedAt: BuiltValueNullFieldError.checkNotNull(
                updatedAt, r'MonthlyClose', 'updatedAt'),
          );
    } catch (_) {
      late String _$failedField;
      try {
        _$failedField = 'totalIncome';
        totalIncome.build();
        _$failedField = 'totalExpense';
        totalExpense.build();
        _$failedField = 'totalSaved';
        totalSaved.build();
        _$failedField = 'categoryEntries';
        categoryEntries.build();
        _$failedField = 'fundAllocations';
        fundAllocations.build();
      } catch (e) {
        throw BuiltValueNestedFieldError(
            r'MonthlyClose', _$failedField, e.toString());
      }
      rethrow;
    }
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
