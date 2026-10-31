// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'get_local_expense_sync200_response.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$GetLocalExpenseSync200Response extends GetLocalExpenseSync200Response {
  @override
  final LocalExpenseSyncDraft? draft;

  factory _$GetLocalExpenseSync200Response(
          [void Function(GetLocalExpenseSync200ResponseBuilder)? updates]) =>
      (GetLocalExpenseSync200ResponseBuilder()..update(updates))._build();

  _$GetLocalExpenseSync200Response._({this.draft}) : super._();
  @override
  GetLocalExpenseSync200Response rebuild(
          void Function(GetLocalExpenseSync200ResponseBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  GetLocalExpenseSync200ResponseBuilder toBuilder() =>
      GetLocalExpenseSync200ResponseBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is GetLocalExpenseSync200Response && draft == other.draft;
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
    return (newBuiltValueToStringHelper(r'GetLocalExpenseSync200Response')
          ..add('draft', draft))
        .toString();
  }
}

class GetLocalExpenseSync200ResponseBuilder
    implements
        Builder<GetLocalExpenseSync200Response,
            GetLocalExpenseSync200ResponseBuilder> {
  _$GetLocalExpenseSync200Response? _$v;

  LocalExpenseSyncDraftBuilder? _draft;
  LocalExpenseSyncDraftBuilder get draft =>
      _$this._draft ??= LocalExpenseSyncDraftBuilder();
  set draft(LocalExpenseSyncDraftBuilder? draft) => _$this._draft = draft;

  GetLocalExpenseSync200ResponseBuilder() {
    GetLocalExpenseSync200Response._defaults(this);
  }

  GetLocalExpenseSync200ResponseBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _draft = $v.draft?.toBuilder();
      _$v = null;
    }
    return this;
  }

  @override
  void replace(GetLocalExpenseSync200Response other) {
    _$v = other as _$GetLocalExpenseSync200Response;
  }

  @override
  void update(void Function(GetLocalExpenseSync200ResponseBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  GetLocalExpenseSync200Response build() => _build();

  _$GetLocalExpenseSync200Response _build() {
    _$GetLocalExpenseSync200Response _$result;
    try {
      _$result = _$v ??
          _$GetLocalExpenseSync200Response._(
            draft: _draft?.build(),
          );
    } catch (_) {
      late String _$failedField;
      try {
        _$failedField = 'draft';
        _draft?.build();
      } catch (e) {
        throw BuiltValueNestedFieldError(
            r'GetLocalExpenseSync200Response', _$failedField, e.toString());
      }
      rethrow;
    }
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
