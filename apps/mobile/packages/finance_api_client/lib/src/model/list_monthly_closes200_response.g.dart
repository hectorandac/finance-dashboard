// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'list_monthly_closes200_response.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$ListMonthlyCloses200Response extends ListMonthlyCloses200Response {
  @override
  final BuiltList<MonthlyClose>? monthlyCloses;

  factory _$ListMonthlyCloses200Response(
          [void Function(ListMonthlyCloses200ResponseBuilder)? updates]) =>
      (ListMonthlyCloses200ResponseBuilder()..update(updates))._build();

  _$ListMonthlyCloses200Response._({this.monthlyCloses}) : super._();
  @override
  ListMonthlyCloses200Response rebuild(
          void Function(ListMonthlyCloses200ResponseBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  ListMonthlyCloses200ResponseBuilder toBuilder() =>
      ListMonthlyCloses200ResponseBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is ListMonthlyCloses200Response &&
        monthlyCloses == other.monthlyCloses;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, monthlyCloses.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'ListMonthlyCloses200Response')
          ..add('monthlyCloses', monthlyCloses))
        .toString();
  }
}

class ListMonthlyCloses200ResponseBuilder
    implements
        Builder<ListMonthlyCloses200Response,
            ListMonthlyCloses200ResponseBuilder> {
  _$ListMonthlyCloses200Response? _$v;

  ListBuilder<MonthlyClose>? _monthlyCloses;
  ListBuilder<MonthlyClose> get monthlyCloses =>
      _$this._monthlyCloses ??= ListBuilder<MonthlyClose>();
  set monthlyCloses(ListBuilder<MonthlyClose>? monthlyCloses) =>
      _$this._monthlyCloses = monthlyCloses;

  ListMonthlyCloses200ResponseBuilder() {
    ListMonthlyCloses200Response._defaults(this);
  }

  ListMonthlyCloses200ResponseBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _monthlyCloses = $v.monthlyCloses?.toBuilder();
      _$v = null;
    }
    return this;
  }

  @override
  void replace(ListMonthlyCloses200Response other) {
    _$v = other as _$ListMonthlyCloses200Response;
  }

  @override
  void update(void Function(ListMonthlyCloses200ResponseBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  ListMonthlyCloses200Response build() => _build();

  _$ListMonthlyCloses200Response _build() {
    _$ListMonthlyCloses200Response _$result;
    try {
      _$result = _$v ??
          _$ListMonthlyCloses200Response._(
            monthlyCloses: _monthlyCloses?.build(),
          );
    } catch (_) {
      late String _$failedField;
      try {
        _$failedField = 'monthlyCloses';
        _monthlyCloses?.build();
      } catch (e) {
        throw BuiltValueNestedFieldError(
            r'ListMonthlyCloses200Response', _$failedField, e.toString());
      }
      rethrow;
    }
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
