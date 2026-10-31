//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:built_collection/built_collection.dart';
import 'package:finance_api_client/src/model/fund.dart';
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'list_funds200_response.g.dart';

/// ListFunds200Response
///
/// Properties:
/// * [funds] 
@BuiltValue()
abstract class ListFunds200Response implements Built<ListFunds200Response, ListFunds200ResponseBuilder> {
  @BuiltValueField(wireName: r'funds')
  BuiltList<Fund>? get funds;

  ListFunds200Response._();

  factory ListFunds200Response([void updates(ListFunds200ResponseBuilder b)]) = _$ListFunds200Response;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(ListFunds200ResponseBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<ListFunds200Response> get serializer => _$ListFunds200ResponseSerializer();
}

class _$ListFunds200ResponseSerializer implements PrimitiveSerializer<ListFunds200Response> {
  @override
  final Iterable<Type> types = const [ListFunds200Response, _$ListFunds200Response];

  @override
  final String wireName = r'ListFunds200Response';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    ListFunds200Response object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    if (object.funds != null) {
      yield r'funds';
      yield serializers.serialize(
        object.funds,
        specifiedType: const FullType(BuiltList, [FullType(Fund)]),
      );
    }
  }

  @override
  Object serialize(
    Serializers serializers,
    ListFunds200Response object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required ListFunds200ResponseBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'funds':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(BuiltList, [FullType(Fund)]),
          ) as BuiltList<Fund>?;
          if (valueDes == null) continue;
          result.funds.replace(valueDes);
          break;
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  ListFunds200Response deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = ListFunds200ResponseBuilder();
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

