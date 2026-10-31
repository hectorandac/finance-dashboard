//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:finance_api_client/src/model/category.dart';
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'extracted_transaction.g.dart';

/// ExtractedTransaction
///
/// Properties:
/// * [category] 
/// * [suggestedCategoryName] 
/// * [amount] 
/// * [currency] 
/// * [description] 
@BuiltValue()
abstract class ExtractedTransaction implements Built<ExtractedTransaction, ExtractedTransactionBuilder> {
  @BuiltValueField(wireName: r'category')
  Category? get category;

  @BuiltValueField(wireName: r'suggestedCategoryName')
  String get suggestedCategoryName;

  @BuiltValueField(wireName: r'amount')
  num get amount;

  @BuiltValueField(wireName: r'currency')
  String get currency;

  @BuiltValueField(wireName: r'description')
  String get description;

  ExtractedTransaction._();

  factory ExtractedTransaction([void updates(ExtractedTransactionBuilder b)]) = _$ExtractedTransaction;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(ExtractedTransactionBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<ExtractedTransaction> get serializer => _$ExtractedTransactionSerializer();
}

class _$ExtractedTransactionSerializer implements PrimitiveSerializer<ExtractedTransaction> {
  @override
  final Iterable<Type> types = const [ExtractedTransaction, _$ExtractedTransaction];

  @override
  final String wireName = r'ExtractedTransaction';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    ExtractedTransaction object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    yield r'category';
    yield object.category == null ? null : serializers.serialize(
      object.category,
      specifiedType: const FullType.nullable(Category),
    );
    yield r'suggestedCategoryName';
    yield serializers.serialize(
      object.suggestedCategoryName,
      specifiedType: const FullType(String),
    );
    yield r'amount';
    yield serializers.serialize(
      object.amount,
      specifiedType: const FullType(num),
    );
    yield r'currency';
    yield serializers.serialize(
      object.currency,
      specifiedType: const FullType(String),
    );
    yield r'description';
    yield serializers.serialize(
      object.description,
      specifiedType: const FullType(String),
    );
  }

  @override
  Object serialize(
    Serializers serializers,
    ExtractedTransaction object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required ExtractedTransactionBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'category':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(Category),
          ) as Category?;
          if (valueDes == null) continue;
          result.category.replace(valueDes);
          break;
        case r'suggestedCategoryName':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.suggestedCategoryName = valueDes;
          break;
        case r'amount':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(num),
          ) as num;
          result.amount = valueDes;
          break;
        case r'currency':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.currency = valueDes;
          break;
        case r'description':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.description = valueDes;
          break;
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  ExtractedTransaction deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = ExtractedTransactionBuilder();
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

