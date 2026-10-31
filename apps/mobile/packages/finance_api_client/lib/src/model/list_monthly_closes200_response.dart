//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:finance_api_client/src/model/monthly_close.dart';
import 'package:built_collection/built_collection.dart';
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'list_monthly_closes200_response.g.dart';

/// ListMonthlyCloses200Response
///
/// Properties:
/// * [monthlyCloses] 
@BuiltValue()
abstract class ListMonthlyCloses200Response implements Built<ListMonthlyCloses200Response, ListMonthlyCloses200ResponseBuilder> {
  @BuiltValueField(wireName: r'monthlyCloses')
  BuiltList<MonthlyClose>? get monthlyCloses;

  ListMonthlyCloses200Response._();

  factory ListMonthlyCloses200Response([void updates(ListMonthlyCloses200ResponseBuilder b)]) = _$ListMonthlyCloses200Response;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(ListMonthlyCloses200ResponseBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<ListMonthlyCloses200Response> get serializer => _$ListMonthlyCloses200ResponseSerializer();
}

class _$ListMonthlyCloses200ResponseSerializer implements PrimitiveSerializer<ListMonthlyCloses200Response> {
  @override
  final Iterable<Type> types = const [ListMonthlyCloses200Response, _$ListMonthlyCloses200Response];

  @override
  final String wireName = r'ListMonthlyCloses200Response';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    ListMonthlyCloses200Response object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    if (object.monthlyCloses != null) {
      yield r'monthlyCloses';
      yield serializers.serialize(
        object.monthlyCloses,
        specifiedType: const FullType(BuiltList, [FullType(MonthlyClose)]),
      );
    }
  }

  @override
  Object serialize(
    Serializers serializers,
    ListMonthlyCloses200Response object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required ListMonthlyCloses200ResponseBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'monthlyCloses':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(BuiltList, [FullType(MonthlyClose)]),
          ) as BuiltList<MonthlyClose>?;
          if (valueDes == null) continue;
          result.monthlyCloses.replace(valueDes);
          break;
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  ListMonthlyCloses200Response deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = ListMonthlyCloses200ResponseBuilder();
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

