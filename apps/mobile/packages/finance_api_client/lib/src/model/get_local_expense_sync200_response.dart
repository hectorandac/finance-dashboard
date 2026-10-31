//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:finance_api_client/src/model/local_expense_sync_draft.dart';
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'get_local_expense_sync200_response.g.dart';

/// GetLocalExpenseSync200Response
///
/// Properties:
/// * [draft] 
@BuiltValue()
abstract class GetLocalExpenseSync200Response implements Built<GetLocalExpenseSync200Response, GetLocalExpenseSync200ResponseBuilder> {
  @BuiltValueField(wireName: r'draft')
  LocalExpenseSyncDraft? get draft;

  GetLocalExpenseSync200Response._();

  factory GetLocalExpenseSync200Response([void updates(GetLocalExpenseSync200ResponseBuilder b)]) = _$GetLocalExpenseSync200Response;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(GetLocalExpenseSync200ResponseBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<GetLocalExpenseSync200Response> get serializer => _$GetLocalExpenseSync200ResponseSerializer();
}

class _$GetLocalExpenseSync200ResponseSerializer implements PrimitiveSerializer<GetLocalExpenseSync200Response> {
  @override
  final Iterable<Type> types = const [GetLocalExpenseSync200Response, _$GetLocalExpenseSync200Response];

  @override
  final String wireName = r'GetLocalExpenseSync200Response';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    GetLocalExpenseSync200Response object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    yield r'draft';
    yield object.draft == null ? null : serializers.serialize(
      object.draft,
      specifiedType: const FullType.nullable(LocalExpenseSyncDraft),
    );
  }

  @override
  Object serialize(
    Serializers serializers,
    GetLocalExpenseSync200Response object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required GetLocalExpenseSync200ResponseBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'draft':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(LocalExpenseSyncDraft),
          ) as LocalExpenseSyncDraft?;
          if (valueDes == null) continue;
          result.draft.replace(valueDes);
          break;
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  GetLocalExpenseSync200Response deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = GetLocalExpenseSync200ResponseBuilder();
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

