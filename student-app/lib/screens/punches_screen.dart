import 'package:flutter/material.dart';

import '../widgets/date_range_filter_bar.dart';
import '../widgets/student_screen_widgets.dart';
import 'student_api_screen.dart';

class PunchesScreen extends StudentApiScreen {
  const PunchesScreen({super.key, required super.student});

  @override
  String get endpoint => '/punches';

  @override
  String get filterField => 'studentId';

  @override
  StudentApiScreenState createState() => _PunchesScreenState();
}

class _PunchesScreenState extends StudentApiScreenState {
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
          message: 'No more punches',
          icon: Icons.fingerprint_rounded,
        ),
      );
    } else {
      for (final group in grouped.entries) {
        children.add(StudentDateHeader(date: group.key));
        for (final punch in group.value) {
          final isIn = punch['direction'] == 'IN';
          children.add(
            StudentCard(
              child: Row(
                children: [
                  Container(
                    width: 40,
                    height: 40,
                    decoration: BoxDecoration(
                      color: isIn
                          ? const Color(0xFFE9F7EE)
                          : const Color(0xFFFFEEEE),
                      shape: BoxShape.circle,
                    ),
                    child: Icon(
                      isIn
                          ? Icons.arrow_forward_rounded
                          : Icons.arrow_back_rounded,
                      color: isIn
                          ? const Color(0xFF25834A)
                          : const Color(0xFFC53030),
                      size: 20,
                    ),
                  ),
                  const SizedBox(width: 13),
                  Expanded(
                    child: Text(
                      'Punch - ${punch['direction'] ?? ''}',
                      style: const TextStyle(
                        color: Color(0xFF292832),
                        fontSize: 15,
                        fontWeight: FontWeight.w700,
                      ),
                    ),
                  ),
                  Text(
                    punch['punchTime']?.toString() ?? '',
                    style: const TextStyle(
                      color: Color(0xFF777681),
                      fontSize: 13,
                      fontWeight: FontWeight.w600,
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
}
