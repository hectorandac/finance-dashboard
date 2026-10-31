//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:finance_api_client/src/model/money_amount.dart';
import 'package:built_collection/built_collection.dart';
import 'package:finance_api_client/src/model/category_entry_input.dart';
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'create_monthly_close_request.g.dart';

/// CreateMonthlyCloseRequest
///
/// Properties:
/// * [month] 
/// * [totalIncome] 
/// * [totalSaved] 
/// * [investmentContribution] 
/// * [categoryEntries] 
@BuiltValue()
abstract class CreateMonthlyCloseRequest implements Built<CreateMonthlyCloseRequest, CreateMonthlyCloseRequestBuilder> {
  @BuiltValueField(wireName: r'month')
  String get month;

  @BuiltValueField(wireName: r'totalIncome')
  MoneyAmount get totalIncome;

  @BuiltValueField(wireName: r'totalSaved')
  MoneyAmount get totalSaved;

  @BuiltValueField(wireName: r'investmentContribution')
  MoneyAmount? get investmentContribution;

  @BuiltValueField(wireName: r'categoryEntries')
  BuiltList<CategoryEntryInput> get categoryEntries;

  CreateMonthlyCloseRequest._();

  factory CreateMonthlyCloseRequest([void updates(CreateMonthlyCloseRequestBuilder b)]) = _$CreateMonthlyCloseRequest;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(CreateMonthlyCloseRequestBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<CreateMonthlyCloseRequest> get serializer => _$CreateMonthlyCloseRequestSerializer();
}

class _$CreateMonthlyCloseRequestSerializer implements PrimitiveSerializer<CreateMonthlyCloseRequest> {
  @override
  final Iterable<Type> types = const [CreateMonthlyCloseRequest, _$CreateMonthlyCloseRequest];

  @override
  final String wireName = r'CreateMonthlyCloseRequest';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    CreateMonthlyCloseRequest object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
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
    yield r'totalSaved';
    yield serializers.serialize(
      object.totalSaved,
      specifiedType: const FullType(MoneyAmount),
    );
    if (object.investmentContribution != null) {
      yield r'investmentContribution';
      yield serializers.serialize(
        object.investmentContribution,
        specifiedType: const FullType.nullable(MoneyAmount),
      );
    }
    yield r'categoryEntries';
    yield serializers.serialize(
      object.categoryEntries,
      specifiedType: const FullType(BuiltList, [FullType(CategoryEntryInput)]),
    );
  }

  @override
  Object serialize(
    Serializers serializers,
    CreateMonthlyCloseRequest object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required CreateMonthlyCloseRequestBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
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
        case r'totalSaved':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(MoneyAmount),
          ) as MoneyAmount;
          result.totalSaved.replace(valueDes);
          break;
        case r'investmentContribution':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(MoneyAmount),
          ) as MoneyAmount?;
          if (valueDes == null) continue;
          result.investmentContribution.replace(valueDes);
          break;
        case r'categoryEntries':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType(BuiltList, [FullType(CategoryEntryInput)]),
          ) as BuiltList<CategoryEntryInput>;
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
  CreateMonthlyCloseRequest deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = CreateMonthlyCloseRequestBuilder();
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

