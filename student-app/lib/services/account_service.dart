import 'dart:convert';

import 'package:shared_preferences/shared_preferences.dart';

class AccountService {
  static const String _accountsKey = 'student_accounts';
  static const String _activeStudentIdKey = 'active_student_id';

  static Future<List<Map<String, dynamic>>> getAccounts() async {
    final preferences = await SharedPreferences.getInstance();
    final savedAccounts = preferences.getString(_accountsKey);
    if (savedAccounts == null || savedAccounts.isEmpty) return [];

    final decoded = jsonDecode(savedAccounts);
    if (decoded is! List) {
      throw const FormatException('Saved student accounts have an invalid format.');
    }
    return decoded.map((profile) {
      if (profile is! Map) {
        throw const FormatException('A saved student profile is invalid.');
      }
      return Map<String, dynamic>.from(profile);
    }).toList();
  }

  static Future<String?> getActiveStudentId() async {
    final preferences = await SharedPreferences.getInstance();
    return preferences.getString(_activeStudentIdKey);
  }

  static Future<Map<String, dynamic>?> getActiveStudent() async {
    final activeId = await getActiveStudentId();
    if (activeId == null) return null;

    for (final profile in await getAccounts()) {
      if (_studentId(profile) == activeId) return profile;
    }
    return null;
  }

  static Future<void> addAccount(Map<String, dynamic> profile) async {
    final studentId = _studentId(profile);
    final preferences = await SharedPreferences.getInstance();
    final accounts = await getAccounts();
    accounts.removeWhere((account) => _studentId(account) == studentId);
    accounts.add(Map<String, dynamic>.from(profile));

    await _saveAccounts(preferences, accounts);
    await _setActiveStudent(preferences, studentId);
  }

  static Future<void> switchAccount(String studentId) async {
    final accounts = await getAccounts();
    final hasAccount = accounts.any((profile) => _studentId(profile) == studentId);
    if (!hasAccount) {
      throw StateError('This student account is not saved on this device.');
    }

    final preferences = await SharedPreferences.getInstance();
    await _setActiveStudent(preferences, studentId);
  }

  static Future<void> removeAccount(String studentId) async {
    final preferences = await SharedPreferences.getInstance();
    final accounts = await getAccounts();
    accounts.removeWhere((profile) => _studentId(profile) == studentId);
    await _saveAccounts(preferences, accounts);

    if (await getActiveStudentId() == studentId) {
      await _removeActiveStudent(preferences);
    }
  }

  static Future<void> logout({bool forgetActiveAccount = true}) async {
    final preferences = await SharedPreferences.getInstance();
    final activeId = preferences.getString(_activeStudentIdKey);

    if (forgetActiveAccount && activeId != null) {
      final accounts = await getAccounts();
      accounts.removeWhere((profile) => _studentId(profile) == activeId);
      await _saveAccounts(preferences, accounts);
    }
    await _removeActiveStudent(preferences);
  }

  static Future<void> clearAccounts() async {
    final preferences = await SharedPreferences.getInstance();
    await preferences.remove(_accountsKey);
    await _removeActiveStudent(preferences);
  }

  static String _studentId(Map<String, dynamic> profile) {
    final id = profile['studentId'] ?? profile['_id'] ?? profile['id'];
    if (id == null || id.toString().trim().isEmpty) {
      throw ArgumentError('Student profile must include an id.');
    }
    return id.toString();
  }

  static Future<void> _saveAccounts(
    SharedPreferences preferences,
    List<Map<String, dynamic>> accounts,
  ) async {
    final saved = await preferences.setString(_accountsKey, jsonEncode(accounts));
    if (!saved) throw StateError('Could not save student accounts on this device.');
  }

  static Future<void> _setActiveStudent(
    SharedPreferences preferences,
    String studentId,
  ) async {
    final saved = await preferences.setString(_activeStudentIdKey, studentId);
    if (!saved) throw StateError('Could not select the active student account.');
  }

  static Future<void> _removeActiveStudent(
    SharedPreferences preferences,
  ) async {
    if (!preferences.containsKey(_activeStudentIdKey)) return;
    final removed = await preferences.remove(_activeStudentIdKey);
    if (!removed) throw StateError('Could not log out the active student.');
  }
}
