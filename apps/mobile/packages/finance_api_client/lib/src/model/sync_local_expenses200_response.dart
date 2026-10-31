//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:finance_api_client/src/model/local_expense_sync_draft.dart';
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'sync_local_expenses200_response.g.dart';

/// SyncLocalExpenses200Response
///
/// Properties:
/// * [draft] 
@BuiltValue()
abstract class SyncLocalExpenses200Response implements Built<SyncLocalExpenses200Response, SyncLocalExpenses200ResponseBuilder> {
  @BuiltValueField(wireName: r'draft')
  LocalExpenseSyncDraft get draft;

  SyncLocalExpenses200Response._();

  factory SyncLocalExpenses200Response([void updates(SyncLocalExpenses200ResponseBuilder b)]) = _$SyncLocalExpenses200Response;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(SyncLocalExpenses200ResponseBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<SyncLocalExpenses200Response> get serializer => _$SyncLocalExpenses200ResponseSerializer();
}

class _$SyncLocalExpenses200ResponseSerializer implements PrimitiveSerializer<SyncLocalExpenses200Response> {
  @override
  final Iterable<Type> types = const [SyncLocalExpenses200Response, _$SyncLocalExpenses200Response];

  @override
  final String wireName = r'SyncLocalExpenses200Response';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    SyncLocalExpenses200Response object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    yield r'draft';
    yield serializers.serialize(
      object.draft,
      specifiedType: const FullType(LocalExpenseSyncDraft),
    );
  }

  @override
  Object serialize(
    Serializers serializers,
    SyncLocalExpenses200Response object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required SyncLocalExpenses200ResponseBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'draft':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(LocalExpenseSyncDraft),
          ) as LocalExpenseSyncDraft;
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
  SyncLocalExpenses200Response deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = SyncLocalExpenses200ResponseBuilder();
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

