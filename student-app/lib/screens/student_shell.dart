import 'package:flutter/material.dart';

import '../widgets/app_drawer.dart';
import 'accounts_screen.dart';
import 'assignments_screen.dart';
import 'attendances_screen.dart';
import 'documents_screen.dart';
import 'feedback_screen.dart';
import 'messages_screen.dart';
import 'performances_screen.dart';
import 'punches_screen.dart';
import 'profile_screen.dart';
import 'schedules_screen.dart';
import 'videos_screen.dart';

class StudentShell extends StatefulWidget {
  const StudentShell({
    super.key,
    required this.student,
    required this.onLogout,
    required this.onAccountSwitch,
  });

  final Map<String, dynamic> student;
  final Future<void> Function() onLogout;
  final ValueChanged<Map<String, dynamic>> onAccountSwitch;

  @override
  State<StudentShell> createState() => _StudentShellState();
}

class _StudentShellState extends State<StudentShell> {
  String _selectedSection = 'Messages';

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFFF5F5F7),
      appBar: AppBar(
        backgroundColor: Colors.white,
        surfaceTintColor: Colors.white,
        title: Text(
          _selectedSection,
          style: const TextStyle(
            color: Color(0xFF22212A),
            fontSize: 18,
            fontWeight: FontWeight.w700,
          ),
        ),
      ),
      drawer: AppDrawer(
        student: widget.student,
        selectedItem: _selectedSection,
        onSelect: (section) => setState(() => _selectedSection = section),
        onLogout: widget.onLogout,
      ),
      body: SafeArea(
        top: false,
        child: _buildSelectedScreen(),
      ),
    );
  }

  Widget _buildSelectedScreen() {
    final student = widget.student;
    switch (_selectedSection) {
      case 'Messages':
        return MessagesScreen(student: student);
      case 'Schedules':
        return SchedulesScreen(student: student);
      case 'Attendances':
        return AttendancesScreen(student: student);
      case 'Punches':
        return PunchesScreen(student: student);
      case 'Performances':
        return PerformancesScreen(student: student);
      case 'Assignments':
        return AssignmentsScreen(student: student);
      case 'Documents':
        return DocumentsScreen(student: student);
      case 'Videos':
        return VideosScreen(student: student);
      case 'Feedback':
        return FeedbackScreen(student: student);
      case 'Profile':
        return ProfileScreen(
          student: student,
          onLogout: widget.onLogout,
          onStudentUpdated: widget.onAccountSwitch,
        );
      case 'Accounts':
        return AccountsScreen(
          student: student,
          onAccountSelected: widget.onAccountSwitch,
          onActiveAccountRemoved: widget.onLogout,
        );
      default:
        return const Center(child: Text('This section is unavailable.'));
    }
  }
}
