import 'package:flutter/material.dart';
import 'package:intl/intl.dart';

import '../widgets/student_screen_widgets.dart';
import 'student_api_screen.dart';

class PerformancesScreen extends StudentApiScreen {
  const PerformancesScreen({super.key, required super.student});

  @override
  String get endpoint => '/test-results';

  @override
  String get filterField => 'studentId';

  @override
  StudentApiScreenState createState() => _PerformancesScreenState();
}

class _PerformancesScreenState extends StudentApiScreenState {
  @override
  Widget build(BuildContext context) {
    final grouped = groupStudentRecordsByDate(records, 'testDate');
    final children = <Widget>[...apiStatusWidgets];

    if (canShowEmptyState) {
      children.add(
        const StudentEmptyState(
          message: 'No test performances yet.',
          icon: Icons.bar_chart_rounded,
        ),
      );
    } else {
      for (final group in grouped.entries) {
        children.add(
          StudentDateHeader(date: group.key, format: 'dd MMM, yyyy'),
        );
        for (final result in group.value) {
          final marks = _asDouble(result['marksObtained']);
          final maxMarks = _asDouble(result['maxMarks']);
          final percentage = maxMarks > 0 ? marks / maxMarks * 100 : 0.0;
          final rank = _asDouble(result['rank']).toInt();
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
                    child: const Icon(
                      Icons.bar_chart_rounded,
                      color: studentPurple,
                      size: 21,
                    ),
                  ),
                  const SizedBox(width: 13),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          result['testCode']?.toString() ?? 'Test',
                          style: const TextStyle(
                            color: Color(0xFF292832),
                            fontSize: 15,
                            fontWeight: FontWeight.w700,
                          ),
                        ),
                        const SizedBox(height: 5),
                        Text(
                          _subjects(result['subjects']),
                          style: const TextStyle(
                            color: Color(0xFF777681),
                            fontSize: 12,
                            height: 1.4,
                          ),
                        ),
                        const SizedBox(height: 9),
                        Text(
                          'Marks: ${marks.toStringAsFixed(1)}  ${percentage.toStringAsFixed(1)}%',
                          style: const TextStyle(
                            color: Color(0xFF4A4852),
                            fontSize: 13,
                            fontWeight: FontWeight.w600,
                          ),
                        ),
                        if (rank != 0) ...[
                          const SizedBox(height: 4),
                          Text(
                            'Rank: $rank',
                            style: const TextStyle(
                              color: Color(0xFF777681),
                              fontSize: 12,
                            ),
                          ),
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
    }

    return buildRefreshList(children);
  }

  double _asDouble(dynamic value) {
    if (value is num) return value.toDouble();
    return double.tryParse(value?.toString() ?? '') ?? 0;
  }

  String _subjects(dynamic value) {
    if (value is List) return value.map((item) => item.toString()).join(' • ');
    return value?.toString() ?? '';
  }
}
