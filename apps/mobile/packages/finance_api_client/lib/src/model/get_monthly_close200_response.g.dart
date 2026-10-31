// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'get_monthly_close200_response.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$GetMonthlyClose200Response extends GetMonthlyClose200Response {
  @override
  final MonthlyClose? monthlyClose;

  factory _$GetMonthlyClose200Response(
          [void Function(GetMonthlyClose200ResponseBuilder)? updates]) =>
      (GetMonthlyClose200ResponseBuilder()..update(updates))._build();

  _$GetMonthlyClose200Response._({this.monthlyClose}) : super._();
  @override
  GetMonthlyClose200Response rebuild(
          void Function(GetMonthlyClose200ResponseBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  GetMonthlyClose200ResponseBuilder toBuilder() =>
      GetMonthlyClose200ResponseBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is GetMonthlyClose200Response &&
        monthlyClose == other.monthlyClose;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, monthlyClose.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'GetMonthlyClose200Response')
          ..add('monthlyClose', monthlyClose))
        .toString();
  }
}

class GetMonthlyClose200ResponseBuilder
    implements
        Builder<GetMonthlyClose200Response, GetMonthlyClose200ResponseBuilder> {
  _$GetMonthlyClose200Response? _$v;

  MonthlyCloseBuilder? _monthlyClose;
  MonthlyCloseBuilder get monthlyClose =>
      _$this._monthlyClose ??= MonthlyCloseBuilder();
  set monthlyClose(MonthlyCloseBuilder? monthlyClose) =>
      _$this._monthlyClose = monthlyClose;

  GetMonthlyClose200ResponseBuilder() {
    GetMonthlyClose200Response._defaults(this);
  }

  GetMonthlyClose200ResponseBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _monthlyClose = $v.monthlyClose?.toBuilder();
      _$v = null;
    }
    return this;
  }

  @override
  void replace(GetMonthlyClose200Response other) {
    _$v = other as _$GetMonthlyClose200Response;
  }

  @override
  void update(void Function(GetMonthlyClose200ResponseBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  GetMonthlyClose200Response build() => _build();

  _$GetMonthlyClose200Response _build() {
    _$GetMonthlyClose200Response _$result;
    try {
      _$result = _$v ??
          _$GetMonthlyClose200Response._(
            monthlyClose: _monthlyClose?.build(),
          );
    } catch (_) {
      late String _$failedField;
      try {
        _$failedField = 'monthlyClose';
        _monthlyClose?.build();
      } catch (e) {
        throw BuiltValueNestedFieldError(
            r'GetMonthlyClose200Response', _$failedField, e.toString());
      }
      rethrow;
    }
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
