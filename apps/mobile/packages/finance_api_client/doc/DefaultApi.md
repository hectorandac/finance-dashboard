# finance_api_client.api.DefaultApi

## Load the API package
```dart
import 'package:finance_api_client/api.dart';
```

All URIs are relative to *http://localhost:4000*

Method | HTTP request | Description
------------- | ------------- | -------------
[**createMonthlyClose**](DefaultApi.md#createmonthlyclose) | **POST** /monthly-closes | 
[**extractExpense**](DefaultApi.md#extractexpense) | **POST** /expenses/extract | 
[**getDashboardSummary**](DefaultApi.md#getdashboardsummary) | **GET** /dashboard/summary | 
[**getLocalExpenseSync**](DefaultApi.md#getlocalexpensesync) | **GET** /local-expense-sync/{month} | 
[**getMe**](DefaultApi.md#getme) | **GET** /auth/me | 
[**getMonthlyClose**](DefaultApi.md#getmonthlyclose) | **GET** /monthly-closes/{month} | 
[**listCategories**](DefaultApi.md#listcategories) | **GET** /categories | 
[**listFunds**](DefaultApi.md#listfunds) | **GET** /funds | 
[**listMonthlyCloses**](DefaultApi.md#listmonthlycloses) | **GET** /monthly-closes | 
[**login**](DefaultApi.md#login) | **POST** /auth/login | 
[**quickAddExpense**](DefaultApi.md#quickaddexpense) | **POST** /monthly-closes/{month}/quick-add | 
[**syncLocalExpenses**](DefaultApi.md#synclocalexpenses) | **PUT** /local-expense-sync/{month} | 


# **createMonthlyClose**
> GetMonthlyClose200Response createMonthlyClose(createMonthlyCloseRequest)



### Example
```dart
import 'package:finance_api_client/api.dart';

final api = FinanceApiClient().getDefaultApi();
final CreateMonthlyCloseRequest createMonthlyCloseRequest = ; // CreateMonthlyCloseRequest | 

try {
    final response = api.createMonthlyClose(createMonthlyCloseRequest);
    print(response);
} on DioException catch (e) {
    print('Exception when calling DefaultApi->createMonthlyClose: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **createMonthlyCloseRequest** | [**CreateMonthlyCloseRequest**](CreateMonthlyCloseRequest.md)|  | 

### Return type

[**GetMonthlyClose200Response**](GetMonthlyClose200Response.md)

### Authorization

[bearerAuth](../README.md#bearerAuth)

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: application/json

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **extractExpense**
> ExpenseExtractionResponse extractExpense(image)



### Example
```dart
import 'package:finance_api_client/api.dart';

final api = FinanceApiClient().getDefaultApi();
final MultipartFile image = BINARY_DATA_HERE; // MultipartFile | 

try {
    final response = api.extractExpense(image);
    print(response);
} on DioException catch (e) {
    print('Exception when calling DefaultApi->extractExpense: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **image** | **MultipartFile**|  | 

### Return type

[**ExpenseExtractionResponse**](ExpenseExtractionResponse.md)

### Authorization

[bearerAuth](../README.md#bearerAuth)

### HTTP request headers

 - **Content-Type**: multipart/form-data
 - **Accept**: application/json

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **getDashboardSummary**
> DashboardSummary getDashboardSummary(currency)



### Example
```dart
import 'package:finance_api_client/api.dart';

final api = FinanceApiClient().getDefaultApi();
final String currency = currency_example; // String | 

try {
    final response = api.getDashboardSummary(currency);
    print(response);
} on DioException catch (e) {
    print('Exception when calling DefaultApi->getDashboardSummary: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **currency** | **String**|  | [optional] 

### Return type

[**DashboardSummary**](DashboardSummary.md)

### Authorization

[bearerAuth](../README.md#bearerAuth)

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **getLocalExpenseSync**
> GetLocalExpenseSync200Response getLocalExpenseSync(month)



### Example
```dart
import 'package:finance_api_client/api.dart';

final api = FinanceApiClient().getDefaultApi();
final String month = month_example; // String | 

try {
    final response = api.getLocalExpenseSync(month);
    print(response);
} on DioException catch (e) {
    print('Exception when calling DefaultApi->getLocalExpenseSync: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **month** | **String**|  | 

### Return type

[**GetLocalExpenseSync200Response**](GetLocalExpenseSync200Response.md)

### Authorization

[bearerAuth](../README.md#bearerAuth)

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **getMe**
> GetMe200Response getMe()



### Example
```dart
import 'package:finance_api_client/api.dart';

final api = FinanceApiClient().getDefaultApi();

try {
    final response = api.getMe();
    print(response);
} on DioException catch (e) {
    print('Exception when calling DefaultApi->getMe: $e\n');
}
```

### Parameters
This endpoint does not need any parameter.

### Return type

[**GetMe200Response**](GetMe200Response.md)

### Authorization

[bearerAuth](../README.md#bearerAuth)

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **getMonthlyClose**
> GetMonthlyClose200Response getMonthlyClose(month)



### Example
```dart
import 'package:finance_api_client/api.dart';

final api = FinanceApiClient().getDefaultApi();
final String month = month_example; // String | 

try {
    final response = api.getMonthlyClose(month);
    print(response);
} on DioException catch (e) {
    print('Exception when calling DefaultApi->getMonthlyClose: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **month** | **String**|  | 

### Return type

[**GetMonthlyClose200Response**](GetMonthlyClose200Response.md)

### Authorization

[bearerAuth](../README.md#bearerAuth)

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **listCategories**
> ListCategories200Response listCategories()



### Example
```dart
import 'package:finance_api_client/api.dart';

final api = FinanceApiClient().getDefaultApi();

try {
    final response = api.listCategories();
    print(response);
} on DioException catch (e) {
    print('Exception when calling DefaultApi->listCategories: $e\n');
}
```

### Parameters
This endpoint does not need any parameter.

### Return type

[**ListCategories200Response**](ListCategories200Response.md)

### Authorization

[bearerAuth](../README.md#bearerAuth)

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **listFunds**
> ListFunds200Response listFunds()



### Example
```dart
import 'package:finance_api_client/api.dart';

final api = FinanceApiClient().getDefaultApi();

try {
    final response = api.listFunds();
    print(response);
} on DioException catch (e) {
    print('Exception when calling DefaultApi->listFunds: $e\n');
}
```

### Parameters
This endpoint does not need any parameter.

### Return type

[**ListFunds200Response**](ListFunds200Response.md)

### Authorization

[bearerAuth](../README.md#bearerAuth)

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **listMonthlyCloses**
> ListMonthlyCloses200Response listMonthlyCloses()



### Example
```dart
import 'package:finance_api_client/api.dart';

final api = FinanceApiClient().getDefaultApi();

try {
    final response = api.listMonthlyCloses();
    print(response);
} on DioException catch (e) {
    print('Exception when calling DefaultApi->listMonthlyCloses: $e\n');
}
```

### Parameters
This endpoint does not need any parameter.

### Return type

[**ListMonthlyCloses200Response**](ListMonthlyCloses200Response.md)

### Authorization

[bearerAuth](../README.md#bearerAuth)

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **login**
> LoginResponse login(loginRequest)



### Example
```dart
import 'package:finance_api_client/api.dart';

final api = FinanceApiClient().getDefaultApi();
final LoginRequest loginRequest = ; // LoginRequest | 

try {
    final response = api.login(loginRequest);
    print(response);
} on DioException catch (e) {
    print('Exception when calling DefaultApi->login: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **loginRequest** | [**LoginRequest**](LoginRequest.md)|  | 

### Return type

[**LoginResponse**](LoginResponse.md)

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: application/json

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **quickAddExpense**
> GetMonthlyClose200Response quickAddExpense(month, quickAddExpenseRequest)



### Example
```dart
import 'package:finance_api_client/api.dart';

final api = FinanceApiClient().getDefaultApi();
final String month = month_example; // String | 
final QuickAddExpenseRequest quickAddExpenseRequest = ; // QuickAddExpenseRequest | 

try {
    final response = api.quickAddExpense(month, quickAddExpenseRequest);
    print(response);
} on DioException catch (e) {
    print('Exception when calling DefaultApi->quickAddExpense: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **month** | **String**|  | 
 **quickAddExpenseRequest** | [**QuickAddExpenseRequest**](QuickAddExpenseRequest.md)|  | 

### Return type

[**GetMonthlyClose200Response**](GetMonthlyClose200Response.md)

### Authorization

[bearerAuth](../README.md#bearerAuth)

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: application/json

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **syncLocalExpenses**
> SyncLocalExpenses200Response syncLocalExpenses(month, putLocalExpenseSyncRequest)



### Example
```dart
import 'package:finance_api_client/api.dart';

final api = FinanceApiClient().getDefaultApi();
final String month = month_example; // String | 
final PutLocalExpenseSyncRequest putLocalExpenseSyncRequest = ; // PutLocalExpenseSyncRequest | 

try {
    final response = api.syncLocalExpenses(month, putLocalExpenseSyncRequest);
    print(response);
} on DioException catch (e) {
    print('Exception when calling DefaultApi->syncLocalExpenses: $e\n');
}
```

### Parameters

Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **month** | **String**|  | 
 **putLocalExpenseSyncRequest** | [**PutLocalExpenseSyncRequest**](PutLocalExpenseSyncRequest.md)|  | 

### Return type

[**SyncLocalExpenses200Response**](SyncLocalExpenses200Response.md)

### Authorization

[bearerAuth](../README.md#bearerAuth)

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: application/json

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

