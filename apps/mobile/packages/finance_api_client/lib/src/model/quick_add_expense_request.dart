//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:finance_api_client/src/model/money_amount.dart';
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'quick_add_expense_request.g.dart';

/// QuickAddExpenseRequest
///
/// Properties:
/// * [categoryId] 
/// * [amount] 
@BuiltValue()
abstract class QuickAddExpenseRequest implements Built<QuickAddExpenseRequest, QuickAddExpenseRequestBuilder> {
  @BuiltValueField(wireName: r'categoryId')
  String get categoryId;

  @BuiltValueField(wireName: r'amount')
  MoneyAmount get amount;

  QuickAddExpenseRequest._();

  factory QuickAddExpenseRequest([void updates(QuickAddExpenseRequestBuilder b)]) = _$QuickAddExpenseRequest;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(QuickAddExpenseRequestBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<QuickAddExpenseRequest> get serializer => _$QuickAddExpenseRequestSerializer();
}

class _$QuickAddExpenseRequestSerializer implements PrimitiveSerializer<QuickAddExpenseRequest> {
  @override
  final Iterable<Type> types = const [QuickAddExpenseRequest, _$QuickAddExpenseRequest];

  @override
  final String wireName = r'QuickAddExpenseRequest';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    QuickAddExpenseRequest object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    yield r'categoryId';
    yield serializers.serialize(
      object.categoryId,
      specifiedType: const FullType(String),
    );
    yield r'amount';
    yield serializers.serialize(
      object.amount,
      specifiedType: const FullType(MoneyAmount),
    );
  }

  @override
  Object serialize(
    Serializers serializers,
    QuickAddExpenseRequest object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required QuickAddExpenseRequestBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'categoryId':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.categoryId = valueDes;
          break;
        case r'amount':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(MoneyAmount),
          ) as MoneyAmount;
          result.amount.replace(valueDes);
          break;
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  QuickAddExpenseRequest deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = QuickAddExpenseRequestBuilder();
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

