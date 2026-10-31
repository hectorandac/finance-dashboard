// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'sync_local_expenses200_response.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$SyncLocalExpenses200Response extends SyncLocalExpenses200Response {
  @override
  final LocalExpenseSyncDraft draft;

  factory _$SyncLocalExpenses200Response(
          [void Function(SyncLocalExpenses200ResponseBuilder)? updates]) =>
      (SyncLocalExpenses200ResponseBuilder()..update(updates))._build();

  _$SyncLocalExpenses200Response._({required this.draft}) : super._();
  @override
  SyncLocalExpenses200Response rebuild(
          void Function(SyncLocalExpenses200ResponseBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  SyncLocalExpenses200ResponseBuilder toBuilder() =>
      SyncLocalExpenses200ResponseBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is SyncLocalExpenses200Response && draft == other.draft;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, draft.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'SyncLocalExpenses200Response')
          ..add('draft', draft))
        .toString();
  }
}

class SyncLocalExpenses200ResponseBuilder
    implements
        Builder<SyncLocalExpenses200Response,
            SyncLocalExpenses200ResponseBuilder> {
  _$SyncLocalExpenses200Response? _$v;

  LocalExpenseSyncDraftBuilder? _draft;
  LocalExpenseSyncDraftBuilder get draft =>
      _$this._draft ??= LocalExpenseSyncDraftBuilder();
  set draft(LocalExpenseSyncDraftBuilder? draft) => _$this._draft = draft;

  SyncLocalExpenses200ResponseBuilder() {
    SyncLocalExpenses200Response._defaults(this);
  }

  SyncLocalExpenses200ResponseBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _draft = $v.draft.toBuilder();
      _$v = null;
    }
    return this;
  }

  @override
  void replace(SyncLocalExpenses200Response other) {
    _$v = other as _$SyncLocalExpenses200Response;
  }

  @override
  void update(void Function(SyncLocalExpenses200ResponseBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  SyncLocalExpenses200Response build() => _build();

  _$SyncLocalExpenses200Response _build() {
    _$SyncLocalExpenses200Response _$result;
    try {
      _$result = _$v ??
          _$SyncLocalExpenses200Response._(
            draft: draft.build(),
          );
    } catch (_) {
      late String _$failedField;
      try {
        _$failedField = 'draft';
        draft.build();
      } catch (e) {
        throw BuiltValueNestedFieldError(
            r'SyncLocalExpenses200Response', _$failedField, e.toString());
      }
      rethrow;
    }
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
