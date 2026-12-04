import 'package:flutter/material.dart';

class AppDrawer extends StatelessWidget {
  const AppDrawer({
    super.key,
    required this.student,
    required this.selectedItem,
    required this.onSelect,
    this.onLogout,
  });

  final Map<String, dynamic>? student;
  final String selectedItem;
  final ValueChanged<String> onSelect;
  final VoidCallback? onLogout;

  static const List<_DrawerDestination> _destinations = [
    _DrawerDestination('Messages', Icons.chat_bubble_outline_rounded),
    _DrawerDestination('Schedules', Icons.calendar_month_outlined),
    _DrawerDestination('Attendances', Icons.fact_check_outlined),
    _DrawerDestination('Punches', Icons.fingerprint_rounded),
    _DrawerDestination('Performances', Icons.bar_chart_rounded),
    _DrawerDestination('Assignments', Icons.assignment_outlined),
    _DrawerDestination('Documents', Icons.description_outlined),
    _DrawerDestination('Videos', Icons.ondemand_video_outlined),
    _DrawerDestination('Feedback', Icons.feedback_outlined),
    _DrawerDestination('Profile', Icons.person_outline_rounded),
    _DrawerDestination('Accounts', Icons.switch_account_outlined),
  ];

  @override
  Widget build(BuildContext context) {
    final fullName = student?['fullName']?.toString() ?? 'Student';
    final instituteName = student?['instituteName']?.toString() ?? 'Student portal';

    return Drawer(
      backgroundColor: Colors.white,
      child: SafeArea(
        child: Column(
          children: [
            Padding(
              padding: const EdgeInsets.fromLTRB(20, 20, 16, 20),
              child: Row(
                children: [
                  CircleAvatar(
                    radius: 25,
                    backgroundColor: const Color(0xFFE8E8EC),
                    child: Icon(
                      Icons.person_rounded,
                      size: 27,
                      color: Colors.grey.shade600,
                    ),
                  ),
                  const SizedBox(width: 13),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          fullName,
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: const TextStyle(
                            color: Color(0xFF24232C),
                            fontSize: 15,
                            fontWeight: FontWeight.w700,
                          ),
                        ),
                        const SizedBox(height: 3),
                        Text(
                          instituteName,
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
            const Divider(height: 1, color: Color(0xFFECEBF0)),
            Expanded(
              child: ListView(
                padding: const EdgeInsets.fromLTRB(12, 12, 12, 16),
                children: [
                  for (final destination in _destinations)
                    Padding(
                      padding: const EdgeInsets.symmetric(vertical: 2),
                      child: ListTile(
                        selected: selectedItem == destination.label,
                        selectedColor: const Color(0xFF5E49A6),
                        selectedTileColor: const Color(0xFFF0EDFA),
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(12),
                        ),
                        leading: Icon(destination.icon, size: 21),
                        title: Text(
                          destination.label,
                          style: const TextStyle(
                            fontSize: 14,
                            fontWeight: FontWeight.w500,
                          ),
                        ),
                        onTap: () {
                          Navigator.of(context).pop();
                          onSelect(destination.label);
                        },
                      ),
                    ),
                ],
              ),
            ),
            if (onLogout != null) ...[
              const Divider(height: 1, color: Color(0xFFECEBF0)),
              Padding(
                padding: const EdgeInsets.fromLTRB(12, 10, 12, 12),
                child: ListTile(
                  leading: const Icon(Icons.logout_rounded, size: 20),
                  title: const Text(
                    'Log out',
                    style: TextStyle(fontSize: 14, fontWeight: FontWeight.w500),
                  ),
                  textColor: const Color(0xFF777681),
                  onTap: () {
                    Navigator.of(context).pop();
                    onLogout?.call();
                  },
                ),
              ),
            ],
          ],
        ),
      ),
    );
  }
}

class _DrawerDestination {
  const _DrawerDestination(this.label, this.icon);

  final String label;
  final IconData icon;
}
