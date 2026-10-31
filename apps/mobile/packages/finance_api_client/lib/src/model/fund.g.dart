// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'fund.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$Fund extends Fund {
  @override
  final String id;
  @override
  final String ownerId;
  @override
  final String name;
  @override
  final DateTime createdAt;
  @override
  final DateTime updatedAt;
  @override
  final BuiltList<MoneyAmount>? balances;

  factory _$Fund([void Function(FundBuilder)? updates]) =>
      (FundBuilder()..update(updates))._build();

  _$Fund._(
      {required this.id,
      required this.ownerId,
      required this.name,
      required this.createdAt,
      required this.updatedAt,
      this.balances})
      : super._();
  @override
  Fund rebuild(void Function(FundBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  FundBuilder toBuilder() => FundBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is Fund &&
        id == other.id &&
        ownerId == other.ownerId &&
        name == other.name &&
        createdAt == other.createdAt &&
        updatedAt == other.updatedAt &&
        balances == other.balances;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, id.hashCode);
    _$hash = $jc(_$hash, ownerId.hashCode);
    _$hash = $jc(_$hash, name.hashCode);
    _$hash = $jc(_$hash, createdAt.hashCode);
    _$hash = $jc(_$hash, updatedAt.hashCode);
    _$hash = $jc(_$hash, balances.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'Fund')
          ..add('id', id)
          ..add('ownerId', ownerId)
          ..add('name', name)
          ..add('createdAt', createdAt)
          ..add('updatedAt', updatedAt)
          ..add('balances', balances))
        .toString();
  }
}

class FundBuilder implements Builder<Fund, FundBuilder> {
  _$Fund? _$v;

  String? _id;
  String? get id => _$this._id;
  set id(String? id) => _$this._id = id;

  String? _ownerId;
  String? get ownerId => _$this._ownerId;
  set ownerId(String? ownerId) => _$this._ownerId = ownerId;

  String? _name;
  String? get name => _$this._name;
  set name(String? name) => _$this._name = name;

  DateTime? _createdAt;
  DateTime? get createdAt => _$this._createdAt;
  set createdAt(DateTime? createdAt) => _$this._createdAt = createdAt;

  DateTime? _updatedAt;
  DateTime? get updatedAt => _$this._updatedAt;
  set updatedAt(DateTime? updatedAt) => _$this._updatedAt = updatedAt;

  ListBuilder<MoneyAmount>? _balances;
  ListBuilder<MoneyAmount> get balances =>
      _$this._balances ??= ListBuilder<MoneyAmount>();
  set balances(ListBuilder<MoneyAmount>? balances) =>
      _$this._balances = balances;

  FundBuilder() {
    Fund._defaults(this);
  }

  FundBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _id = $v.id;
      _ownerId = $v.ownerId;
      _name = $v.name;
      _createdAt = $v.createdAt;
      _updatedAt = $v.updatedAt;
      _balances = $v.balances?.toBuilder();
      _$v = null;
    }
    return this;
  }

  @override
  void replace(Fund other) {
    _$v = other as _$Fund;
  }

  @override
  void update(void Function(FundBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  Fund build() => _build();

  _$Fund _build() {
    _$Fund _$result;
    try {
      _$result = _$v ??
          _$Fund._(
            id: BuiltValueNullFieldError.checkNotNull(id, r'Fund', 'id'),
            ownerId: BuiltValueNullFieldError.checkNotNull(
                ownerId, r'Fund', 'ownerId'),
            name: BuiltValueNullFieldError.checkNotNull(name, r'Fund', 'name'),
            createdAt: BuiltValueNullFieldError.checkNotNull(
                createdAt, r'Fund', 'createdAt'),
            updatedAt: BuiltValueNullFieldError.checkNotNull(
                updatedAt, r'Fund', 'updatedAt'),
            balances: _balances?.build(),
          );
    } catch (_) {
      late String _$failedField;
      try {
        _$failedField = 'balances';
        _balances?.build();
      } catch (e) {
        throw BuiltValueNestedFieldError(r'Fund', _$failedField, e.toString());
      }
      rethrow;
    }
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
