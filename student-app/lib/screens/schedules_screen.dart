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

    if (canShowEmptyState ||
        (!isLoading && loadError == null && filtered.isEmpty)) {
      children.add(
        const StudentEmptyState(
          message: 'No schedules found for this date range.',
          icon: Icons.calendar_month_outlined,
        ),
      );
    } else {
      for (final group in grouped.entries) {
        children.add(
          StudentDateHeader(
            date: group.key,
            format: 'dd MMM yyyy',
            fontSize: 16,
            padding: const EdgeInsets.fromLTRB(8, 20, 8, 14),
          ),
        );
        for (final schedule in group.value) {
          final isTest = schedule['type'] == 'Test';
          final topics = _asList(schedule['topics']).join(', ');
          final facultyName = schedule['facultyName']?.toString().trim() ?? '';
          children.add(
            StudentCard(
              padding: const EdgeInsets.symmetric(
                horizontal: 14,
                vertical: 12,
              ),
              margin: const EdgeInsets.only(bottom: 12),
              child: Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Container(
                    width: 36,
                    height: 36,
                    decoration: const BoxDecoration(
                      color: studentPurple,
                      shape: BoxShape.circle,
                    ),
                    child: Icon(
                      isTest ? Icons.edit_rounded : Icons.menu_book_rounded,
                      size: 20,
                      color: Colors.white,
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          schedule['subject']?.toString() ?? 'Class',
                          style: const TextStyle(
                            color: Color(0xFF222222),
                            fontSize: 16,
                            fontWeight: FontWeight.w400,
                          ),
                        ),
                        const SizedBox(height: 2),
                        Text(
                          '${schedule['type'] ?? 'Lecture'} • ${schedule['startTime'] ?? ''} - ${schedule['endTime'] ?? ''}',
                          style: const TextStyle(
                            color: Color(0xFF292929),
                            fontSize: 14,
                            height: 1.35,
                          ),
                        ),
                        if (facultyName.isNotEmpty) ...[
                          const SizedBox(height: 2),
                          Text(
                            facultyName,
                            style: const TextStyle(
                              color: Color(0xFF292929),
                              fontSize: 14,
                              height: 1.35,
                            ),
                          ),
                        ],
                        const SizedBox(height: 2),
                        Text(
                          topics.isEmpty ? 'Topics:' : 'Topics: $topics',
                          style: const TextStyle(
                            color: Color(0xFF292929),
                            fontSize: 14,
                            height: 1.35,
                          ),
                        ),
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

    return buildRefreshList(
      children,
      padding: const EdgeInsets.fromLTRB(12, 12, 12, 24),
    );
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
}
