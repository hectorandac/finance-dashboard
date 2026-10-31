//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:finance_api_client/src/model/local_expense_sync_category_entry.dart';
import 'package:built_collection/built_collection.dart';
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'local_expense_sync_draft.g.dart';

/// LocalExpenseSyncDraft
///
/// Properties:
/// * [id] 
/// * [ownerId] 
/// * [month] 
/// * [categoryEntries] 
/// * [syncedAt] 
@BuiltValue()
abstract class LocalExpenseSyncDraft implements Built<LocalExpenseSyncDraft, LocalExpenseSyncDraftBuilder> {
  @BuiltValueField(wireName: r'id')
  String get id;

  @BuiltValueField(wireName: r'ownerId')
  String get ownerId;

  @BuiltValueField(wireName: r'month')
  String get month;

  @BuiltValueField(wireName: r'categoryEntries')
  BuiltList<LocalExpenseSyncCategoryEntry> get categoryEntries;

  @BuiltValueField(wireName: r'syncedAt')
  DateTime get syncedAt;

  LocalExpenseSyncDraft._();

  factory LocalExpenseSyncDraft([void updates(LocalExpenseSyncDraftBuilder b)]) = _$LocalExpenseSyncDraft;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(LocalExpenseSyncDraftBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<LocalExpenseSyncDraft> get serializer => _$LocalExpenseSyncDraftSerializer();
}

class _$LocalExpenseSyncDraftSerializer implements PrimitiveSerializer<LocalExpenseSyncDraft> {
  @override
  final Iterable<Type> types = const [LocalExpenseSyncDraft, _$LocalExpenseSyncDraft];

  @override
  final String wireName = r'LocalExpenseSyncDraft';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    LocalExpenseSyncDraft object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    yield r'id';
    yield serializers.serialize(
      object.id,
      specifiedType: const FullType(String),
    );
    yield r'ownerId';
    yield serializers.serialize(
      object.ownerId,
      specifiedType: const FullType(String),
    );
    yield r'month';
    yield serializers.serialize(
      object.month,
      specifiedType: const FullType(String),
    );
    yield r'categoryEntries';
    yield serializers.serialize(
      object.categoryEntries,
      specifiedType: const FullType(BuiltList, [FullType(LocalExpenseSyncCategoryEntry)]),
    );
    yield r'syncedAt';
    yield serializers.serialize(
      object.syncedAt,
      specifiedType: const FullType(DateTime),
    );
  }

  @override
  Object serialize(
    Serializers serializers,
    LocalExpenseSyncDraft object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required LocalExpenseSyncDraftBuilder result,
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
        case r'ownerId':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.ownerId = valueDes;
          break;
        case r'month':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.month = valueDes;
          break;
        case r'categoryEntries':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(BuiltList, [FullType(LocalExpenseSyncCategoryEntry)]),
          ) as BuiltList<LocalExpenseSyncCategoryEntry>;
          result.categoryEntries.replace(valueDes);
          break;
        case r'syncedAt':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(DateTime),
          ) as DateTime;
          result.syncedAt = valueDes;
          break;
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  LocalExpenseSyncDraft deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = LocalExpenseSyncDraftBuilder();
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

