import 'package:flutter/material.dart';

class AppDrawer extends StatelessWidget {
  const AppDrawer({
    super.key,
    required this.student,
    required this.selectedItem,
    required this.onSelect,
  });

  final Map<String, dynamic>? student;
  final String selectedItem;
  final ValueChanged<String> onSelect;

  static const List<_DrawerDestination> _destinations = [
    _DrawerDestination('Messages', Icons.chat_bubble_rounded),
    _DrawerDestination('Schedules', Icons.event_rounded),
    _DrawerDestination('Attendances', Icons.assignment_turned_in_rounded),
    _DrawerDestination('Punches', Icons.access_time_rounded),
    _DrawerDestination('Performances', Icons.emoji_events_rounded),
    _DrawerDestination('Assignments', Icons.menu_book_rounded),
    _DrawerDestination('Documents', Icons.insert_drive_file_rounded),
    _DrawerDestination('Videos', Icons.videocam_rounded),
    _DrawerDestination('Feedback', Icons.chat_rounded),
    _DrawerDestination('Profile', Icons.person_rounded),
    _DrawerDestination('Accounts', Icons.groups_rounded),
  ];

  @override
  Widget build(BuildContext context) {
    final fullName = student?['fullName']?.toString() ?? 'Student';
    const instituteName = 'Bansal Classes Jalgaon';
    const activeBlue = Color(0xFF1687E8);
    const inactiveGrey = Color(0xFF686868);

    return Drawer(
      backgroundColor: Colors.white,
      child: SafeArea(
        child: Column(
          children: [
            Padding(
              padding: const EdgeInsets.fromLTRB(28, 30, 20, 18),
              child: Align(
                alignment: Alignment.centerLeft,
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const CircleAvatar(
                      radius: 27,
                      backgroundColor: Color(0xFFF4F4F4),
                      child: Icon(
                        Icons.person_rounded,
                        size: 46,
                        color: Color(0xFFE2E2E2),
                      ),
                    ),
                    const SizedBox(height: 8),
                    Text(
                      fullName,
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: const TextStyle(
                        color: Color(0xFF171717),
                        fontSize: 20,
                        fontWeight: FontWeight.w400,
                      ),
                    ),
                    const SizedBox(height: 2),
                    Text(
                      instituteName,
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: const TextStyle(
                        color: Color(0xFF292929),
                        fontSize: 16,
                        fontWeight: FontWeight.w400,
                      ),
                    ),
                  ],
                ),
              ),
            ),
            Expanded(
              child: ListView(
                padding: const EdgeInsets.fromLTRB(10, 4, 10, 12),
                children: [
                  for (final destination in _destinations) ...[
                    ListTile(
                      selected: selectedItem == destination.label,
                      selectedTileColor: const Color(0xFFE3F0FF),
                      minTileHeight: 60,
                      horizontalTitleGap: 24,
                      contentPadding: const EdgeInsets.symmetric(
                        horizontal: 20,
                      ),
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(36),
                      ),
                      leading: Icon(
                        destination.icon,
                        size: 23,
                        color: selectedItem == destination.label
                            ? activeBlue
                            : inactiveGrey,
                      ),
                      title: Text(
                        destination.label,
                        style: TextStyle(
                          color: selectedItem == destination.label
                              ? activeBlue
                              : inactiveGrey,
                          fontSize: 16,
                          fontWeight: FontWeight.w400,
                        ),
                      ),
                      onTap: () {
                        Navigator.of(context).pop();
                        onSelect(destination.label);
                      },
                    ),
                    const SizedBox(height: 2),
                  ],
                ],
              ),
            ),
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
