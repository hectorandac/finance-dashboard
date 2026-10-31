// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'currency_breakdown_row.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$CurrencyBreakdownRow extends CurrencyBreakdownRow {
  @override
  final String currency;
  @override
  final num funds;
  @override
  final num investments;
  @override
  final num atRisk;

  factory _$CurrencyBreakdownRow(
          [void Function(CurrencyBreakdownRowBuilder)? updates]) =>
      (CurrencyBreakdownRowBuilder()..update(updates))._build();

  _$CurrencyBreakdownRow._(
      {required this.currency,
      required this.funds,
      required this.investments,
      required this.atRisk})
      : super._();
  @override
  CurrencyBreakdownRow rebuild(
          void Function(CurrencyBreakdownRowBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  CurrencyBreakdownRowBuilder toBuilder() =>
      CurrencyBreakdownRowBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is CurrencyBreakdownRow &&
        currency == other.currency &&
        funds == other.funds &&
        investments == other.investments &&
        atRisk == other.atRisk;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, currency.hashCode);
    _$hash = $jc(_$hash, funds.hashCode);
    _$hash = $jc(_$hash, investments.hashCode);
    _$hash = $jc(_$hash, atRisk.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'CurrencyBreakdownRow')
          ..add('currency', currency)
          ..add('funds', funds)
          ..add('investments', investments)
          ..add('atRisk', atRisk))
        .toString();
  }
}

class CurrencyBreakdownRowBuilder
    implements Builder<CurrencyBreakdownRow, CurrencyBreakdownRowBuilder> {
  _$CurrencyBreakdownRow? _$v;

  String? _currency;
  String? get currency => _$this._currency;
  set currency(String? currency) => _$this._currency = currency;

  num? _funds;
  num? get funds => _$this._funds;
  set funds(num? funds) => _$this._funds = funds;

  num? _investments;
  num? get investments => _$this._investments;
  set investments(num? investments) => _$this._investments = investments;

  num? _atRisk;
  num? get atRisk => _$this._atRisk;
  set atRisk(num? atRisk) => _$this._atRisk = atRisk;

  CurrencyBreakdownRowBuilder() {
    CurrencyBreakdownRow._defaults(this);
  }

  CurrencyBreakdownRowBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _currency = $v.currency;
      _funds = $v.funds;
      _investments = $v.investments;
      _atRisk = $v.atRisk;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(CurrencyBreakdownRow other) {
    _$v = other as _$CurrencyBreakdownRow;
  }

  @override
  void update(void Function(CurrencyBreakdownRowBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  CurrencyBreakdownRow build() => _build();

  _$CurrencyBreakdownRow _build() {
    final _$result = _$v ??
        _$CurrencyBreakdownRow._(
          currency: BuiltValueNullFieldError.checkNotNull(
              currency, r'CurrencyBreakdownRow', 'currency'),
          funds: BuiltValueNullFieldError.checkNotNull(
              funds, r'CurrencyBreakdownRow', 'funds'),
          investments: BuiltValueNullFieldError.checkNotNull(
              investments, r'CurrencyBreakdownRow', 'investments'),
          atRisk: BuiltValueNullFieldError.checkNotNull(
              atRisk, r'CurrencyBreakdownRow', 'atRisk'),
        );
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
