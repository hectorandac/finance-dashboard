//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'authenticated_user.g.dart';

/// AuthenticatedUser
///
/// Properties:
/// * [id] 
/// * [username] 
@BuiltValue()
abstract class AuthenticatedUser implements Built<AuthenticatedUser, AuthenticatedUserBuilder> {
  @BuiltValueField(wireName: r'id')
  String get id;

  @BuiltValueField(wireName: r'username')
  String get username;

  AuthenticatedUser._();

  factory AuthenticatedUser([void updates(AuthenticatedUserBuilder b)]) = _$AuthenticatedUser;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(AuthenticatedUserBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<AuthenticatedUser> get serializer => _$AuthenticatedUserSerializer();
}

class _$AuthenticatedUserSerializer implements PrimitiveSerializer<AuthenticatedUser> {
  @override
  final Iterable<Type> types = const [AuthenticatedUser, _$AuthenticatedUser];

  @override
  final String wireName = r'AuthenticatedUser';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    AuthenticatedUser object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    yield r'id';
    yield serializers.serialize(
      object.id,
      specifiedType: const FullType(String),
    );
    yield r'username';
    yield serializers.serialize(
      object.username,
      specifiedType: const FullType(String),
    );
  }

  @override
  Object serialize(
    Serializers serializers,
    AuthenticatedUser object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required AuthenticatedUserBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'id':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.id = valueDes;
          break;
        case r'username':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.username = valueDes;
          break;
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  AuthenticatedUser deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = AuthenticatedUserBuilder();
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

