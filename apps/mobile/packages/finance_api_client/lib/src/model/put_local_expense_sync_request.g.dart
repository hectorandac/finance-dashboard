// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'put_local_expense_sync_request.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$PutLocalExpenseSyncRequest extends PutLocalExpenseSyncRequest {
  @override
  final BuiltList<LocalExpenseSyncCategoryEntry> categoryEntries;

  factory _$PutLocalExpenseSyncRequest(
          [void Function(PutLocalExpenseSyncRequestBuilder)? updates]) =>
      (PutLocalExpenseSyncRequestBuilder()..update(updates))._build();

  _$PutLocalExpenseSyncRequest._({required this.categoryEntries}) : super._();
  @override
  PutLocalExpenseSyncRequest rebuild(
          void Function(PutLocalExpenseSyncRequestBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  PutLocalExpenseSyncRequestBuilder toBuilder() =>
      PutLocalExpenseSyncRequestBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is PutLocalExpenseSyncRequest &&
        categoryEntries == other.categoryEntries;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, categoryEntries.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'PutLocalExpenseSyncRequest')
          ..add('categoryEntries', categoryEntries))
        .toString();
  }
}

class PutLocalExpenseSyncRequestBuilder
    implements
        Builder<PutLocalExpenseSyncRequest, PutLocalExpenseSyncRequestBuilder> {
  _$PutLocalExpenseSyncRequest? _$v;

  ListBuilder<LocalExpenseSyncCategoryEntry>? _categoryEntries;
  ListBuilder<LocalExpenseSyncCategoryEntry> get categoryEntries =>
      _$this._categoryEntries ??= ListBuilder<LocalExpenseSyncCategoryEntry>();
  set categoryEntries(
          ListBuilder<LocalExpenseSyncCategoryEntry>? categoryEntries) =>
      _$this._categoryEntries = categoryEntries;

  PutLocalExpenseSyncRequestBuilder() {
    PutLocalExpenseSyncRequest._defaults(this);
  }

  PutLocalExpenseSyncRequestBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _categoryEntries = $v.categoryEntries.toBuilder();
      _$v = null;
    }
    return this;
  }

  @override
  void replace(PutLocalExpenseSyncRequest other) {
    _$v = other as _$PutLocalExpenseSyncRequest;
  }

  @override
  void update(void Function(PutLocalExpenseSyncRequestBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  PutLocalExpenseSyncRequest build() => _build();

  _$PutLocalExpenseSyncRequest _build() {
    _$PutLocalExpenseSyncRequest _$result;
    try {
      _$result = _$v ??
          _$PutLocalExpenseSyncRequest._(
            categoryEntries: categoryEntries.build(),
          );
    } catch (_) {
      late String _$failedField;
      try {
        _$failedField = 'categoryEntries';
        categoryEntries.build();
      } catch (e) {
        throw BuiltValueNestedFieldError(
            r'PutLocalExpenseSyncRequest', _$failedField, e.toString());
      }
      rethrow;
    }
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
