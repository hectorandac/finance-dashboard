//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_element
import 'package:finance_api_client/src/model/monthly_close.dart';
import 'package:built_value/built_value.dart';
import 'package:built_value/serializer.dart';

part 'get_monthly_close200_response.g.dart';

/// GetMonthlyClose200Response
///
/// Properties:
/// * [monthlyClose] 
@BuiltValue()
abstract class GetMonthlyClose200Response implements Built<GetMonthlyClose200Response, GetMonthlyClose200ResponseBuilder> {
  @BuiltValueField(wireName: r'monthlyClose')
  MonthlyClose? get monthlyClose;

  GetMonthlyClose200Response._();

  factory GetMonthlyClose200Response([void updates(GetMonthlyClose200ResponseBuilder b)]) = _$GetMonthlyClose200Response;

  @BuiltValueHook(initializeBuilder: true)
  static void _defaults(GetMonthlyClose200ResponseBuilder b) => b;

  @BuiltValueSerializer(custom: true)
  static Serializer<GetMonthlyClose200Response> get serializer => _$GetMonthlyClose200ResponseSerializer();
}

class _$GetMonthlyClose200ResponseSerializer implements PrimitiveSerializer<GetMonthlyClose200Response> {
  @override
  final Iterable<Type> types = const [GetMonthlyClose200Response, _$GetMonthlyClose200Response];

  @override
  final String wireName = r'GetMonthlyClose200Response';

  Iterable<Object?> _serializeProperties(
    Serializers serializers,
    GetMonthlyClose200Response object, {
    FullType specifiedType = FullType.unspecified,
  }) sync* {
    if (object.monthlyClose != null) {
      yield r'monthlyClose';
      yield serializers.serialize(
        object.monthlyClose,
        specifiedType: const FullType(MonthlyClose),
      );
    }
  }

  @override
  Object serialize(
    Serializers serializers,
    GetMonthlyClose200Response object, {
    FullType specifiedType = FullType.unspecified,
  }) {
    return _serializeProperties(serializers, object, specifiedType: specifiedType).toList();
  }

  void _deserializeProperties(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
    required List<Object?> serializedList,
    required GetMonthlyClose200ResponseBuilder result,
    required List<Object?> unhandled,
  }) {
    for (var i = 0; i < serializedList.length; i += 2) {
      final key = serializedList[i] as String;
      final value = serializedList[i + 1];
      switch (key) {
        case r'monthlyClose':
          final valueDes = serializers.deserialize(
            value,
            specifiedType: const FullType.nullable(MonthlyClose),
          ) as MonthlyClose?;
          if (valueDes == null) continue;
          result.monthlyClose.replace(valueDes);
          break;
        default:
          unhandled.add(key);
          unhandled.add(value);
          break;
      }
    }
  }

  @override
  GetMonthlyClose200Response deserialize(
    Serializers serializers,
    Object serialized, {
    FullType specifiedType = FullType.unspecified,
  }) {
    final result = GetMonthlyClose200ResponseBuilder();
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

