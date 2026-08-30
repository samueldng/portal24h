import 'dart:convert';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:http/http.dart' as http;
import 'models.dart';

class ApiException implements Exception {
  final String message;
  ApiException(this.message);
  @override
  String toString() => message;
}

/// Talks to the Portal 24h Next.js API using Bearer-token auth (the same
/// backend the web admin/PDV use via httpOnly cookies).
class ApiClient {
  ApiClient._();
  static final ApiClient instance = ApiClient._();

  static const _storage = FlutterSecureStorage();
  static const _tokenKey = 'portal24h_token';
  static const _serverUrlKey = 'portal24h_server_url';

  String? _token;
  String? _baseUrl;

  Future<String?> loadServerUrl() async {
    _baseUrl ??= await _storage.read(key: _serverUrlKey);
    return _baseUrl;
  }

  Future<void> setServerUrl(String url) async {
    final normalized = url.trim().replaceAll(RegExp(r'/+$'), '');
    _baseUrl = normalized;
    await _storage.write(key: _serverUrlKey, value: normalized);
  }

  Future<String?> loadToken() async {
    _token ??= await _storage.read(key: _tokenKey);
    return _token;
  }

  Future<void> _saveToken(String token) async {
    _token = token;
    await _storage.write(key: _tokenKey, value: token);
  }

  Future<void> logout() async {
    _token = null;
    await _storage.delete(key: _tokenKey);
  }

  Uri _uri(String path) => Uri.parse('${_baseUrl!}$path');

  Map<String, String> get _headers => {
        'Content-Type': 'application/json',
        if (_token != null) 'Authorization': 'Bearer $_token',
      };

  Future<Map<String, dynamic>> _decode(http.Response res) async {
    Map<String, dynamic> body;
    try {
      body = jsonDecode(res.body) as Map<String, dynamic>;
    } catch (_) {
      throw ApiException('Resposta inválida do servidor (${res.statusCode}).');
    }
    if (res.statusCode < 200 || res.statusCode >= 300) {
      throw ApiException(body['error'] as String? ?? 'Erro (${res.statusCode}).');
    }
    return body;
  }

  Future<Session> login(String email, String password) async {
    final res = await http
        .post(
          _uri('/api/auth/login'),
          headers: {'Content-Type': 'application/json'},
          body: jsonEncode({'email': email, 'password': password}),
        )
        .timeout(const Duration(seconds: 15));

    final body = await _decode(res);
    final token = body['token'] as String;
    await _saveToken(token);
    return Session(token: token, name: body['name'] as String, role: body['role'] as String);
  }

  Future<List<Product>> getProducts() async {
    final res = await http.get(_uri('/api/products'), headers: _headers);
    if (res.statusCode == 401) throw ApiException('Sessão expirada. Faça login novamente.');
    if (res.statusCode < 200 || res.statusCode >= 300) {
      throw ApiException('Não foi possível carregar os produtos.');
    }
    final list = jsonDecode(res.body) as List<dynamic>;
    return list.map((e) => Product.fromJson(e as Map<String, dynamic>)).toList();
  }

  Future<Product?> findByBarcode(String code) async {
    final res = await http.get(_uri('/api/products/barcode/$code'), headers: _headers);
    if (res.statusCode == 404) return null;
    final body = await _decode(res);
    return Product.fromJson(body);
  }

  Future<void> createOrder(List<CartItem> items) async {
    final res = await http.post(
      _uri('/api/orders'),
      headers: _headers,
      body: jsonEncode({
        'items': items
            .map((i) => {'productId': i.product.id, 'quantity': i.quantity})
            .toList(),
      }),
    );
    await _decode(res);
  }
}
