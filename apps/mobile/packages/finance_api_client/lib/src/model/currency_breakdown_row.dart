//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'currency_breakdown_row.g.dart';

/// CurrencyBreakdownRow
///
/// Properties:
/// * [currency] 
/// * [funds] 
/// * [investments] 
/// * [atRisk] 
@BuiltValue()
abstract class CurrencyBreakdownRow implements Built<CurrencyBreakdownRow, CurrencyBreakdownRowBuilder> {
  @BuiltValueField(wireName: r'currency')
  String get currency;

  @BuiltValueField(wireName: r'funds')
  num get funds;

  @BuiltValueField(wireName: r'investments')
  num get investments;

  @BuiltValueField(wireName: r'atRisk')
  num get atRisk;

  CurrencyBreakdownRow._();

  factory CurrencyBreakdownRow([void updates(CurrencyBreakdownRowBuilder b)]) = _$CurrencyBreakdownRow;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(CurrencyBreakdownRowBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<CurrencyBreakdownRow> get serializer => _$CurrencyBreakdownRowSerializer();
}

class _$CurrencyBreakdownRowSerializer implements PrimitiveSerializer<CurrencyBreakdownRow> {
  @override
  final Iterable<Type> types = const [CurrencyBreakdownRow, _$CurrencyBreakdownRow];

  @override
  final String wireName = r'CurrencyBreakdownRow';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    CurrencyBreakdownRow object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    yield r'currency';
    yield serializers.serialize(
      object.currency,
      specifiedType: const FullType(String),
    );
    yield r'funds';
    yield serializers.serialize(
      object.funds,
      specifiedType: const FullType(num),
    );
    yield r'investments';
    yield serializers.serialize(
      object.investments,
      specifiedType: const FullType(num),
    );
    yield r'atRisk';
    yield serializers.serialize(
      object.atRisk,
      specifiedType: const FullType(num),
    );
  }

  @override
  Object serialize(
    Serializers serializers,
    CurrencyBreakdownRow object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required CurrencyBreakdownRowBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'currency':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.currency = valueDes;
          break;
        case r'funds':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(num),
          ) as num;
          result.funds = valueDes;
          break;
        case r'investments':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(num),
          ) as num;
          result.investments = valueDes;
          break;
        case r'atRisk':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(num),
          ) as num;
          result.atRisk = valueDes;
          break;
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  CurrencyBreakdownRow deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = CurrencyBreakdownRowBuilder();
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

