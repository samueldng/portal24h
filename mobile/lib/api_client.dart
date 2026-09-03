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
  static const _roleKey = 'portal24h_role';
  static const _nameKey = 'portal24h_name';

  String? _token;
  String? _baseUrl;
  String? _role;
  String? _name;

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

  Future<void> _saveSession(String token, String name, String role) async {
    _token = token;
    _name = name;
    _role = role;
    await Future.wait([
      _storage.write(key: _tokenKey, value: token),
      _storage.write(key: _nameKey, value: name),
      _storage.write(key: _roleKey, value: role),
    ]);
  }

  Future<String?> loadRole() async {
    _role ??= await _storage.read(key: _roleKey);
    return _role;
  }

  Future<String?> loadName() async {
    _name ??= await _storage.read(key: _nameKey);
    return _name;
  }

  Future<void> logout() async {
    _token = null;
    _role = null;
    _name = null;
    await Future.wait([
      _storage.delete(key: _tokenKey),
      _storage.delete(key: _roleKey),
      _storage.delete(key: _nameKey),
    ]);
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
    final name = body['name'] as String;
    final role = body['role'] as String;
    await _saveSession(token, name, role);
    return Session(token: token, name: name, role: role);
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

  Future<List<Comanda>> getComandas() async {
    final res = await http.get(_uri('/api/comandas'), headers: _headers);
    if (res.statusCode == 401) throw ApiException('Sessão expirada. Faça login novamente.');
    if (res.statusCode < 200 || res.statusCode >= 300) {
      throw ApiException('Não foi possível carregar as comandas.');
    }
    final list = jsonDecode(res.body) as List<dynamic>;
    return list.map((e) => Comanda.fromJson(e as Map<String, dynamic>)).toList();
  }

  Future<Comanda> getComanda(String id) async {
    final res = await http.get(_uri('/api/comandas/$id'), headers: _headers);
    final body = await _decode(res);
    return Comanda.fromJson(body);
  }

  Future<Comanda> openComanda(int tableNumber) async {
    final res = await http.post(
      _uri('/api/comandas'),
      headers: _headers,
      body: jsonEncode({'tableNumber': tableNumber}),
    );
    final body = await _decode(res);
    return Comanda.fromJson(body);
  }

  Future<Comanda> addComandaItem(String comandaId, String productId, double quantity) async {
    final res = await http.post(
      _uri('/api/comandas/$comandaId/items'),
      headers: _headers,
      body: jsonEncode({'productId': productId, 'quantity': quantity}),
    );
    final body = await _decode(res);
    return Comanda.fromJson(body);
  }

  Future<void> removeComandaItem(String comandaId, String itemId) async {
    final res = await http.delete(
      _uri('/api/comandas/$comandaId/items/$itemId'),
      headers: _headers,
    );
    await _decode(res);
  }

  Future<void> closeComanda(String comandaId) async {
    final res = await http.post(_uri('/api/comandas/$comandaId/close'), headers: _headers);
    await _decode(res);
  }

  Future<void> cancelComanda(String comandaId) async {
    final res = await http.post(_uri('/api/comandas/$comandaId/cancel'), headers: _headers);
    await _decode(res);
  }

  Future<SalesPage> getSalesHistory({
    int page = 1,
    int pageSize = 20,
    DateTime? from,
    DateTime? to,
  }) async {
    final params = {
      'page': '$page',
      'pageSize': '$pageSize',
      if (from != null) 'from': _dateOnly(from),
      if (to != null) 'to': _dateOnly(to),
    };
    final uri = _uri('/api/orders').replace(queryParameters: params);
    final res = await http.get(uri, headers: _headers);
    if (res.statusCode == 403) {
      throw ApiException('Apenas administradores podem ver o histórico de vendas.');
    }
    final body = await _decode(res);
    return SalesPage.fromJson(body);
  }

  String _dateOnly(DateTime date) =>
      '${date.year.toString().padLeft(4, '0')}-${date.month.toString().padLeft(2, '0')}-${date.day.toString().padLeft(2, '0')}';
}
