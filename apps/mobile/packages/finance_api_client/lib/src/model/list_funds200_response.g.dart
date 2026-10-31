// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'list_funds200_response.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$ListFunds200Response extends ListFunds200Response {
  @override
  final BuiltList<Fund>? funds;

  factory _$ListFunds200Response(
          [void Function(ListFunds200ResponseBuilder)? updates]) =>
      (ListFunds200ResponseBuilder()..update(updates))._build();

  _$ListFunds200Response._({this.funds}) : super._();
  @override
  ListFunds200Response rebuild(
          void Function(ListFunds200ResponseBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  ListFunds200ResponseBuilder toBuilder() =>
      ListFunds200ResponseBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is ListFunds200Response && funds == other.funds;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, funds.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'ListFunds200Response')
          ..add('funds', funds))
        .toString();
  }
}

class ListFunds200ResponseBuilder
    implements Builder<ListFunds200Response, ListFunds200ResponseBuilder> {
  _$ListFunds200Response? _$v;

  ListBuilder<Fund>? _funds;
  ListBuilder<Fund> get funds => _$this._funds ??= ListBuilder<Fund>();
  set funds(ListBuilder<Fund>? funds) => _$this._funds = funds;

  ListFunds200ResponseBuilder() {
    ListFunds200Response._defaults(this);
  }

  ListFunds200ResponseBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _funds = $v.funds?.toBuilder();
      _$v = null;
    }
    return this;
  }

  @override
  void replace(ListFunds200Response other) {
    _$v = other as _$ListFunds200Response;
  }

  @override
  void update(void Function(ListFunds200ResponseBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  ListFunds200Response build() => _build();

  _$ListFunds200Response _build() {
    _$ListFunds200Response _$result;
    try {
      _$result = _$v ??
          _$ListFunds200Response._(
            funds: _funds?.build(),
          );
    } catch (_) {
      late String _$failedField;
      try {
        _$failedField = 'funds';
        _funds?.build();
      } catch (e) {
        throw BuiltValueNestedFieldError(
            r'ListFunds200Response', _$failedField, e.toString());
      }
      rethrow;
    }
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
