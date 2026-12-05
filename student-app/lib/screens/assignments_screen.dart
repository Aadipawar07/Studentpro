import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import 'package:url_launcher/url_launcher.dart';

import '../widgets/date_range_filter_bar.dart';
import '../widgets/student_screen_widgets.dart';
import 'student_api_screen.dart';

class AssignmentsScreen extends StudentApiScreen {
  const AssignmentsScreen({super.key, required super.student});

  @override
  String get endpoint => '/assignments';

  @override
  String get filterField => 'batchName';

  @override
  StudentApiScreenState createState() => _AssignmentsScreenState();
}

class _AssignmentsScreenState extends StudentApiScreenState {
  DateTime? _startDate;
  DateTime? _endDate;

  @override
  Widget build(BuildContext context) {
    final filtered = records.where((record) {
      final date = parseStudentDate(record['dueDate']);
      if (date == null) return false;
      if (_startDate != null && date.isBefore(_dayStart(_startDate!))) {
        return false;
      }
      if (_endDate != null && date.isAfter(_dayEnd(_endDate!))) {
        return false;
      }
      return true;
    }).toList();
    final grouped = groupStudentRecordsByDate(filtered, 'dueDate');
    final children = <Widget>[
      DateRangeFilterBar(
        startDate: _startDate,
        endDate: _endDate,
        onRangeChanged: (startDate, endDate) {
          setState(() {
            _startDate = startDate;
            _endDate = endDate;
          });
        },
      ),
      const SizedBox(height: 8),
      ...apiStatusWidgets,
    ];

    if (canShowEmptyState || (!isLoading && loadError == null && filtered.isEmpty)) {
      children.add(
        const StudentEmptyState(
          message: 'No more assignments',
          icon: Icons.assignment_outlined,
        ),
      );
    } else {
      for (final group in grouped.entries) {
        children.add(StudentDateHeader(date: group.key));
        for (final assignment in group.value) {
          children.add(
            StudentCard(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    assignment['title']?.toString() ?? 'Assignment',
                    style: const TextStyle(
                      color: Color(0xFF292832),
                      fontSize: 15,
                      fontWeight: FontWeight.w700,
                    ),
                  ),
                  const SizedBox(height: 7),
                  Text(
                    assignment['subject']?.toString() ?? '',
                    style: const TextStyle(
                      color: Color(0xFF777681),
                      fontSize: 13,
                    ),
                  ),
                  const SizedBox(height: 5),
                  Text(
                    'Due ${DateFormat('d MMM yyyy').format(group.key)}',
                    style: const TextStyle(
                      color: Color(0xFF777681),
                      fontSize: 12,
                    ),
                  ),
                  const SizedBox(height: 12),
                  SizedBox(
                    width: double.infinity,
                    child: OutlinedButton.icon(
                      onPressed: () => _openFile(
                        context,
                        assignment['fileUrl']?.toString() ?? '',
                      ),
                      icon: const Icon(Icons.open_in_new_rounded, size: 17),
                      label: const Text('Open assignment'),
                      style: OutlinedButton.styleFrom(
                        foregroundColor: studentPurple,
                        side: const BorderSide(color: Color(0xFFDCD7EC)),
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(12),
                        ),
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

  Future<void> _openFile(BuildContext context, String fileUrl) async {
    final uri = Uri.tryParse(fileUrl);
    if (uri == null || !{'http', 'https'}.contains(uri.scheme)) {
      _showMessage(context, 'This assignment link is not valid.');
      return;
    }

    try {
      final opened = await launchUrl(
        uri,
        mode: LaunchMode.externalApplication,
      );
      if (!opened && context.mounted) {
        _showMessage(context, 'Could not open this assignment link.');
      }
    } catch (error) {
      if (context.mounted) {
        _showMessage(context, 'Could not open this assignment: $error');
      }
    }
  }

  void _showMessage(BuildContext context, String message) {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(content: Text(message), behavior: SnackBarBehavior.floating),
    );
  }

  static DateTime _dayStart(DateTime date) =>
      DateTime(date.year, date.month, date.day);

  static DateTime _dayEnd(DateTime date) =>
      DateTime(date.year, date.month, date.day, 23, 59, 59, 999);
}
