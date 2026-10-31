// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'get_me200_response.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$GetMe200Response extends GetMe200Response {
  @override
  final AuthenticatedUser? user;

  factory _$GetMe200Response(
          [void Function(GetMe200ResponseBuilder)? updates]) =>
      (GetMe200ResponseBuilder()..update(updates))._build();

  _$GetMe200Response._({this.user}) : super._();
  @override
  GetMe200Response rebuild(void Function(GetMe200ResponseBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  GetMe200ResponseBuilder toBuilder() =>
      GetMe200ResponseBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is GetMe200Response && user == other.user;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, user.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'GetMe200Response')..add('user', user))
        .toString();
  }
}

class GetMe200ResponseBuilder
    implements Builder<GetMe200Response, GetMe200ResponseBuilder> {
  _$GetMe200Response? _$v;

  AuthenticatedUserBuilder? _user;
  AuthenticatedUserBuilder get user =>
      _$this._user ??= AuthenticatedUserBuilder();
  set user(AuthenticatedUserBuilder? user) => _$this._user = user;

  GetMe200ResponseBuilder() {
    GetMe200Response._defaults(this);
  }

  GetMe200ResponseBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _user = $v.user?.toBuilder();
      _$v = null;
    }
    return this;
  }

  @override
  void replace(GetMe200Response other) {
    _$v = other as _$GetMe200Response;
  }

  @override
  void update(void Function(GetMe200ResponseBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  GetMe200Response build() => _build();

  _$GetMe200Response _build() {
    _$GetMe200Response _$result;
    try {
      _$result = _$v ??
          _$GetMe200Response._(
            user: _user?.build(),
          );
    } catch (_) {
      late String _$failedField;
      try {
        _$failedField = 'user';
        _user?.build();
      } catch (e) {
        throw BuiltValueNestedFieldError(
            r'GetMe200Response', _$failedField, e.toString());
      }
      rethrow;
    }
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
