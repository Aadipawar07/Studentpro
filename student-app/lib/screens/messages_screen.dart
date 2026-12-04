import 'package:flutter/material.dart';

import '../widgets/student_screen_widgets.dart';
import 'student_api_screen.dart';

class MessagesScreen extends StudentApiScreen {
  const MessagesScreen({super.key, required super.student});

  @override
  String get endpoint => '/messages';

  @override
  String get filterField => 'studentId';

  @override
  StudentApiScreenState createState() => _MessagesScreenState();
}

class _MessagesScreenState extends StudentApiScreenState {
  @override
  Widget build(BuildContext context) {
    final grouped = groupStudentRecordsByDate(records, 'sentAt');
    final children = <Widget>[...apiStatusWidgets];

    if (canShowEmptyState) {
      children.add(
        const StudentEmptyState(
          message: 'No messages yet.',
          icon: Icons.chat_bubble_outline_rounded,
        ),
      );
    } else {
      for (final group in grouped.entries) {
        children.add(
          StudentDateHeader(date: group.key, showYesterday: true),
        );
        for (final message in group.value) {
          children.add(
            StudentCard(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  Text(
                    message['body']?.toString() ?? '',
                    style: const TextStyle(
                      color: Color(0xFF33323B),
                      fontSize: 14,
                      height: 1.55,
                    ),
                  ),
                  const SizedBox(height: 12),
                  Align(
                    alignment: Alignment.bottomRight,
                    child: Text(
                      formatStudentTime(message['sentAt']),
                      style: const TextStyle(
                        color: Color(0xFF92919A),
                        fontSize: 11,
                        fontWeight: FontWeight.w500,
                      ),
                    ),
                  ),
                ],
              ),
            ),
          );
        }
      }
    }

    return buildRefreshList(children);
  }
}
