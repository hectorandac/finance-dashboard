//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:finance_api_client/src/model/money_amount.dart';
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'fund_allocation_snapshot.g.dart';

/// FundAllocationSnapshot
///
/// Properties:
/// * [fundId] 
/// * [fundNameAtClose] 
/// * [categoryId] 
/// * [sharePercent] 
/// * [allocatedAmount] 
@BuiltValue()
abstract class FundAllocationSnapshot implements Built<FundAllocationSnapshot, FundAllocationSnapshotBuilder> {
  @BuiltValueField(wireName: r'fundId')
  String get fundId;

  @BuiltValueField(wireName: r'fundNameAtClose')
  String get fundNameAtClose;

  @BuiltValueField(wireName: r'categoryId')
  String get categoryId;

  @BuiltValueField(wireName: r'sharePercent')
  num get sharePercent;

  @BuiltValueField(wireName: r'allocatedAmount')
  MoneyAmount get allocatedAmount;

  FundAllocationSnapshot._();

  factory FundAllocationSnapshot([void updates(FundAllocationSnapshotBuilder b)]) = _$FundAllocationSnapshot;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(FundAllocationSnapshotBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<FundAllocationSnapshot> get serializer => _$FundAllocationSnapshotSerializer();
}

class _$FundAllocationSnapshotSerializer implements PrimitiveSerializer<FundAllocationSnapshot> {
  @override
  final Iterable<Type> types = const [FundAllocationSnapshot, _$FundAllocationSnapshot];

  @override
  final String wireName = r'FundAllocationSnapshot';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    FundAllocationSnapshot object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    yield r'fundId';
    yield serializers.serialize(
      object.fundId,
      specifiedType: const FullType(String),
    );
    yield r'fundNameAtClose';
    yield serializers.serialize(
      object.fundNameAtClose,
      specifiedType: const FullType(String),
    );
    yield r'categoryId';
    yield serializers.serialize(
      object.categoryId,
      specifiedType: const FullType(String),
    );
    yield r'sharePercent';
    yield serializers.serialize(
      object.sharePercent,
      specifiedType: const FullType(num),
    );
    yield r'allocatedAmount';
    yield serializers.serialize(
      object.allocatedAmount,
      specifiedType: const FullType(MoneyAmount),
    );
  }

  @override
  Object serialize(
    Serializers serializers,
    FundAllocationSnapshot object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required FundAllocationSnapshotBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'fundId':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.fundId = valueDes;
          break;
        case r'fundNameAtClose':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.fundNameAtClose = valueDes;
          break;
        case r'categoryId':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.categoryId = valueDes;
          break;
        case r'sharePercent':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(num),
          ) as num;
          result.sharePercent = valueDes;
          break;
        case r'allocatedAmount':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(MoneyAmount),
          ) as MoneyAmount;
          result.allocatedAmount.replace(valueDes);
          break;
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  FundAllocationSnapshot deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = FundAllocationSnapshotBuilder();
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

