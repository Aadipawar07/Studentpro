import 'package:flutter/material.dart';

import '../services/account_service.dart';
import '../widgets/student_screen_widgets.dart';
import 'login_screen.dart';

class AccountsScreen extends StatefulWidget {
  const AccountsScreen({
    super.key,
    required this.student,
    required this.onAccountSelected,
    required this.onActiveAccountRemoved,
  });

  final Map<String, dynamic> student;
  final ValueChanged<Map<String, dynamic>> onAccountSelected;
  final Future<void> Function() onActiveAccountRemoved;

  @override
  State<AccountsScreen> createState() => _AccountsScreenState();
}

class _AccountsScreenState extends State<AccountsScreen> {
  List<Map<String, dynamic>> _accounts = [];
  bool _isLoading = true;
  String? _errorMessage;

  @override
  void initState() {
    super.initState();
    _refresh();
  }

  Future<void> _refresh() async {
    setState(() {
      _isLoading = true;
      _errorMessage = null;
    });
    try {
      final accounts = await AccountService.getAccounts();
      if (!mounted) return;
      setState(() => _accounts = accounts);
    } catch (error) {
      if (mounted) setState(() => _errorMessage = error.toString());
    } finally {
      if (mounted) setState(() => _isLoading = false);
    }
  }

  Future<void> _addAccount() async {
    final profile = await Navigator.of(context).push<Map<String, dynamic>>(
      MaterialPageRoute(
        builder: (routeContext) => LoginScreen(
          onLogin: (student) => Navigator.of(routeContext).pop(student),
        ),
      ),
    );
    if (!mounted || profile == null) return;
    widget.onAccountSelected(profile);
    await _refresh();
  }

  Future<void> _switchAccount(Map<String, dynamic> account) async {
    final id = studentProfileId(account);
    if (id.isEmpty) return;
    try {
      await AccountService.switchAccount(id);
      if (mounted) widget.onAccountSelected(account);
    } catch (error) {
      _showMessage('Could not switch accounts: $error');
    }
  }

  Future<void> _deleteAccount(Map<String, dynamic> account) async {
    final name = account['fullName']?.toString() ?? 'this account';
    final shouldDelete = await showDialog<bool>(
      context: context,
      builder: (dialogContext) => AlertDialog(
        backgroundColor: Colors.white,
        title: const Text('Remove account?'),
        content: Text('Remove $name from this device?'),
        actions: [
          TextButton(
            onPressed: () => Navigator.of(dialogContext).pop(false),
            child: const Text('Cancel'),
          ),
          FilledButton(
            onPressed: () => Navigator.of(dialogContext).pop(true),
            style: FilledButton.styleFrom(
              backgroundColor: const Color(0xFFB42318),
            ),
            child: const Text('Remove'),
          ),
        ],
      ),
    );
    if (shouldDelete != true || !mounted) return;

    final id = studentProfileId(account);
    final wasActive = id == studentProfileId(widget.student);
    try {
      await AccountService.removeAccount(id);
      if (!mounted) return;
      if (wasActive) {
        await widget.onActiveAccountRemoved();
      } else {
        await _refresh();
        _showMessage('Account removed from this device.');
      }
    } catch (error) {
      _showMessage('Could not remove this account: $error');
    }
  }

  void _showMessage(String message) {
    if (!mounted) return;
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(content: Text(message), behavior: SnackBarBehavior.floating),
    );
  }

  @override
  Widget build(BuildContext context) {
    final activeId = studentProfileId(widget.student);
    final children = <Widget>[];
    if (_errorMessage != null) {
      children.add(
        StudentErrorState(message: _errorMessage!, onRetry: _refresh),
      );
    }
    if (_isLoading && _accounts.isEmpty) {
      children.add(const StudentLoadingState());
    } else if (_accounts.isEmpty && _errorMessage == null) {
      children.add(
        const StudentEmptyState(
          message: 'No saved accounts found.',
          icon: Icons.switch_account_outlined,
        ),
      );
    } else {
      for (final account in _accounts) {
        final id = studentProfileId(account);
        final isActive = id == activeId;
        children.add(
          StudentCard(
            padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
            child: Row(
              children: [
                Radio<String>(
                  value: id,
                  groupValue: activeId,
                  activeColor: studentPurple,
                  onChanged: isActive ? null : (_) => _switchAccount(account),
                ),
                Expanded(
                  child: InkWell(
                    borderRadius: BorderRadius.circular(8),
                    onTap: isActive ? null : () => _switchAccount(account),
                    child: Padding(
                      padding: const EdgeInsets.symmetric(vertical: 10),
                      child: Row(
                        children: [
                          CircleAvatar(
                            backgroundColor: const Color(0xFFE8E8EC),
                            child: Icon(
                              Icons.person_rounded,
                              color: Colors.grey.shade600,
                            ),
                          ),
                          const SizedBox(width: 12),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  account['fullName']?.toString() ?? 'Student',
                                  maxLines: 1,
                                  overflow: TextOverflow.ellipsis,
                                  style: const TextStyle(
                                    color: Color(0xFF292832),
                                    fontSize: 14,
                                    fontWeight: FontWeight.w600,
                                  ),
                                ),
                                const SizedBox(height: 3),
                                Text(
                                  account['email']?.toString() ?? '',
                                  maxLines: 1,
                                  overflow: TextOverflow.ellipsis,
                                  style: const TextStyle(
                                    color: Color(0xFF777681),
                                    fontSize: 12,
                                  ),
                                ),
                              ],
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                ),
                IconButton(
                  tooltip: 'Remove account',
                  onPressed: () => _deleteAccount(account),
                  icon: const Icon(
                    Icons.delete_outline_rounded,
                    color: Color(0xFFB42318),
                  ),
                ),
              ],
            ),
          ),
        );
      }
    }

    return RefreshIndicator(
      color: studentPurple,
      onRefresh: _refresh,
      child: ListView(
        padding: const EdgeInsets.all(16),
        physics: const AlwaysScrollableScrollPhysics(),
        children: [
          const Padding(
            padding: EdgeInsets.fromLTRB(2, 4, 2, 14),
            child: Text(
              'Switch between student accounts saved on this device.',
              style: TextStyle(color: Color(0xFF777681), height: 1.5),
            ),
          ),
          ...children,
          const SizedBox(height: 8),
          SizedBox(
            width: double.infinity,
            child: FilledButton.icon(
              onPressed: _addAccount,
              icon: const Icon(Icons.person_add_alt_1_rounded),
              label: const Text('Add Account'),
              style: FilledButton.styleFrom(
                backgroundColor: studentPurple,
                foregroundColor: Colors.white,
                minimumSize: const Size.fromHeight(50),
                shape: const StadiumBorder(),
              ),
            ),
          ),
        ],
      ),
    );
  }
}
