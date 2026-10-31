//
// AUTO-GENERATED FILE, DO NOT MODIFY!
//

// ignore_for_file: unused_import

import 'package:one_of_serializer/any_of_serializer.dart';
import 'package:one_of_serializer/one_of_serializer.dart';
import 'package:built_collection/built_collection.dart';
import 'package:built_value/json_object.dart';
import 'package:built_value/serializer.dart';
import 'package:built_value/standard_json_plugin.dart';
import 'package:built_value/iso_8601_date_time_serializer.dart';
import 'package:finance_api_client/src/date_serializer.dart';
import 'package:finance_api_client/src/model/date.dart';

import 'package:finance_api_client/src/model/authenticated_user.dart';
import 'package:finance_api_client/src/model/category.dart';
import 'package:finance_api_client/src/model/category_entry_input.dart';
import 'package:finance_api_client/src/model/category_entry_snapshot.dart';
import 'package:finance_api_client/src/model/create_monthly_close_request.dart';
import 'package:finance_api_client/src/model/currency_breakdown_row.dart';
import 'package:finance_api_client/src/model/dashboard_summary.dart';
import 'package:finance_api_client/src/model/expense_extraction_response.dart';
import 'package:finance_api_client/src/model/extracted_transaction.dart';
import 'package:finance_api_client/src/model/fund.dart';
import 'package:finance_api_client/src/model/fund_allocation_snapshot.dart';
import 'package:finance_api_client/src/model/get_local_expense_sync200_response.dart';
import 'package:finance_api_client/src/model/get_me200_response.dart';
import 'package:finance_api_client/src/model/get_monthly_close200_response.dart';
import 'package:finance_api_client/src/model/list_categories200_response.dart';
import 'package:finance_api_client/src/model/list_funds200_response.dart';
import 'package:finance_api_client/src/model/list_monthly_closes200_response.dart';
import 'package:finance_api_client/src/model/local_expense_sync_category_entry.dart';
import 'package:finance_api_client/src/model/local_expense_sync_draft.dart';
import 'package:finance_api_client/src/model/login_request.dart';
import 'package:finance_api_client/src/model/login_response.dart';
import 'package:finance_api_client/src/model/money_amount.dart';
import 'package:finance_api_client/src/model/monthly_close.dart';
import 'package:finance_api_client/src/model/put_local_expense_sync_request.dart';
import 'package:finance_api_client/src/model/quick_add_expense_request.dart';
import 'package:finance_api_client/src/model/sync_local_expenses200_response.dart';

part 'serializers.g.dart';

@SerializersFor([
  AuthenticatedUser,
  Category,
  CategoryEntryInput,
  CategoryEntrySnapshot,
  CreateMonthlyCloseRequest,
  CurrencyBreakdownRow,
  DashboardSummary,
  ExpenseExtractionResponse,
  ExtractedTransaction,
  Fund,
  FundAllocationSnapshot,
  GetLocalExpenseSync200Response,
  GetMe200Response,
  GetMonthlyClose200Response,
  ListCategories200Response,
  ListFunds200Response,
  ListMonthlyCloses200Response,
  LocalExpenseSyncCategoryEntry,
  LocalExpenseSyncDraft,
  LoginRequest,
  LoginResponse,
  MoneyAmount,
  MonthlyClose,
  PutLocalExpenseSyncRequest,
  QuickAddExpenseRequest,
  SyncLocalExpenses200Response,
])
Serializers serializers = (_$serializers.toBuilder()
      ..addBuilderFactory(
        const FullType(BuiltList, [FullType(ExtractedTransaction)]),
        () => ListBuilder<ExtractedTransaction>(),
      )
      ..addBuilderFactory(
        const FullType(BuiltList, [FullType(Fund)]),
        () => ListBuilder<Fund>(),
      )
      ..addBuilderFactory(
        const FullType(BuiltList, [FullType(CategoryEntrySnapshot)]),
        () => ListBuilder<CategoryEntrySnapshot>(),
      )
      ..addBuilderFactory(
        const FullType(BuiltList, [FullType(LocalExpenseSyncCategoryEntry)]),
        () => ListBuilder<LocalExpenseSyncCategoryEntry>(),
      )
      ..addBuilderFactory(
        const FullType(BuiltList, [FullType(FundAllocationSnapshot)]),
        () => ListBuilder<FundAllocationSnapshot>(),
      )
      ..addBuilderFactory(
        const FullType(BuiltList, [FullType(CategoryEntryInput)]),
        () => ListBuilder<CategoryEntryInput>(),
      )
      ..addBuilderFactory(
        const FullType(BuiltList, [FullType(MonthlyClose)]),
        () => ListBuilder<MonthlyClose>(),
      )
      ..addBuilderFactory(
        const FullType(BuiltList, [FullType(Category)]),
        () => ListBuilder<Category>(),
      )
      ..addBuilderFactory(
        const FullType(BuiltList, [FullType(MoneyAmount)]),
        () => ListBuilder<MoneyAmount>(),
      )
      ..addBuilderFactory(
        const FullType(BuiltList, [FullType(CurrencyBreakdownRow)]),
        () => ListBuilder<CurrencyBreakdownRow>(),
      )
      ..add(const OneOfSerializer())
      ..add(const AnyOfSerializer())
      ..add(const DateSerializer())
      ..add(Iso8601DateTimeSerializer())
    ).build();

Serializers standardSerializers =
    (serializers.toBuilder()..addPlugin(StandardJsonPlugin())).build();
