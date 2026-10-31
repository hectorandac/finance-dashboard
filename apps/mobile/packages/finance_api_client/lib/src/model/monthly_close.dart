//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:finance_api_client/src/model/fund_allocation_snapshot.dart';
import 'package:finance_api_client/src/model/money_amount.dart';
import 'package:built_collection/built_collection.dart';
import 'package:finance_api_client/src/model/category_entry_snapshot.dart';
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'monthly_close.g.dart';

/// MonthlyClose
///
/// Properties:
/// * [id] 
/// * [ownerId] 
/// * [month] 
/// * [totalIncome] 
/// * [totalExpense] 
/// * [totalSaved] 
/// * [categoryEntries] 
/// * [fundAllocations] 
/// * [createdAt] 
/// * [updatedAt] 
@BuiltValue()
abstract class MonthlyClose implements Built<MonthlyClose, MonthlyCloseBuilder> {
  @BuiltValueField(wireName: r'id')
  String get id;

  @BuiltValueField(wireName: r'ownerId')
  String get ownerId;

  @BuiltValueField(wireName: r'month')
  String get month;

  @BuiltValueField(wireName: r'totalIncome')
  MoneyAmount get totalIncome;

  @BuiltValueField(wireName: r'totalExpense')
  MoneyAmount get totalExpense;

  @BuiltValueField(wireName: r'totalSaved')
  MoneyAmount get totalSaved;

  @BuiltValueField(wireName: r'categoryEntries')
  BuiltList<CategoryEntrySnapshot> get categoryEntries;

  @BuiltValueField(wireName: r'fundAllocations')
  BuiltList<FundAllocationSnapshot> get fundAllocations;

  @BuiltValueField(wireName: r'createdAt')
  DateTime get createdAt;

  @BuiltValueField(wireName: r'updatedAt')
  DateTime get updatedAt;

  MonthlyClose._();

  factory MonthlyClose([void updates(MonthlyCloseBuilder b)]) = _$MonthlyClose;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(MonthlyCloseBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<MonthlyClose> get serializer => _$MonthlyCloseSerializer();
}

class _$MonthlyCloseSerializer implements PrimitiveSerializer<MonthlyClose> {
  @override
  final Iterable<Type> types = const [MonthlyClose, _$MonthlyClose];

  @override
  final String wireName = r'MonthlyClose';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    MonthlyClose object, {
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
    yield r'totalIncome';
    yield serializers.serialize(
      object.totalIncome,
      specifiedType: const FullType(MoneyAmount),
    );
    yield r'totalExpense';
    yield serializers.serialize(
      object.totalExpense,
      specifiedType: const FullType(MoneyAmount),
    );
    yield r'totalSaved';
    yield serializers.serialize(
      object.totalSaved,
      specifiedType: const FullType(MoneyAmount),
    );
    yield r'categoryEntries';
    yield serializers.serialize(
      object.categoryEntries,
      specifiedType: const FullType(BuiltList, [FullType(CategoryEntrySnapshot)]),
    );
    yield r'fundAllocations';
    yield serializers.serialize(
      object.fundAllocations,
      specifiedType: const FullType(BuiltList, [FullType(FundAllocationSnapshot)]),
    );
    yield r'createdAt';
    yield serializers.serialize(
      object.createdAt,
      specifiedType: const FullType(DateTime),
    );
    yield r'updatedAt';
    yield serializers.serialize(
      object.updatedAt,
      specifiedType: const FullType(DateTime),
    );
  }

  @override
  Object serialize(
    Serializers serializers,
    MonthlyClose object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required MonthlyCloseBuilder result,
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
        case r'totalIncome':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(MoneyAmount),
          ) as MoneyAmount;
          result.totalIncome.replace(valueDes);
          break;
        case r'totalExpense':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(MoneyAmount),
          ) as MoneyAmount;
          result.totalExpense.replace(valueDes);
          break;
        case r'totalSaved':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(MoneyAmount),
          ) as MoneyAmount;
          result.totalSaved.replace(valueDes);
          break;
        case r'categoryEntries':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(BuiltList, [FullType(CategoryEntrySnapshot)]),
          ) as BuiltList<CategoryEntrySnapshot>;
          result.categoryEntries.replace(valueDes);
          break;
        case r'fundAllocations':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(BuiltList, [FullType(FundAllocationSnapshot)]),
          ) as BuiltList<FundAllocationSnapshot>;
          result.fundAllocations.replace(valueDes);
          break;
        case r'createdAt':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(DateTime),
          ) as DateTime;
          result.createdAt = valueDes;
          break;
        case r'updatedAt':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(DateTime),
          ) as DateTime;
          result.updatedAt = valueDes;
          break;
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  MonthlyClose deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = MonthlyCloseBuilder();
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

