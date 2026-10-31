import 'package:test/test.dart';
import 'package:finance_api_client/finance_api_client.dart';


/// tests for DefaultApi
void main() {
  final instance = FinanceApiClient().getDefaultApi();

  group(DefaultApi, () {
    //Future<GetMe200Response> getMe() async
    test('test getMe', () async {
      // TODO
    });

    //Future<GetMonthlyClose200Response> getMonthlyClose(String month) async
    test('test getMonthlyClose', () async {
      // TODO
    });

    //Future<ListCategories200Response> listCategories() async
    test('test listCategories', () async {
      // TODO
    });

    //Future<LoginResponse> login(LoginRequest loginRequest) async
    test('test login', () async {
      // TODO
    });

    //Future<GetMonthlyClose200Response> quickAddExpense(String month, QuickAddExpenseRequest quickAddExpenseRequest) async
    test('test quickAddExpense', () async {
      // TODO
    });

  });
}
