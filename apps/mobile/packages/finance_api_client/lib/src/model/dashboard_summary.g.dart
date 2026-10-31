// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'dashboard_summary.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$DashboardSummary extends DashboardSummary {
  @override
  final String referenceCurrency;
  @override
  final MoneyAmount fundsTotal;
  @override
  final MoneyAmount investmentsTotal;
  @override
  final MoneyAmount atRiskTotal;
  @override
  final BuiltList<CurrencyBreakdownRow> breakdown;

  factory _$DashboardSummary(
          [void Function(DashboardSummaryBuilder)? updates]) =>
      (DashboardSummaryBuilder()..update(updates))._build();

  _$DashboardSummary._(
      {required this.referenceCurrency,
      required this.fundsTotal,
      required this.investmentsTotal,
      required this.atRiskTotal,
      required this.breakdown})
      : super._();
  @override
  DashboardSummary rebuild(void Function(DashboardSummaryBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  DashboardSummaryBuilder toBuilder() =>
      DashboardSummaryBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is DashboardSummary &&
        referenceCurrency == other.referenceCurrency &&
        fundsTotal == other.fundsTotal &&
        investmentsTotal == other.investmentsTotal &&
        atRiskTotal == other.atRiskTotal &&
        breakdown == other.breakdown;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, referenceCurrency.hashCode);
    _$hash = $jc(_$hash, fundsTotal.hashCode);
    _$hash = $jc(_$hash, investmentsTotal.hashCode);
    _$hash = $jc(_$hash, atRiskTotal.hashCode);
    _$hash = $jc(_$hash, breakdown.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'DashboardSummary')
          ..add('referenceCurrency', referenceCurrency)
          ..add('fundsTotal', fundsTotal)
          ..add('investmentsTotal', investmentsTotal)
          ..add('atRiskTotal', atRiskTotal)
          ..add('breakdown', breakdown))
        .toString();
  }
}

class DashboardSummaryBuilder
    implements Builder<DashboardSummary, DashboardSummaryBuilder> {
  _$DashboardSummary? _$v;

  String? _referenceCurrency;
  String? get referenceCurrency => _$this._referenceCurrency;
  set referenceCurrency(String? referenceCurrency) =>
      _$this._referenceCurrency = referenceCurrency;

  MoneyAmountBuilder? _fundsTotal;
  MoneyAmountBuilder get fundsTotal =>
      _$this._fundsTotal ??= MoneyAmountBuilder();
  set fundsTotal(MoneyAmountBuilder? fundsTotal) =>
      _$this._fundsTotal = fundsTotal;

  MoneyAmountBuilder? _investmentsTotal;
  MoneyAmountBuilder get investmentsTotal =>
      _$this._investmentsTotal ??= MoneyAmountBuilder();
  set investmentsTotal(MoneyAmountBuilder? investmentsTotal) =>
      _$this._investmentsTotal = investmentsTotal;

  MoneyAmountBuilder? _atRiskTotal;
  MoneyAmountBuilder get atRiskTotal =>
      _$this._atRiskTotal ??= MoneyAmountBuilder();
  set atRiskTotal(MoneyAmountBuilder? atRiskTotal) =>
      _$this._atRiskTotal = atRiskTotal;

  ListBuilder<CurrencyBreakdownRow>? _breakdown;
  ListBuilder<CurrencyBreakdownRow> get breakdown =>
      _$this._breakdown ??= ListBuilder<CurrencyBreakdownRow>();
  set breakdown(ListBuilder<CurrencyBreakdownRow>? breakdown) =>
      _$this._breakdown = breakdown;

  DashboardSummaryBuilder() {
    DashboardSummary._defaults(this);
  }

  DashboardSummaryBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _referenceCurrency = $v.referenceCurrency;
      _fundsTotal = $v.fundsTotal.toBuilder();
      _investmentsTotal = $v.investmentsTotal.toBuilder();
      _atRiskTotal = $v.atRiskTotal.toBuilder();
      _breakdown = $v.breakdown.toBuilder();
      _$v = null;
    }
    return this;
  }

  @override
  void replace(DashboardSummary other) {
    _$v = other as _$DashboardSummary;
  }

  @override
  void update(void Function(DashboardSummaryBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  DashboardSummary build() => _build();

  _$DashboardSummary _build() {
    _$DashboardSummary _$result;
    try {
      _$result = _$v ??
          _$DashboardSummary._(
            referenceCurrency: BuiltValueNullFieldError.checkNotNull(
                referenceCurrency, r'DashboardSummary', 'referenceCurrency'),
            fundsTotal: fundsTotal.build(),
            investmentsTotal: investmentsTotal.build(),
            atRiskTotal: atRiskTotal.build(),
            breakdown: breakdown.build(),
          );
    } catch (_) {
      late String _$failedField;
      try {
        _$failedField = 'fundsTotal';
        fundsTotal.build();
        _$failedField = 'investmentsTotal';
        investmentsTotal.build();
        _$failedField = 'atRiskTotal';
        atRiskTotal.build();
        _$failedField = 'breakdown';
        breakdown.build();
      } catch (e) {
        throw BuiltValueNestedFieldError(
            r'DashboardSummary', _$failedField, e.toString());
      }
      rethrow;
    }
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
