import 'package:flutter/material.dart';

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
          StudentDateHeader(
            date: group.key,
            format: 'dd MMM, yyyy',
            fontSize: 16,
            padding: const EdgeInsets.fromLTRB(8, 20, 8, 14),
          ),
        );
        for (final result in group.value) {
          final marks = _asDouble(result['marksObtained']);
          final maxMarks = _asDouble(result['maxMarks']);
          final percentage = maxMarks > 0 ? marks / maxMarks * 100 : 0.0;
          final rank = _asDouble(result['rank']).toInt();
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
                    decoration: const BoxDecoration(
                      color: studentPurple,
                      shape: BoxShape.circle,
                    ),
                    child: const Icon(
                      Icons.insert_chart_outlined_rounded,
                      color: Colors.white,
                      size: 22,
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          result['testCode']?.toString() ?? 'Test',
                          style: const TextStyle(
                            color: Color(0xFF222222),
                            fontSize: 16,
                            fontWeight: FontWeight.w400,
                          ),
                        ),
                        const SizedBox(height: 2),
                        Text(
                          _subjects(result['subjects']),
                          style: const TextStyle(
                            color: Color(0xFF292929),
                            fontSize: 14,
                          ),
                        ),
                        const SizedBox(height: 4),
                        Text.rich(
                          TextSpan(
                            children: [
                              TextSpan(
                                text:
                                    'Marks: ${marks.toStringAsFixed(1)}  ${percentage.toStringAsFixed(1)}%',
                              ),
                              if (rank != 0) TextSpan(text: '    Rank: $rank'),
                            ],
                          ),
                          style: const TextStyle(
                            color: Color(0xFF777777),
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

  double _asDouble(dynamic value) {
    if (value is num) return value.toDouble();
    return double.tryParse(value?.toString() ?? '') ?? 0;
  }

  String _subjects(dynamic value) {
    if (value is List) return value.map((item) => item.toString()).join(', ');
    return value?.toString() ?? '';
  }
}
