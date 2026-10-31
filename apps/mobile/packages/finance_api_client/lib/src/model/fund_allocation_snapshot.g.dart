// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'fund_allocation_snapshot.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$FundAllocationSnapshot extends FundAllocationSnapshot {
  @override
  final String fundId;
  @override
  final String fundNameAtClose;
  @override
  final String categoryId;
  @override
  final num sharePercent;
  @override
  final MoneyAmount allocatedAmount;

  factory _$FundAllocationSnapshot(
          [void Function(FundAllocationSnapshotBuilder)? updates]) =>
      (FundAllocationSnapshotBuilder()..update(updates))._build();

  _$FundAllocationSnapshot._(
      {required this.fundId,
      required this.fundNameAtClose,
      required this.categoryId,
      required this.sharePercent,
      required this.allocatedAmount})
      : super._();
  @override
  FundAllocationSnapshot rebuild(
          void Function(FundAllocationSnapshotBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  FundAllocationSnapshotBuilder toBuilder() =>
      FundAllocationSnapshotBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is FundAllocationSnapshot &&
        fundId == other.fundId &&
        fundNameAtClose == other.fundNameAtClose &&
        categoryId == other.categoryId &&
        sharePercent == other.sharePercent &&
        allocatedAmount == other.allocatedAmount;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, fundId.hashCode);
    _$hash = $jc(_$hash, fundNameAtClose.hashCode);
    _$hash = $jc(_$hash, categoryId.hashCode);
    _$hash = $jc(_$hash, sharePercent.hashCode);
    _$hash = $jc(_$hash, allocatedAmount.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'FundAllocationSnapshot')
          ..add('fundId', fundId)
          ..add('fundNameAtClose', fundNameAtClose)
          ..add('categoryId', categoryId)
          ..add('sharePercent', sharePercent)
          ..add('allocatedAmount', allocatedAmount))
        .toString();
  }
}

class FundAllocationSnapshotBuilder
    implements Builder<FundAllocationSnapshot, FundAllocationSnapshotBuilder> {
  _$FundAllocationSnapshot? _$v;

  String? _fundId;
  String? get fundId => _$this._fundId;
  set fundId(String? fundId) => _$this._fundId = fundId;

  String? _fundNameAtClose;
  String? get fundNameAtClose => _$this._fundNameAtClose;
  set fundNameAtClose(String? fundNameAtClose) =>
      _$this._fundNameAtClose = fundNameAtClose;

  String? _categoryId;
  String? get categoryId => _$this._categoryId;
  set categoryId(String? categoryId) => _$this._categoryId = categoryId;

  num? _sharePercent;
  num? get sharePercent => _$this._sharePercent;
  set sharePercent(num? sharePercent) => _$this._sharePercent = sharePercent;

  MoneyAmountBuilder? _allocatedAmount;
  MoneyAmountBuilder get allocatedAmount =>
      _$this._allocatedAmount ??= MoneyAmountBuilder();
  set allocatedAmount(MoneyAmountBuilder? allocatedAmount) =>
      _$this._allocatedAmount = allocatedAmount;

  FundAllocationSnapshotBuilder() {
    FundAllocationSnapshot._defaults(this);
  }

  FundAllocationSnapshotBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _fundId = $v.fundId;
      _fundNameAtClose = $v.fundNameAtClose;
      _categoryId = $v.categoryId;
      _sharePercent = $v.sharePercent;
      _allocatedAmount = $v.allocatedAmount.toBuilder();
      _$v = null;
    }
    return this;
  }

  @override
  void replace(FundAllocationSnapshot other) {
    _$v = other as _$FundAllocationSnapshot;
  }

  @override
  void update(void Function(FundAllocationSnapshotBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  FundAllocationSnapshot build() => _build();

  _$FundAllocationSnapshot _build() {
    _$FundAllocationSnapshot _$result;
    try {
      _$result = _$v ??
          _$FundAllocationSnapshot._(
            fundId: BuiltValueNullFieldError.checkNotNull(
                fundId, r'FundAllocationSnapshot', 'fundId'),
            fundNameAtClose: BuiltValueNullFieldError.checkNotNull(
                fundNameAtClose, r'FundAllocationSnapshot', 'fundNameAtClose'),
            categoryId: BuiltValueNullFieldError.checkNotNull(
                categoryId, r'FundAllocationSnapshot', 'categoryId'),
            sharePercent: BuiltValueNullFieldError.checkNotNull(
                sharePercent, r'FundAllocationSnapshot', 'sharePercent'),
            allocatedAmount: allocatedAmount.build(),
          );
    } catch (_) {
      late String _$failedField;
      try {
        _$failedField = 'allocatedAmount';
        allocatedAmount.build();
      } catch (e) {
        throw BuiltValueNestedFieldError(
            r'FundAllocationSnapshot', _$failedField, e.toString());
      }
      rethrow;
    }
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
