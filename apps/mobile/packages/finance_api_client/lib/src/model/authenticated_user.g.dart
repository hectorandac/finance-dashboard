// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'authenticated_user.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$AuthenticatedUser extends AuthenticatedUser {
  @override
  final String id;
  @override
  final String username;

  factory _$AuthenticatedUser(
          [void Function(AuthenticatedUserBuilder)? updates]) =>
      (AuthenticatedUserBuilder()..update(updates))._build();

  _$AuthenticatedUser._({required this.id, required this.username}) : super._();
  @override
  AuthenticatedUser rebuild(void Function(AuthenticatedUserBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  AuthenticatedUserBuilder toBuilder() =>
      AuthenticatedUserBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is AuthenticatedUser &&
        id == other.id &&
        username == other.username;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, id.hashCode);
    _$hash = $jc(_$hash, username.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'AuthenticatedUser')
          ..add('id', id)
          ..add('username', username))
        .toString();
  }
}

class AuthenticatedUserBuilder
    implements Builder<AuthenticatedUser, AuthenticatedUserBuilder> {
  _$AuthenticatedUser? _$v;

  String? _id;
  String? get id => _$this._id;
  set id(String? id) => _$this._id = id;

  String? _username;
  String? get username => _$this._username;
  set username(String? username) => _$this._username = username;

  AuthenticatedUserBuilder() {
    AuthenticatedUser._defaults(this);
  }

  AuthenticatedUserBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _id = $v.id;
      _username = $v.username;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(AuthenticatedUser other) {
    _$v = other as _$AuthenticatedUser;
  }

  @override
  void update(void Function(AuthenticatedUserBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  AuthenticatedUser build() => _build();

  _$AuthenticatedUser _build() {
    final _$result = _$v ??
        _$AuthenticatedUser._(
          id: BuiltValueNullFieldError.checkNotNull(
              id, r'AuthenticatedUser', 'id'),
          username: BuiltValueNullFieldError.checkNotNull(
              username, r'AuthenticatedUser', 'username'),
        );
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
