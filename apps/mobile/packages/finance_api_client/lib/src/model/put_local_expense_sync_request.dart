//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:finance_api_client/src/model/local_expense_sync_category_entry.dart';
import 'package:built_collection/built_collection.dart';
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'put_local_expense_sync_request.g.dart';

/// PutLocalExpenseSyncRequest
///
/// Properties:
/// * [categoryEntries] 
@BuiltValue()
abstract class PutLocalExpenseSyncRequest implements Built<PutLocalExpenseSyncRequest, PutLocalExpenseSyncRequestBuilder> {
  @BuiltValueField(wireName: r'categoryEntries')
  BuiltList<LocalExpenseSyncCategoryEntry> get categoryEntries;

  PutLocalExpenseSyncRequest._();

  factory PutLocalExpenseSyncRequest([void updates(PutLocalExpenseSyncRequestBuilder b)]) = _$PutLocalExpenseSyncRequest;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(PutLocalExpenseSyncRequestBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<PutLocalExpenseSyncRequest> get serializer => _$PutLocalExpenseSyncRequestSerializer();
}

class _$PutLocalExpenseSyncRequestSerializer implements PrimitiveSerializer<PutLocalExpenseSyncRequest> {
  @override
  final Iterable<Type> types = const [PutLocalExpenseSyncRequest, _$PutLocalExpenseSyncRequest];

  @override
  final String wireName = r'PutLocalExpenseSyncRequest';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    PutLocalExpenseSyncRequest object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    yield r'categoryEntries';
    yield serializers.serialize(
      object.categoryEntries,
      specifiedType: const FullType(BuiltList, [FullType(LocalExpenseSyncCategoryEntry)]),
    );
  }

  @override
  Object serialize(
    Serializers serializers,
    PutLocalExpenseSyncRequest object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required PutLocalExpenseSyncRequestBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'categoryEntries':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(BuiltList, [FullType(LocalExpenseSyncCategoryEntry)]),
          ) as BuiltList<LocalExpenseSyncCategoryEntry>;
          result.categoryEntries.replace(valueDes);
          break;
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  PutLocalExpenseSyncRequest deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = PutLocalExpenseSyncRequestBuilder();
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

