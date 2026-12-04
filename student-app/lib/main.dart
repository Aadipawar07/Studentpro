import 'package:flutter/material.dart';

import 'screens/login_screen.dart';
import 'screens/student_shell.dart';
import 'services/account_service.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  runApp(const StudentPortalApp());
}

class StudentPortalApp extends StatefulWidget {
  const StudentPortalApp({super.key});

  @override
  State<StudentPortalApp> createState() => _StudentPortalAppState();
}

class _StudentPortalAppState extends State<StudentPortalApp> {
  static const Color _primaryPurple = Color(0xFF5E49A6);
  Map<String, dynamic>? _activeStudent;
  bool _isRestoringAccount = true;
  String? _restoreError;

  @override
  void initState() {
    super.initState();
    _restoreActiveAccount();
  }

  Future<void> _restoreActiveAccount() async {
    try {
      final student = await AccountService.getActiveStudent();
      if (!mounted) return;
      setState(() {
        _activeStudent = student;
        _restoreError = null;
        _isRestoringAccount = false;
      });
    } catch (error) {
      if (!mounted) return;
      setState(() {
        _restoreError = 'Could not load your saved account: $error';
        _isRestoringAccount = false;
      });
    }
  }

  void _handleLogin(Map<String, dynamic> student) {
    setState(() {
      _activeStudent = student;
      _restoreError = null;
    });
  }

  Future<void> _handleLogout() async {
    await AccountService.logout();
    if (!mounted) return;
    setState(() => _activeStudent = null);
  }

  void _handleAccountSwitch(Map<String, dynamic> student) {
    setState(() => _activeStudent = student);
  }

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      debugShowCheckedModeBanner: false,
      title: 'Trident Crew Student Portal',
      theme: ThemeData(
        useMaterial3: true,
        colorScheme: ColorScheme.fromSeed(
          seedColor: _primaryPurple,
          brightness: Brightness.light,
        ).copyWith(
          primary: _primaryPurple,
          surface: Colors.white,
        ),
        scaffoldBackgroundColor: const Color(0xFFF5F5F7),
        fontFamily: 'Roboto',
      ),
      home: _buildHome(),
    );
  }

  Widget _buildHome() {
    if (_isRestoringAccount) {
      return const Scaffold(
        backgroundColor: Color(0xFFF5F5F7),
        body: Center(
          child: CircularProgressIndicator(color: Color(0xFF5E49A6)),
        ),
      );
    }

    if (_restoreError != null) {
      return Scaffold(
        backgroundColor: const Color(0xFFF5F5F7),
        body: Center(
          child: Padding(
            padding: const EdgeInsets.all(24),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                const Icon(
                  Icons.error_outline_rounded,
                  color: Color(0xFFB42318),
                  size: 32,
                ),
                const SizedBox(height: 12),
                Text(_restoreError!, textAlign: TextAlign.center),
                const SizedBox(height: 16),
                FilledButton(
                  onPressed: () {
                    setState(() {
                      _isRestoringAccount = true;
                      _restoreError = null;
                    });
                    _restoreActiveAccount();
                  },
                  child: const Text('Try again'),
                ),
              ],
            ),
          ),
        ),
      );
    }

    final student = _activeStudent;
    if (student == null) {
      return LoginScreen(onLogin: _handleLogin);
    }

    return StudentShell(
      student: student,
      onLogout: _handleLogout,
      onAccountSwitch: _handleAccountSwitch,
    );
  }
}
