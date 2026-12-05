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

    if (canShowEmptyState ||
        (!isLoading && loadError == null && filtered.isEmpty)) {
      children.add(
        const StudentEmptyState(
          message: 'No more punches',
          icon: Icons.fingerprint_rounded,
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
        for (final punch in group.value) {
          final isIn = punch['direction'] == 'IN';
          children.add(
            StudentCard(
              padding: const EdgeInsets.symmetric(
                horizontal: 14,
                vertical: 12,
              ),
              margin: const EdgeInsets.only(bottom: 12),
              child: Row(
                children: [
                  Container(
                    width: 36,
                    height: 36,
                    decoration: BoxDecoration(
                      color: isIn
                          ? const Color(0xFF4CAF50)
                          : const Color(0xFFEF443B),
                      shape: BoxShape.circle,
                    ),
                    child: Icon(
                      isIn
                          ? Icons.arrow_forward_rounded
                          : Icons.arrow_back_rounded,
                      color: isIn
                          ? const Color(0xFF176B2F)
                          : const Color(0xFFB62822),
                      size: 22,
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          'Punch - ${punch['direction'] ?? ''}',
                          style: const TextStyle(
                            color: Color(0xFF222222),
                            fontSize: 16,
                            fontWeight: FontWeight.w400,
                          ),
                        ),
                        const SizedBox(height: 2),
                        Text(
                          punch['punchTime']?.toString() ?? '',
                          style: const TextStyle(
                            color: Color(0xFF444444),
                            fontSize: 14,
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
}
