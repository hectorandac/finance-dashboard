//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:finance_api_client/src/model/money_amount.dart';
import 'package:built_collection/built_collection.dart';
import 'package:finance_api_client/src/model/currency_breakdown_row.dart';
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'dashboard_summary.g.dart';

/// DashboardSummary
///
/// Properties:
/// * [referenceCurrency] 
/// * [fundsTotal] 
/// * [investmentsTotal] 
/// * [atRiskTotal] 
/// * [breakdown] 
@BuiltValue()
abstract class DashboardSummary implements Built<DashboardSummary, DashboardSummaryBuilder> {
  @BuiltValueField(wireName: r'referenceCurrency')
  String get referenceCurrency;

  @BuiltValueField(wireName: r'fundsTotal')
  MoneyAmount get fundsTotal;

  @BuiltValueField(wireName: r'investmentsTotal')
  MoneyAmount get investmentsTotal;

  @BuiltValueField(wireName: r'atRiskTotal')
  MoneyAmount get atRiskTotal;

  @BuiltValueField(wireName: r'breakdown')
  BuiltList<CurrencyBreakdownRow> get breakdown;

  DashboardSummary._();

  factory DashboardSummary([void updates(DashboardSummaryBuilder b)]) = _$DashboardSummary;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(DashboardSummaryBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<DashboardSummary> get serializer => _$DashboardSummarySerializer();
}

class _$DashboardSummarySerializer implements PrimitiveSerializer<DashboardSummary> {
  @override
  final Iterable<Type> types = const [DashboardSummary, _$DashboardSummary];

  @override
  final String wireName = r'DashboardSummary';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    DashboardSummary object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    yield r'referenceCurrency';
    yield serializers.serialize(
      object.referenceCurrency,
      specifiedType: const FullType(String),
    );
    yield r'fundsTotal';
    yield serializers.serialize(
      object.fundsTotal,
      specifiedType: const FullType(MoneyAmount),
    );
    yield r'investmentsTotal';
    yield serializers.serialize(
      object.investmentsTotal,
      specifiedType: const FullType(MoneyAmount),
    );
    yield r'atRiskTotal';
    yield serializers.serialize(
      object.atRiskTotal,
      specifiedType: const FullType(MoneyAmount),
    );
    yield r'breakdown';
    yield serializers.serialize(
      object.breakdown,
      specifiedType: const FullType(BuiltList, [FullType(CurrencyBreakdownRow)]),
    );
  }

  @override
  Object serialize(
    Serializers serializers,
    DashboardSummary object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required DashboardSummaryBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'referenceCurrency':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.referenceCurrency = valueDes;
          break;
        case r'fundsTotal':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(MoneyAmount),
          ) as MoneyAmount;
          result.fundsTotal.replace(valueDes);
          break;
        case r'investmentsTotal':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(MoneyAmount),
          ) as MoneyAmount;
          result.investmentsTotal.replace(valueDes);
          break;
        case r'atRiskTotal':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(MoneyAmount),
          ) as MoneyAmount;
          result.atRiskTotal.replace(valueDes);
          break;
        case r'breakdown':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(BuiltList, [FullType(CurrencyBreakdownRow)]),
          ) as BuiltList<CurrencyBreakdownRow>;
          result.breakdown.replace(valueDes);
          break;
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  DashboardSummary deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = DashboardSummaryBuilder();
    final serializedList = (serialized as Iterable<Object?>).toList();
    final unhandled = <Object?>[];
    _deserializeProperties(
      serializers,
      serialized,
      specifiedType: specifiedType,
      serializedList: serializedList,
      unhandled: unhandled,
      result: result,
    );
    return result.build();
  }
}

