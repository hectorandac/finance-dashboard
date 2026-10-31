import 'package:dio/dio.dart';
import 'package:finance_api_client/finance_api_client.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'api_client.dart';
import 'local_expense_store.dart';

enum AuthStatus { unknown, authenticated, unauthenticated }

class AuthState {
  const AuthState({this.status = AuthStatus.unknown, this.username, this.error});

  final AuthStatus status;
  final String? username;
  final String? error;

  AuthState copyWith({AuthStatus? status, String? username, String? error}) {
    return AuthState(
      status: status ?? this.status,
      username: username ?? this.username,
      error: error,
    );
  }
}

class AuthController extends StateNotifier<AuthState> {
  /// [autoRestore] is disabled in widget tests to avoid touching real
  /// secure storage / network on construction.
  AuthController(this._apiClient, {bool autoRestore = true}) : super(const AuthState()) {
    if (autoRestore) _restore();
  }

  final ApiClient _apiClient;

  Future<void> _restore() async {
    await _apiClient.restoreToken();
    if (!await _apiClient.hasStoredToken()) {
      state = const AuthState(status: AuthStatus.unauthenticated);
      return;
    }
    try {
      final res = await _apiClient.api.getMe();
      state = AuthState(status: AuthStatus.authenticated, username: res.data?.user?.username);
    } on DioException {
      await _apiClient.clearToken();
      state = const AuthState(status: AuthStatus.unauthenticated);
    }
  }

  Future<void> login(String username, String password) async {
    state = state.copyWith(error: null);
    try {
      print('[Login] calling POST /auth/login ...');
      final res = await _apiClient.api.login(
        loginRequest: LoginRequest((b) => b
          ..username = username
          ..password = password),
      );
      print('[Login] response status=${res.statusCode} data=${res.data}');
      final token = res.data?.token;
      if (token == null) throw Exception('No token returned');
      await _apiClient.setToken(token);
      state = AuthState(status: AuthStatus.authenticated, username: res.data?.user.username);
    } catch (e, st) {
      print('[Login] ERROR: $e');
      print('[Login] STACK: $st');
      String msg;
      if (e is DioException) {
        print('[Login] DioException type=${e.type} status=${e.response?.statusCode} body=${e.response?.data}');
        msg = switch (e.type) {
          DioExceptionType.connectionTimeout ||
          DioExceptionType.sendTimeout ||
          DioExceptionType.receiveTimeout =>
            'Could not reach server',
          DioExceptionType.connectionError => 'Could not reach server',
          _ => e.response?.data?.toString() ?? 'Login failed',
        };
      } else {
        msg = 'Login failed: $e';
      }
      state = state.copyWith(status: AuthStatus.unauthenticated, error: msg);
    }
  }

  Future<void> logout() async {
    await _apiClient.clearToken();
    state = const AuthState(status: AuthStatus.unauthenticated);
  }
}

final apiClientProvider = Provider<ApiClient>((ref) => ApiClient());

final localExpenseStoreProvider = Provider<LocalExpenseStore>((ref) => LocalExpenseStore());

final authControllerProvider = StateNotifierProvider<AuthController, AuthState>((ref) {
  return AuthController(ref.watch(apiClientProvider));
});
