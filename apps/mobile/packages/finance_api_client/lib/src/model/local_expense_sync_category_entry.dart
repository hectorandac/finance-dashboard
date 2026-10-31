//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:finance_api_client/src/model/money_amount.dart';
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'local_expense_sync_category_entry.g.dart';

/// LocalExpenseSyncCategoryEntry
///
/// Properties:
/// * [categoryId] 
/// * [amount] 
@BuiltValue()
abstract class LocalExpenseSyncCategoryEntry implements Built<LocalExpenseSyncCategoryEntry, LocalExpenseSyncCategoryEntryBuilder> {
  @BuiltValueField(wireName: r'categoryId')
  String get categoryId;

  @BuiltValueField(wireName: r'amount')
  MoneyAmount get amount;

  LocalExpenseSyncCategoryEntry._();

  factory LocalExpenseSyncCategoryEntry([void updates(LocalExpenseSyncCategoryEntryBuilder b)]) = _$LocalExpenseSyncCategoryEntry;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(LocalExpenseSyncCategoryEntryBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<LocalExpenseSyncCategoryEntry> get serializer => _$LocalExpenseSyncCategoryEntrySerializer();
}

class _$LocalExpenseSyncCategoryEntrySerializer implements PrimitiveSerializer<LocalExpenseSyncCategoryEntry> {
  @override
  final Iterable<Type> types = const [LocalExpenseSyncCategoryEntry, _$LocalExpenseSyncCategoryEntry];

  @override
  final String wireName = r'LocalExpenseSyncCategoryEntry';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    LocalExpenseSyncCategoryEntry object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    yield r'categoryId';
    yield serializers.serialize(
      object.categoryId,
      specifiedType: const FullType(String),
    );
    yield r'amount';
    yield serializers.serialize(
      object.amount,
      specifiedType: const FullType(MoneyAmount),
    );
  }

  @override
  Object serialize(
    Serializers serializers,
    LocalExpenseSyncCategoryEntry object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required LocalExpenseSyncCategoryEntryBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'categoryId':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.categoryId = valueDes;
          break;
        case r'amount':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(MoneyAmount),
          ) as MoneyAmount;
          result.amount.replace(valueDes);
          break;
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  LocalExpenseSyncCategoryEntry deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = LocalExpenseSyncCategoryEntryBuilder();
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

