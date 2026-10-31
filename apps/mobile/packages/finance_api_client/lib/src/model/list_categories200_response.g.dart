// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'list_categories200_response.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$ListCategories200Response extends ListCategories200Response {
  @override
  final BuiltList<Category>? categories;

  factory _$ListCategories200Response(
          [void Function(ListCategories200ResponseBuilder)? updates]) =>
      (ListCategories200ResponseBuilder()..update(updates))._build();

  _$ListCategories200Response._({this.categories}) : super._();
  @override
  ListCategories200Response rebuild(
          void Function(ListCategories200ResponseBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  ListCategories200ResponseBuilder toBuilder() =>
      ListCategories200ResponseBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is ListCategories200Response && categories == other.categories;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, categories.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'ListCategories200Response')
          ..add('categories', categories))
        .toString();
  }
}

class ListCategories200ResponseBuilder
    implements
        Builder<ListCategories200Response, ListCategories200ResponseBuilder> {
  _$ListCategories200Response? _$v;

  ListBuilder<Category>? _categories;
  ListBuilder<Category> get categories =>
      _$this._categories ??= ListBuilder<Category>();
  set categories(ListBuilder<Category>? categories) =>
      _$this._categories = categories;

  ListCategories200ResponseBuilder() {
    ListCategories200Response._defaults(this);
  }

  ListCategories200ResponseBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _categories = $v.categories?.toBuilder();
      _$v = null;
    }
    return this;
  }

  @override
  void replace(ListCategories200Response other) {
    _$v = other as _$ListCategories200Response;
  }

  @override
  void update(void Function(ListCategories200ResponseBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  ListCategories200Response build() => _build();

  _$ListCategories200Response _build() {
    _$ListCategories200Response _$result;
    try {
      _$result = _$v ??
          _$ListCategories200Response._(
            categories: _categories?.build(),
          );
    } catch (_) {
      late String _$failedField;
      try {
        _$failedField = 'categories';
        _categories?.build();
      } catch (e) {
        throw BuiltValueNestedFieldError(
            r'ListCategories200Response', _$failedField, e.toString());
      }
      rethrow;
    }
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
