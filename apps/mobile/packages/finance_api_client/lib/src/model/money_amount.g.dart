// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'money_amount.dart';

// **************************************************************************
// BuiltValueGenerator
// **************************************************************************

class _$MoneyAmount extends MoneyAmount {
  @override
  final num amount;
  @override
  final String currency;

  factory _$MoneyAmount([void Function(MoneyAmountBuilder)? updates]) =>
      (MoneyAmountBuilder()..update(updates))._build();

  _$MoneyAmount._({required this.amount, required this.currency}) : super._();
  @override
  MoneyAmount rebuild(void Function(MoneyAmountBuilder) updates) =>
      (toBuilder()..update(updates)).build();

  @override
  MoneyAmountBuilder toBuilder() => MoneyAmountBuilder()..replace(this);

  @override
  bool operator ==(Object other) {
    if (identical(other, this)) return true;
    return other is MoneyAmount &&
        amount == other.amount &&
        currency == other.currency;
  }

  @override
  int get hashCode {
    var _$hash = 0;
    _$hash = $jc(_$hash, amount.hashCode);
    _$hash = $jc(_$hash, currency.hashCode);
    _$hash = $jf(_$hash);
    return _$hash;
  }

  @override
  String toString() {
    return (newBuiltValueToStringHelper(r'MoneyAmount')
          ..add('amount', amount)
          ..add('currency', currency))
        .toString();
  }
}

class MoneyAmountBuilder implements Builder<MoneyAmount, MoneyAmountBuilder> {
  _$MoneyAmount? _$v;

  num? _amount;
  num? get amount => _$this._amount;
  set amount(num? amount) => _$this._amount = amount;

  String? _currency;
  String? get currency => _$this._currency;
  set currency(String? currency) => _$this._currency = currency;

  MoneyAmountBuilder() {
    MoneyAmount._defaults(this);
  }

  MoneyAmountBuilder get _$this {
    final $v = _$v;
    if ($v != null) {
      _amount = $v.amount;
      _currency = $v.currency;
      _$v = null;
    }
    return this;
  }

  @override
  void replace(MoneyAmount other) {
    _$v = other as _$MoneyAmount;
  }

  @override
  void update(void Function(MoneyAmountBuilder)? updates) {
    if (updates != null) updates(this);
  }

  @override
  MoneyAmount build() => _build();

  _$MoneyAmount _build() {
    final _$result = _$v ??
        _$MoneyAmount._(
          amount: BuiltValueNullFieldError.checkNotNull(
              amount, r'MoneyAmount', 'amount'),
          currency: BuiltValueNullFieldError.checkNotNull(
              currency, r'MoneyAmount', 'currency'),
        );
    replace(_$result);
    return _$result;
  }
}

// ignore_for_file: deprecated_member_use_from_same_package,type=lint
