import 'package:dio/dio.dart';
import 'package:finance_api_client/finance_api_client.dart';
import 'package:shared_preferences/shared_preferences.dart';

/// Base URL is overridable at build/run time:
///   flutter run --dart-define=API_BASE_URL=https://api.finance.example.com
const String _apiBaseUrl = String.fromEnvironment(
  'API_BASE_URL',
  defaultValue: 'http://localhost:4000',
);

const _tokenStorageKey = 'finance_auth_token';

/// Thin wrapper around the generated client: owns the bearer token and
/// exposes the same DefaultApi the generated code produces, so no domain
/// logic is reimplemented here. Token is cached via shared_preferences
/// rather than OS keychain storage — this is a single-user personal app
/// with an already-simple auth model (see the web app's own plain
/// httpOnly-cookie/JWT setup), and keychain storage on Linux desktop pulls
/// in a libsecret system dependency that isn't worth requiring here.
class ApiClient {
  ApiClient({SharedPreferencesAsync? storage})
      : _storage = storage ?? SharedPreferencesAsync(),
        _client = FinanceApiClient(
          basePathOverride: _apiBaseUrl,
          // The generated client's own default Dio (connectTimeout 5s,
          // receiveTimeout 3s) is fine for ordinary CRUD calls but far too
          // short for /expenses/extract, which waits on an LLM inference
          // call that can genuinely take 10-20+ seconds (longer on a cold
          // model, or a busy CPU-only Ollama pod) — the phone would abort
          // client-side while the server kept working and finished anyway.
          dio: Dio(BaseOptions(
            baseUrl: _apiBaseUrl,
            connectTimeout: const Duration(seconds: 10),
            receiveTimeout: const Duration(seconds: 90),
            sendTimeout: const Duration(seconds: 30),
          )),
          interceptors: [
            OAuthInterceptor(),
            BasicAuthInterceptor(),
            BearerAuthInterceptor(),
            ApiKeyAuthInterceptor(),
            LogInterceptor(requestBody: true, responseBody: true),
          ],
        ) {
    // ignore: avoid_print
    print('[ApiClient] base URL = $_apiBaseUrl');
  }

  final SharedPreferencesAsync _storage;
  final FinanceApiClient _client;

  DefaultApi get api => _client.getDefaultApi();

  Future<void> restoreToken() async {
    final token = await _storage.getString(_tokenStorageKey);
    if (token != null) {
      _client.setBearerAuth('bearerAuth', token);
    }
  }

  Future<void> setToken(String token) async {
    await _storage.setString(_tokenStorageKey, token);
    _client.setBearerAuth('bearerAuth', token);
  }

  Future<void> clearToken() async {
    await _storage.remove(_tokenStorageKey);
    _client.removeBearerAuth('bearerAuth');
  }

  Future<bool> hasStoredToken() async {
    return (await _storage.getString(_tokenStorageKey)) != null;
  }
}
