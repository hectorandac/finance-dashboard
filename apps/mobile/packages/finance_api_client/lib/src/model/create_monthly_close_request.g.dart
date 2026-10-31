// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'create_monthly_close_request.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$CreateMonthlyCloseRequest extends CreateMonthlyCloseRequest {
  @override
  final String month;
  @override
  final MoneyAmount totalIncome;
  @override
  final MoneyAmount totalSaved;
  @override
  final MoneyAmount? investmentContribution;
  @override
  final BuiltList<CategoryEntryInput> categoryEntries;

  factory _$CreateMonthlyCloseRequest(
          [void Function(CreateMonthlyCloseRequestBuilder)? updates]) =>
      (CreateMonthlyCloseRequestBuilder()..update(updates))._build();

  _$CreateMonthlyCloseRequest._(
      {required this.month,
      required this.totalIncome,
      required this.totalSaved,
      this.investmentContribution,
      required this.categoryEntries})
      : super._();
  @override
  CreateMonthlyCloseRequest rebuild(
          void Function(CreateMonthlyCloseRequestBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  CreateMonthlyCloseRequestBuilder toBuilder() =>
      CreateMonthlyCloseRequestBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is CreateMonthlyCloseRequest &&
        month == other.month &&
        totalIncome == other.totalIncome &&
        totalSaved == other.totalSaved &&
        investmentContribution == other.investmentContribution &&
        categoryEntries == other.categoryEntries;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, month.hashCode);
    _$hash = $jc(_$hash, totalIncome.hashCode);
    _$hash = $jc(_$hash, totalSaved.hashCode);
    _$hash = $jc(_$hash, investmentContribution.hashCode);
    _$hash = $jc(_$hash, categoryEntries.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'CreateMonthlyCloseRequest')
          ..add('month', month)
          ..add('totalIncome', totalIncome)
          ..add('totalSaved', totalSaved)
          ..add('investmentContribution', investmentContribution)
          ..add('categoryEntries', categoryEntries))
        .toString();
  }
}

class CreateMonthlyCloseRequestBuilder
    implements
        Builder<CreateMonthlyCloseRequest, CreateMonthlyCloseRequestBuilder> {
  _$CreateMonthlyCloseRequest? _$v;

  String? _month;
  String? get month => _$this._month;
  set month(String? month) => _$this._month = month;

  MoneyAmountBuilder? _totalIncome;
  MoneyAmountBuilder get totalIncome =>
      _$this._totalIncome ??= MoneyAmountBuilder();
  set totalIncome(MoneyAmountBuilder? totalIncome) =>
      _$this._totalIncome = totalIncome;

  MoneyAmountBuilder? _totalSaved;
  MoneyAmountBuilder get totalSaved =>
      _$this._totalSaved ??= MoneyAmountBuilder();
  set totalSaved(MoneyAmountBuilder? totalSaved) =>
      _$this._totalSaved = totalSaved;

  MoneyAmountBuilder? _investmentContribution;
  MoneyAmountBuilder get investmentContribution =>
      _$this._investmentContribution ??= MoneyAmountBuilder();
  set investmentContribution(MoneyAmountBuilder? investmentContribution) =>
      _$this._investmentContribution = investmentContribution;

  ListBuilder<CategoryEntryInput>? _categoryEntries;
  ListBuilder<CategoryEntryInput> get categoryEntries =>
      _$this._categoryEntries ??= ListBuilder<CategoryEntryInput>();
  set categoryEntries(ListBuilder<CategoryEntryInput>? categoryEntries) =>
      _$this._categoryEntries = categoryEntries;

  CreateMonthlyCloseRequestBuilder() {
    CreateMonthlyCloseRequest._defaults(this);
  }

  CreateMonthlyCloseRequestBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _month = $v.month;
      _totalIncome = $v.totalIncome.toBuilder();
      _totalSaved = $v.totalSaved.toBuilder();
      _investmentContribution = $v.investmentContribution?.toBuilder();
      _categoryEntries = $v.categoryEntries.toBuilder();
      _$v = null;
    }
    return this;
  }

  @override
  void replace(CreateMonthlyCloseRequest other) {
    _$v = other as _$CreateMonthlyCloseRequest;
  }

  @override
  void update(void Function(CreateMonthlyCloseRequestBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  CreateMonthlyCloseRequest build() => _build();

  _$CreateMonthlyCloseRequest _build() {
    _$CreateMonthlyCloseRequest _$result;
    try {
      _$result = _$v ??
          _$CreateMonthlyCloseRequest._(
            month: BuiltValueNullFieldError.checkNotNull(
                month, r'CreateMonthlyCloseRequest', 'month'),
            totalIncome: totalIncome.build(),
            totalSaved: totalSaved.build(),
            investmentContribution: _investmentContribution?.build(),
            categoryEntries: categoryEntries.build(),
          );
    } catch (_) {
      late String _$failedField;
      try {
        _$failedField = 'totalIncome';
        totalIncome.build();
        _$failedField = 'totalSaved';
        totalSaved.build();
        _$failedField = 'investmentContribution';
        _investmentContribution?.build();
        _$failedField = 'categoryEntries';
        categoryEntries.build();
      } catch (e) {
        throw BuiltValueNestedFieldError(
            r'CreateMonthlyCloseRequest', _$failedField, e.toString());
      }
      rethrow;
    }
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
