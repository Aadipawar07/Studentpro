import 'dart:async';

import 'package:flutter/material.dart';
import 'package:intl/intl.dart';

import '../config/api_config.dart';
import '../services/account_service.dart';
import '../widgets/student_screen_widgets.dart';

class ProfileScreen extends StatefulWidget {
  const ProfileScreen({
    super.key,
    required this.student,
    required this.onLogout,
    this.onStudentUpdated,
  });

  final Map<String, dynamic> student;
  final Future<void> Function() onLogout;
  final ValueChanged<Map<String, dynamic>>? onStudentUpdated;

  @override
  State<ProfileScreen> createState() => _ProfileScreenState();
}

class _ProfileScreenState extends State<ProfileScreen> {
  late Map<String, dynamic> _student;
  String? _loadError;
  bool _isRefreshing = false;

  @override
  void initState() {
    super.initState();
    _student = Map<String, dynamic>.from(widget.student);
    _scheduleRefresh();
  }

  @override
  void didUpdateWidget(covariant ProfileScreen oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (studentProfileId(oldWidget.student) != studentProfileId(widget.student)) {
      _student = Map<String, dynamic>.from(widget.student);
      _scheduleRefresh();
    }
  }

  void _scheduleRefresh() {
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (mounted) unawaited(_refresh());
    });
  }

  Future<void> _refresh() async {
    setState(() {
      _isRefreshing = true;
      _loadError = null;
    });
    try {
      final response = await ApiConfig.get(
        '/students/${studentProfileId(_student)}',
      );
      if (response is! Map) {
        throw const ApiException('The portal returned an invalid student profile.');
      }
      final updated = Map<String, dynamic>.from(response);
      await AccountService.addAccount(updated);
      if (!mounted) return;
      setState(() => _student = updated);
      widget.onStudentUpdated?.call(updated);
    } catch (error) {
      if (mounted) setState(() => _loadError = error.toString());
    } finally {
      if (mounted) setState(() => _isRefreshing = false);
    }
  }

  Future<void> _showChangePasswordDialog() async {
    final formKey = GlobalKey<FormState>();
    final currentPassword = TextEditingController();
    final newPassword = TextEditingController();
    final confirmPassword = TextEditingController();

    try {
      await showDialog<void>(
        context: context,
        builder: (dialogContext) {
          var isSaving = false;
          String? dialogError;
          return StatefulBuilder(
            builder: (context, setDialogState) {
              return AlertDialog(
                backgroundColor: Colors.white,
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(16),
                ),
                title: const Text('Change password'),
                content: Form(
                  key: formKey,
                  child: SingleChildScrollView(
                    child: Column(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        _passwordField(
                          controller: currentPassword,
                          label: 'Current password',
                          validator: (value) => (value ?? '').isEmpty
                              ? 'Enter your current password.'
                              : null,
                        ),
                        const SizedBox(height: 13),
                        _passwordField(
                          controller: newPassword,
                          label: 'New password',
                          validator: (value) {
                            final password = value ?? '';
                            if (password.length < 8) {
                              return 'Use at least 8 characters.';
                            }
                            return null;
                          },
                        ),
                        const SizedBox(height: 13),
                        _passwordField(
                          controller: confirmPassword,
                          label: 'Confirm new password',
                          validator: (value) => value != newPassword.text
                              ? 'Passwords do not match.'
                              : null,
                        ),
                        if (dialogError != null) ...[
                          const SizedBox(height: 12),
                          Text(
                            dialogError!,
                            style: const TextStyle(
                              color: Color(0xFFB42318),
                              fontSize: 12,
                            ),
                          ),
                        ],
                      ],
                    ),
                  ),
                ),
                actions: [
                  TextButton(
                    onPressed: isSaving
                        ? null
                        : () => Navigator.of(dialogContext).pop(),
                    child: const Text('Cancel'),
                  ),
                  FilledButton(
                    onPressed: isSaving
                        ? null
                        : () async {
                            if (!formKey.currentState!.validate()) return;
                            setDialogState(() {
                              isSaving = true;
                              dialogError = null;
                            });
                            try {
                              final response = await ApiConfig.post(
                                '/auth/change-password',
                                body: {
                                  'email': _student['email'],
                                  'currentPassword': currentPassword.text,
                                  'newPassword': newPassword.text,
                                },
                              );
                              if (response is! Map || response['student'] is! Map) {
                                throw const ApiException(
                                  'The portal returned an invalid student profile.',
                                );
                              }
                              final updated = Map<String, dynamic>.from(
                                response['student'] as Map,
                              );
                              await AccountService.addAccount(updated);
                              if (!dialogContext.mounted) return;
                              setState(() => _student = updated);
                              widget.onStudentUpdated?.call(updated);
                              Navigator.of(dialogContext).pop();
                              ScaffoldMessenger.of(context).showSnackBar(
                                const SnackBar(
                                  content: Text('Password updated successfully.'),
                                  behavior: SnackBarBehavior.floating,
                                ),
                              );
                            } catch (error) {
                              if (dialogContext.mounted) {
                                setDialogState(() {
                                  isSaving = false;
                                  dialogError = error.toString();
                                });
                              }
                            }
                          },
                    style: FilledButton.styleFrom(
                      backgroundColor: studentPurple,
                    ),
                    child: isSaving
                        ? const SizedBox(
                            width: 18,
                            height: 18,
                            child: CircularProgressIndicator(
                              color: Colors.white,
                              strokeWidth: 2,
                            ),
                          )
                        : const Text('Update'),
                  ),
                ],
              );
            },
          );
        },
      );
    } finally {
      currentPassword.dispose();
      newPassword.dispose();
      confirmPassword.dispose();
    }
  }

  Widget _passwordField({
    required TextEditingController controller,
    required String label,
    required String? Function(String?) validator,
  }) {
    return TextFormField(
      controller: controller,
      obscureText: true,
      validator: validator,
      decoration: InputDecoration(
        labelText: label,
        border: OutlineInputBorder(borderRadius: BorderRadius.circular(12)),
        contentPadding: const EdgeInsets.symmetric(
          horizontal: 13,
          vertical: 13,
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final dob = parseStudentDate(_student['dob']);
    return RefreshIndicator(
      color: studentPurple,
      onRefresh: _refresh,
      child: ListView(
        padding: const EdgeInsets.all(16),
        physics: const AlwaysScrollableScrollPhysics(),
        children: [
          if (_loadError != null)
            StudentErrorState(message: _loadError!, onRetry: _refresh),
          StudentCard(
            child: Row(
              children: [
                CircleAvatar(
                  radius: 30,
                  backgroundColor: const Color(0xFFE8E8EC),
                  child: Icon(
                    Icons.person_rounded,
                    color: Colors.grey.shade600,
                    size: 31,
                  ),
                ),
                const SizedBox(width: 14),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        _student['fullName']?.toString() ?? 'Student',
                        style: const TextStyle(
                          color: Color(0xFF24232C),
                          fontSize: 17,
                          fontWeight: FontWeight.w700,
                        ),
                      ),
                      const SizedBox(height: 4),
                      Text(
                        _student['email']?.toString() ?? '',
                        style: const TextStyle(
                          color: Color(0xFF777681),
                          fontSize: 13,
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
          StudentCard(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text(
                  'Personal Information',
                  style: TextStyle(
                    color: Color(0xFF24232C),
                    fontSize: 15,
                    fontWeight: FontWeight.w700,
                  ),
                ),
                const SizedBox(height: 8),
                _informationRow(
                  Icons.person_outline_rounded,
                  'Full Name',
                  _student['fullName'],
                ),
                _informationRow(
                  Icons.mail_outline_rounded,
                  'Email',
                  _student['email'],
                ),
                _informationRow(
                  Icons.phone_outlined,
                  'Phone',
                  _student['phone'],
                ),
                _informationRow(
                  Icons.cake_outlined,
                  'Date of Birth',
                  dob == null ? null : DateFormat('d MMM yyyy').format(dob),
                ),
                _informationRow(
                  Icons.wc_outlined,
                  'Gender',
                  _student['gender'],
                  isLast: true,
                ),
              ],
            ),
          ),
          StudentCard(
            padding: EdgeInsets.zero,
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Padding(
                  padding: EdgeInsets.fromLTRB(16, 16, 16, 4),
                  child: Text(
                    'Account Settings',
                    style: TextStyle(
                      color: Color(0xFF24232C),
                      fontSize: 15,
                      fontWeight: FontWeight.w700,
                    ),
                  ),
                ),
                ListTile(
                  leading: const Icon(
                    Icons.lock_outline_rounded,
                    color: studentPurple,
                  ),
                  title: const Text('Change Password'),
                  trailing: const Icon(Icons.chevron_right_rounded),
                  onTap: _showChangePasswordDialog,
                ),
                ListTile(
                  leading: const Icon(
                    Icons.logout_rounded,
                    color: Color(0xFFB42318),
                  ),
                  title: const Text(
                    'Logout',
                    style: TextStyle(color: Color(0xFFB42318)),
                  ),
                  onTap: () async {
                    await widget.onLogout();
                  },
                ),
              ],
            ),
          ),
          if (_isRefreshing)
            const Padding(
              padding: EdgeInsets.only(bottom: 12),
              child: Center(
                child: Text(
                  'Refreshing profile…',
                  style: TextStyle(color: Color(0xFF777681), fontSize: 12),
                ),
              ),
            ),
        ],
      ),
    );
  }

  Widget _informationRow(
    IconData icon,
    String label,
    dynamic value, {
    bool isLast = false,
  }) {
    return Container(
      padding: const EdgeInsets.symmetric(vertical: 12),
      decoration: BoxDecoration(
        border: isLast
            ? null
            : const Border(bottom: BorderSide(color: Color(0xFFF0EFF3))),
      ),
      child: Row(
        children: [
          Icon(icon, size: 19, color: const Color(0xFF898892)),
          const SizedBox(width: 12),
          Expanded(
            child: Text(
              label,
              style: const TextStyle(color: Color(0xFF777681), fontSize: 13),
            ),
          ),
          Flexible(
            child: Text(
              value?.toString() ?? '—',
              textAlign: TextAlign.right,
              style: const TextStyle(
                color: Color(0xFF33323B),
                fontSize: 13,
                fontWeight: FontWeight.w600,
              ),
            ),
          ),
        ],
      ),
    );
  }
}
