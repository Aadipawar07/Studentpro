import 'dart:async';
import 'dart:convert';
import 'dart:io';

import 'package:http/http.dart' as http;

class ApiConfig {
  // Override with --dart-define=API_BASE_URL=<HTTPS API URL> for a real device.
  static const String baseUrl = String.fromEnvironment(
    'API_BASE_URL',
    defaultValue: 'http://10.0.2.2:5000/api',
  );
  static const Duration timeout = Duration(seconds: 15);

  static final http.Client _client = http.Client();

  static Future<dynamic> get(
    String path, {
    Map<String, String>? queryParameters,
  }) async {
    final uri = _buildUri(path, queryParameters);
    return _send(() => _client.get(uri, headers: _headers));
  }

  static Future<dynamic> post(
    String path, {
    Object? body,
  }) async {
    final uri = _buildUri(path);
    return _send(
      () => _client.post(
        uri,
        headers: _headers,
        body: jsonEncode(body),
      ),
    );
  }

  static Future<dynamic> put(
    String path, {
    Object? body,
  }) async {
    final uri = _buildUri(path);
    return _send(
      () => _client.put(
        uri,
        headers: _headers,
        body: jsonEncode(body),
      ),
    );
  }

  static Future<dynamic> delete(String path) async {
    final uri = _buildUri(path);
    return _send(() => _client.delete(uri, headers: _headers));
  }

  static const Map<String, String> _headers = {
    'Accept': 'application/json',
    'Content-Type': 'application/json',
  };

  static Uri _buildUri(
    String path, [
    Map<String, String>? queryParameters,
  ]) {
    final normalizedPath = path.startsWith('/') ? path.substring(1) : path;
    final baseUri = Uri.parse('$baseUrl/');
    final uri = baseUri.resolve(normalizedPath);
    if (queryParameters == null || queryParameters.isEmpty) return uri;
    return uri.replace(queryParameters: queryParameters);
  }

  static Future<dynamic> _send(
    Future<http.Response> Function() request,
  ) async {
    late final http.Response response;
    try {
      response = await request().timeout(timeout);
    } on TimeoutException {
      throw const ApiException(
        'The server is taking too long to respond. Please try again.',
      );
    } on SocketException {
      throw const ApiException(
        'Could not connect to the portal. Check your connection and try again.',
      );
    } on HandshakeException {
      throw const ApiException(
        'The secure connection to the portal could not be established.',
      );
    } on http.ClientException {
      throw const ApiException(
        'Could not reach the portal. Please check the server address.',
      );
    }

    dynamic payload;
    if (response.body.isNotEmpty) {
      try {
        payload = jsonDecode(response.body);
      } on FormatException {
        if (response.statusCode >= 200 && response.statusCode < 300) {
          throw const ApiException(
            'The server returned an unreadable response. Please try again.',
          );
        }
      }
    }

    if (response.statusCode < 200 || response.statusCode >= 300) {
      final serverMessage = payload is Map<String, dynamic>
          ? payload['error']?.toString() ?? payload['message']?.toString()
          : null;
      String fallbackMessage;
      if (response.statusCode == 401) {
        fallbackMessage = 'Your login details are incorrect.';
      } else if (response.statusCode == 404) {
        fallbackMessage = 'That portal service could not be found.';
      } else if (response.statusCode >= 500) {
        fallbackMessage =
            'The portal is having trouble. Please try again shortly.';
      } else {
        fallbackMessage = 'The request could not be completed.';
      }
      final message = serverMessage ?? fallbackMessage;
      throw ApiException(message, statusCode: response.statusCode);
    }

    return payload;
  }
}

class ApiException implements Exception {
  const ApiException(this.message, {this.statusCode});

  final String message;
  final int? statusCode;

  @override
  String toString() => message;
}
