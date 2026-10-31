// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'local_expense_sync_draft.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$LocalExpenseSyncDraft extends LocalExpenseSyncDraft {
  @override
  final String id;
  @override
  final String ownerId;
  @override
  final String month;
  @override
  final BuiltList<LocalExpenseSyncCategoryEntry> categoryEntries;
  @override
  final DateTime syncedAt;

  factory _$LocalExpenseSyncDraft(
          [void Function(LocalExpenseSyncDraftBuilder)? updates]) =>
      (LocalExpenseSyncDraftBuilder()..update(updates))._build();

  _$LocalExpenseSyncDraft._(
      {required this.id,
      required this.ownerId,
      required this.month,
      required this.categoryEntries,
      required this.syncedAt})
      : super._();
  @override
  LocalExpenseSyncDraft rebuild(
          void Function(LocalExpenseSyncDraftBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  LocalExpenseSyncDraftBuilder toBuilder() =>
      LocalExpenseSyncDraftBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is LocalExpenseSyncDraft &&
        id == other.id &&
        ownerId == other.ownerId &&
        month == other.month &&
        categoryEntries == other.categoryEntries &&
        syncedAt == other.syncedAt;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, id.hashCode);
    _$hash = $jc(_$hash, ownerId.hashCode);
    _$hash = $jc(_$hash, month.hashCode);
    _$hash = $jc(_$hash, categoryEntries.hashCode);
    _$hash = $jc(_$hash, syncedAt.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'LocalExpenseSyncDraft')
          ..add('id', id)
          ..add('ownerId', ownerId)
          ..add('month', month)
          ..add('categoryEntries', categoryEntries)
          ..add('syncedAt', syncedAt))
        .toString();
  }
}

class LocalExpenseSyncDraftBuilder
    implements Builder<LocalExpenseSyncDraft, LocalExpenseSyncDraftBuilder> {
  _$LocalExpenseSyncDraft? _$v;

  String? _id;
  String? get id => _$this._id;
  set id(String? id) => _$this._id = id;

  String? _ownerId;
  String? get ownerId => _$this._ownerId;
  set ownerId(String? ownerId) => _$this._ownerId = ownerId;

  String? _month;
  String? get month => _$this._month;
  set month(String? month) => _$this._month = month;

  ListBuilder<LocalExpenseSyncCategoryEntry>? _categoryEntries;
  ListBuilder<LocalExpenseSyncCategoryEntry> get categoryEntries =>
      _$this._categoryEntries ??= ListBuilder<LocalExpenseSyncCategoryEntry>();
  set categoryEntries(
          ListBuilder<LocalExpenseSyncCategoryEntry>? categoryEntries) =>
      _$this._categoryEntries = categoryEntries;

  DateTime? _syncedAt;
  DateTime? get syncedAt => _$this._syncedAt;
  set syncedAt(DateTime? syncedAt) => _$this._syncedAt = syncedAt;

  LocalExpenseSyncDraftBuilder() {
    LocalExpenseSyncDraft._defaults(this);
  }

  LocalExpenseSyncDraftBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _id = $v.id;
      _ownerId = $v.ownerId;
      _month = $v.month;
      _categoryEntries = $v.categoryEntries.toBuilder();
      _syncedAt = $v.syncedAt;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(LocalExpenseSyncDraft other) {
    _$v = other as _$LocalExpenseSyncDraft;
  }

  @override
  void update(void Function(LocalExpenseSyncDraftBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  LocalExpenseSyncDraft build() => _build();

  _$LocalExpenseSyncDraft _build() {
    _$LocalExpenseSyncDraft _$result;
    try {
      _$result = _$v ??
          _$LocalExpenseSyncDraft._(
            id: BuiltValueNullFieldError.checkNotNull(
                id, r'LocalExpenseSyncDraft', 'id'),
            ownerId: BuiltValueNullFieldError.checkNotNull(
                ownerId, r'LocalExpenseSyncDraft', 'ownerId'),
            month: BuiltValueNullFieldError.checkNotNull(
                month, r'LocalExpenseSyncDraft', 'month'),
            categoryEntries: categoryEntries.build(),
            syncedAt: BuiltValueNullFieldError.checkNotNull(
                syncedAt, r'LocalExpenseSyncDraft', 'syncedAt'),
          );
    } catch (_) {
      late String _$failedField;
      try {
        _$failedField = 'categoryEntries';
        categoryEntries.build();
      } catch (e) {
        throw BuiltValueNestedFieldError(
            r'LocalExpenseSyncDraft', _$failedField, e.toString());
      }
      rethrow;
    }
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
