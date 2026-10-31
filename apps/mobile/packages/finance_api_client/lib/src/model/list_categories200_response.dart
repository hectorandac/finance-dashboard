//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:built_collection/built_collection.dart';
import 'package:finance_api_client/src/model/category.dart';
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'list_categories200_response.g.dart';

/// ListCategories200Response
///
/// Properties:
/// * [categories] 
@BuiltValue()
abstract class ListCategories200Response implements Built<ListCategories200Response, ListCategories200ResponseBuilder> {
  @BuiltValueField(wireName: r'categories')
  BuiltList<Category>? get categories;

  ListCategories200Response._();

  factory ListCategories200Response([void updates(ListCategories200ResponseBuilder b)]) = _$ListCategories200Response;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(ListCategories200ResponseBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<ListCategories200Response> get serializer => _$ListCategories200ResponseSerializer();
}

class _$ListCategories200ResponseSerializer implements PrimitiveSerializer<ListCategories200Response> {
  @override
  final Iterable<Type> types = const [ListCategories200Response, _$ListCategories200Response];

  @override
  final String wireName = r'ListCategories200Response';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    ListCategories200Response object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    if (object.categories != null) {
      yield r'categories';
      yield serializers.serialize(
        object.categories,
        specifiedType: const FullType(BuiltList, [FullType(Category)]),
      );
    }
  }

  @override
  Object serialize(
    Serializers serializers,
    ListCategories200Response object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required ListCategories200ResponseBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'categories':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(BuiltList, [FullType(Category)]),
          ) as BuiltList<Category>?;
          if (valueDes == null) continue;
          result.categories.replace(valueDes);
          break;
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  ListCategories200Response deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = ListCategories200ResponseBuilder();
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

