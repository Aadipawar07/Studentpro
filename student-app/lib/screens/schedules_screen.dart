import 'package:flutter/material.dart';

import '../widgets/date_range_filter_bar.dart';
import '../widgets/student_screen_widgets.dart';
import 'student_api_screen.dart';

class SchedulesScreen extends StudentApiScreen {
  const SchedulesScreen({super.key, required super.student});

  @override
  String get endpoint => '/schedules';

  @override
  String get filterField => 'batchName';

  @override
  StudentApiScreenState createState() => _SchedulesScreenState();
}

class _SchedulesScreenState extends StudentApiScreenState {
  DateTime? _startDate;
  DateTime? _endDate;

  @override
  Widget build(BuildContext context) {
    final filtered = records.where((record) {
      final date = parseStudentDate(record['date']);
      if (date == null) return false;
      if (_startDate != null && date.isBefore(_dayStart(_startDate!))) {
        return false;
      }
      if (_endDate != null && date.isAfter(_dayEnd(_endDate!))) {
        return false;
      }
      return true;
    }).toList();
    final grouped = groupStudentRecordsByDate(filtered, 'date');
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
          message: 'No schedules found for this date range.',
          icon: Icons.calendar_month_outlined,
        ),
      );
    } else {
      for (final group in grouped.entries) {
        children.add(StudentDateHeader(date: group.key));
        for (final schedule in group.value) {
          final isTest = schedule['type'] == 'Test';
          final topics = _asList(schedule['topics']).join(', ');
          children.add(
            StudentCard(
              child: Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Container(
                    width: 42,
                    height: 42,
                    decoration: const BoxDecoration(
                      color: Color(0xFFF0EDFA),
                      shape: BoxShape.circle,
                    ),
                    child: Icon(
                      isTest ? Icons.edit_outlined : Icons.menu_book_outlined,
                      size: 20,
                      color: studentPurple,
                    ),
                  ),
                  const SizedBox(width: 13),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          schedule['subject']?.toString() ?? 'Class',
                          style: const TextStyle(
                            color: Color(0xFF292832),
                            fontSize: 15,
                            fontWeight: FontWeight.w700,
                          ),
                        ),
                        const SizedBox(height: 4),
                        Text(
                          '${schedule['type'] ?? 'Lecture'} • ${schedule['startTime'] ?? ''} - ${schedule['endTime'] ?? ''}',
                          style: const TextStyle(
                            color: Color(0xFF777681),
                            fontSize: 12,
                          ),
                        ),
                        const SizedBox(height: 10),
                        _detailLine('Faculty', schedule['facultyName']),
                        const SizedBox(height: 5),
                        _detailLine('Topics', topics.isEmpty ? '—' : topics),
                      ],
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

  static DateTime _dayStart(DateTime date) =>
      DateTime(date.year, date.month, date.day);

  static DateTime _dayEnd(DateTime date) =>
      DateTime(date.year, date.month, date.day, 23, 59, 59, 999);

  static List<String> _asList(dynamic value) {
    if (value is List) return value.map((item) => item.toString()).toList();
    if (value == null) return [];
    return [value.toString()];
  }

  Widget _detailLine(String label, dynamic value) {
    return RichText(
      text: TextSpan(
        style: const TextStyle(fontSize: 12, height: 1.4),
        children: [
          TextSpan(
            text: '$label: ',
            style: const TextStyle(
              color: Color(0xFF777681),
              fontWeight: FontWeight.w600,
            ),
          ),
          TextSpan(
            text: value?.toString() ?? '—',
            style: const TextStyle(color: Color(0xFF55545E)),
          ),
        ],
      ),
    );
  }
}
