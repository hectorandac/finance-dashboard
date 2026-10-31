//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:finance_api_client/src/model/money_amount.dart';
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'category_entry_snapshot.g.dart';

/// CategoryEntrySnapshot
///
/// Properties:
/// * [categoryId] 
/// * [categoryNameAtClose] 
/// * [categoryColorAtClose] 
/// * [amount] 
@BuiltValue()
abstract class CategoryEntrySnapshot implements Built<CategoryEntrySnapshot, CategoryEntrySnapshotBuilder> {
  @BuiltValueField(wireName: r'categoryId')
  String get categoryId;

  @BuiltValueField(wireName: r'categoryNameAtClose')
  String get categoryNameAtClose;

  @BuiltValueField(wireName: r'categoryColorAtClose')
  String? get categoryColorAtClose;

  @BuiltValueField(wireName: r'amount')
  MoneyAmount get amount;

  CategoryEntrySnapshot._();

  factory CategoryEntrySnapshot([void updates(CategoryEntrySnapshotBuilder b)]) = _$CategoryEntrySnapshot;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(CategoryEntrySnapshotBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<CategoryEntrySnapshot> get serializer => _$CategoryEntrySnapshotSerializer();
}

class _$CategoryEntrySnapshotSerializer implements PrimitiveSerializer<CategoryEntrySnapshot> {
  @override
  final Iterable<Type> types = const [CategoryEntrySnapshot, _$CategoryEntrySnapshot];

  @override
  final String wireName = r'CategoryEntrySnapshot';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    CategoryEntrySnapshot object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    yield r'categoryId';
    yield serializers.serialize(
      object.categoryId,
      specifiedType: const FullType(String),
    );
    yield r'categoryNameAtClose';
    yield serializers.serialize(
      object.categoryNameAtClose,
      specifiedType: const FullType(String),
    );
    if (object.categoryColorAtClose != null) {
      yield r'categoryColorAtClose';
      yield serializers.serialize(
        object.categoryColorAtClose,
        specifiedType: const FullType.nullable(String),
      );
    }
    yield r'amount';
    yield serializers.serialize(
      object.amount,
      specifiedType: const FullType(MoneyAmount),
    );
  }

  @override
  Object serialize(
    Serializers serializers,
    CategoryEntrySnapshot object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required CategoryEntrySnapshotBuilder result,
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
        case r'categoryNameAtClose':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(String),
          ) as String;
          result.categoryNameAtClose = valueDes;
          break;
        case r'categoryColorAtClose':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(String),
          ) as String?;
          if (valueDes == null) continue;
          result.categoryColorAtClose = valueDes;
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
  CategoryEntrySnapshot deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = CategoryEntrySnapshotBuilder();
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

