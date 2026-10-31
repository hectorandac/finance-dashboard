// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'category.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$Category extends Category {
  @override
  final String id;
  @override
  final String ownerId;
  @override
  final String name;
  @override
  final String? color;
  @override
  final MoneyAmount? monthlyBudgetTarget;
  @override
  final bool active;
  @override
  final DateTime createdAt;
  @override
  final DateTime updatedAt;

  factory _$Category([void Function(CategoryBuilder)? updates]) =>
      (CategoryBuilder()..update(updates))._build();

  _$Category._(
      {required this.id,
      required this.ownerId,
      required this.name,
      this.color,
      this.monthlyBudgetTarget,
      required this.active,
      required this.createdAt,
      required this.updatedAt})
      : super._();
  @override
  Category rebuild(void Function(CategoryBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  CategoryBuilder toBuilder() => CategoryBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is Category &&
        id == other.id &&
        ownerId == other.ownerId &&
        name == other.name &&
        color == other.color &&
        monthlyBudgetTarget == other.monthlyBudgetTarget &&
        active == other.active &&
        createdAt == other.createdAt &&
        updatedAt == other.updatedAt;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, id.hashCode);
    _$hash = $jc(_$hash, ownerId.hashCode);
    _$hash = $jc(_$hash, name.hashCode);
    _$hash = $jc(_$hash, color.hashCode);
    _$hash = $jc(_$hash, monthlyBudgetTarget.hashCode);
    _$hash = $jc(_$hash, active.hashCode);
    _$hash = $jc(_$hash, createdAt.hashCode);
    _$hash = $jc(_$hash, updatedAt.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'Category')
          ..add('id', id)
          ..add('ownerId', ownerId)
          ..add('name', name)
          ..add('color', color)
          ..add('monthlyBudgetTarget', monthlyBudgetTarget)
          ..add('active', active)
          ..add('createdAt', createdAt)
          ..add('updatedAt', updatedAt))
        .toString();
  }
}

class CategoryBuilder implements Builder<Category, CategoryBuilder> {
  _$Category? _$v;

  String? _id;
  String? get id => _$this._id;
  set id(String? id) => _$this._id = id;

  String? _ownerId;
  String? get ownerId => _$this._ownerId;
  set ownerId(String? ownerId) => _$this._ownerId = ownerId;

  String? _name;
  String? get name => _$this._name;
  set name(String? name) => _$this._name = name;

  String? _color;
  String? get color => _$this._color;
  set color(String? color) => _$this._color = color;

  MoneyAmountBuilder? _monthlyBudgetTarget;
  MoneyAmountBuilder get monthlyBudgetTarget =>
      _$this._monthlyBudgetTarget ??= MoneyAmountBuilder();
  set monthlyBudgetTarget(MoneyAmountBuilder? monthlyBudgetTarget) =>
      _$this._monthlyBudgetTarget = monthlyBudgetTarget;

  bool? _active;
  bool? get active => _$this._active;
  set active(bool? active) => _$this._active = active;

  DateTime? _createdAt;
  DateTime? get createdAt => _$this._createdAt;
  set createdAt(DateTime? createdAt) => _$this._createdAt = createdAt;

  DateTime? _updatedAt;
  DateTime? get updatedAt => _$this._updatedAt;
  set updatedAt(DateTime? updatedAt) => _$this._updatedAt = updatedAt;

  CategoryBuilder() {
    Category._defaults(this);
  }

  CategoryBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _id = $v.id;
      _ownerId = $v.ownerId;
      _name = $v.name;
      _color = $v.color;
      _monthlyBudgetTarget = $v.monthlyBudgetTarget?.toBuilder();
      _active = $v.active;
      _createdAt = $v.createdAt;
      _updatedAt = $v.updatedAt;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(Category other) {
    _$v = other as _$Category;
  }

  @override
  void update(void Function(CategoryBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  Category build() => _build();

  _$Category _build() {
    _$Category _$result;
    try {
      _$result = _$v ??
          _$Category._(
            id: BuiltValueNullFieldError.checkNotNull(id, r'Category', 'id'),
            ownerId: BuiltValueNullFieldError.checkNotNull(
                ownerId, r'Category', 'ownerId'),
            name: BuiltValueNullFieldError.checkNotNull(
                name, r'Category', 'name'),
            color: color,
            monthlyBudgetTarget: _monthlyBudgetTarget?.build(),
            active: BuiltValueNullFieldError.checkNotNull(
                active, r'Category', 'active'),
            createdAt: BuiltValueNullFieldError.checkNotNull(
                createdAt, r'Category', 'createdAt'),
            updatedAt: BuiltValueNullFieldError.checkNotNull(
                updatedAt, r'Category', 'updatedAt'),
          );
    } catch (_) {
      late String _$failedField;
      try {
        _$failedField = 'monthlyBudgetTarget';
        _monthlyBudgetTarget?.build();
      } catch (e) {
        throw BuiltValueNestedFieldError(
            r'Category', _$failedField, e.toString());
      }
      rethrow;
    }
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
