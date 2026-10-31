//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:finance_api_client/src/model/authenticated_user.dart';
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'get_me200_response.g.dart';

/// GetMe200Response
///
/// Properties:
/// * [user] 
@BuiltValue()
abstract class GetMe200Response implements Built<GetMe200Response, GetMe200ResponseBuilder> {
  @BuiltValueField(wireName: r'user')
  AuthenticatedUser? get user;

  GetMe200Response._();

  factory GetMe200Response([void updates(GetMe200ResponseBuilder b)]) = _$GetMe200Response;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(GetMe200ResponseBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<GetMe200Response> get serializer => _$GetMe200ResponseSerializer();
}

class _$GetMe200ResponseSerializer implements PrimitiveSerializer<GetMe200Response> {
  @override
  final Iterable<Type> types = const [GetMe200Response, _$GetMe200Response];

  @override
  final String wireName = r'GetMe200Response';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    GetMe200Response object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    if (object.user != null) {
      yield r'user';
      yield serializers.serialize(
        object.user,
        specifiedType: const FullType(AuthenticatedUser),
      );
    }
  }

  @override
  Object serialize(
    Serializers serializers,
    GetMe200Response object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required GetMe200ResponseBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'user':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(AuthenticatedUser),
          ) as AuthenticatedUser?;
          if (valueDes == null) continue;
          result.user.replace(valueDes);
          break;
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  GetMe200Response deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = GetMe200ResponseBuilder();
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

