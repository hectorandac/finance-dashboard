//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:built_collection/built_collection.dart';
import 'package:finance_api_client/src/model/extracted_transaction.dart';
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'expense_extraction_response.g.dart';

/// ExpenseExtractionResponse
///
/// Properties:
/// * [transactions] 
@BuiltValue()
abstract class ExpenseExtractionResponse implements Built<ExpenseExtractionResponse, ExpenseExtractionResponseBuilder> {
  @BuiltValueField(wireName: r'transactions')
  BuiltList<ExtractedTransaction> get transactions;

  ExpenseExtractionResponse._();

  factory ExpenseExtractionResponse([void updates(ExpenseExtractionResponseBuilder b)]) = _$ExpenseExtractionResponse;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(ExpenseExtractionResponseBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<ExpenseExtractionResponse> get serializer => _$ExpenseExtractionResponseSerializer();
}

class _$ExpenseExtractionResponseSerializer implements PrimitiveSerializer<ExpenseExtractionResponse> {
  @override
  final Iterable<Type> types = const [ExpenseExtractionResponse, _$ExpenseExtractionResponse];

  @override
  final String wireName = r'ExpenseExtractionResponse';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    ExpenseExtractionResponse object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    yield r'transactions';
    yield serializers.serialize(
      object.transactions,
      specifiedType: const FullType(BuiltList, [FullType(ExtractedTransaction)]),
    );
  }

  @override
  Object serialize(
    Serializers serializers,
    ExpenseExtractionResponse object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required ExpenseExtractionResponseBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'transactions':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(BuiltList, [FullType(ExtractedTransaction)]),
          ) as BuiltList<ExtractedTransaction>;
          result.transactions.replace(valueDes);
          break;
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  ExpenseExtractionResponse deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = ExpenseExtractionResponseBuilder();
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

