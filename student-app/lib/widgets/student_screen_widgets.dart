import 'package:flutter/material.dart';
import 'package:intl/intl.dart';

const Color studentPurple = Color(0xFF5E49A6);
const Color studentScaffoldBackground = Color(0xFFF5F5F7);

class StudentCard extends StatelessWidget {
  const StudentCard({
    super.key,
    required this.child,
    this.padding = const EdgeInsets.all(16),
    this.margin = const EdgeInsets.only(bottom: 12),
  });

  final Widget child;
  final EdgeInsetsGeometry padding;
  final EdgeInsetsGeometry margin;

  @override
  Widget build(BuildContext context) {
    return Card(
      color: Colors.white,
      elevation: 0,
      margin: margin,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(12),
        side: const BorderSide(color: Color(0xFFE9E8ED)),
      ),
      child: Padding(padding: padding, child: child),
    );
  }
}

class StudentDateHeader extends StatelessWidget {
  const StudentDateHeader({
    super.key,
    required this.date,
    this.format = 'd MMM yyyy',
    this.showYesterday = false,
    this.fontSize = 13,
    this.padding = const EdgeInsets.fromLTRB(8, 12, 8, 10),
  });

  final DateTime date;
  final String format;
  final bool showYesterday;
  final double fontSize;
  final EdgeInsetsGeometry padding;

  @override
  Widget build(BuildContext context) {
    final today = _dateOnly(DateTime.now());
    final yesterday = today.subtract(const Duration(days: 1));
    final dateOnly = _dateOnly(date);
    final label = showYesterday && dateOnly == yesterday
        ? 'Yesterday'
        : DateFormat(format).format(dateOnly);

    return Padding(
      padding: padding,
      child: Center(
        child: Text(
          label,
          style: const TextStyle(
            color: Color(0xFF777681),
            fontSize: 13,
            fontWeight: FontWeight.w600,
          ).copyWith(fontSize: fontSize),
        ),
      ),
    );
  }
}

class StudentEmptyState extends StatelessWidget {
  const StudentEmptyState({
    super.key,
    required this.message,
    this.icon = Icons.inbox_outlined,
  });

  final String message;
  final IconData icon;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 56, horizontal: 24),
      child: Column(
        children: [
          Icon(icon, size: 34, color: const Color(0xFFAAA9B2)),
          const SizedBox(height: 12),
          Text(
            message,
            textAlign: TextAlign.center,
            style: const TextStyle(
              color: Color(0xFF777681),
              fontSize: 14,
              height: 1.5,
            ),
          ),
        ],
      ),
    );
  }
}

class StudentLoadingState extends StatelessWidget {
  const StudentLoadingState({super.key});

  @override
  Widget build(BuildContext context) {
    return const Padding(
      padding: EdgeInsets.symmetric(vertical: 64),
      child: Center(
        child: CircularProgressIndicator(color: studentPurple),
      ),
    );
  }
}

class StudentErrorState extends StatelessWidget {
  const StudentErrorState({
    super.key,
    required this.message,
    required this.onRetry,
  });

  final String message;
  final VoidCallback onRetry;

  @override
  Widget build(BuildContext context) {
    return StudentCard(
      child: Column(
        children: [
          Text(
            message,
            textAlign: TextAlign.center,
            style: const TextStyle(color: Color(0xFF8F2525), height: 1.5),
          ),
          const SizedBox(height: 8),
          TextButton.icon(
            onPressed: onRetry,
            icon: const Icon(Icons.refresh_rounded, size: 18),
            label: const Text('Try again'),
            style: TextButton.styleFrom(foregroundColor: studentPurple),
          ),
        ],
      ),
    );
  }
}

Map<DateTime, List<Map<String, dynamic>>> groupStudentRecordsByDate(
  List<Map<String, dynamic>> records,
  String dateField,
) {
  final grouped = <DateTime, List<Map<String, dynamic>>>{};
  for (final record in records) {
    final date = parseStudentDate(record[dateField]);
    if (date == null) continue;
    final key = _dateOnly(date);
    grouped.putIfAbsent(key, () => []).add(record);
  }

  final dates = grouped.keys.toList()
    ..sort((left, right) => right.compareTo(left));
  return {
    for (final date in dates)
      date: grouped[date]!
        ..sort((left, right) {
          final leftDate = parseStudentDate(left[dateField])!;
          final rightDate = parseStudentDate(right[dateField])!;
          return rightDate.compareTo(leftDate);
        }),
  };
}

DateTime? parseStudentDate(dynamic value) {
  if (value is DateTime) return value.toLocal();
  if (value == null) return null;
  return DateTime.tryParse(value.toString())?.toLocal();
}

String formatStudentTime(dynamic value) {
  final date = parseStudentDate(value);
  if (date == null) return '';
  return DateFormat('h:mm a').format(date);
}

String studentProfileId(Map<String, dynamic> profile) {
  final id = profile['studentId'] ?? profile['_id'] ?? profile['id'];
  return id?.toString() ?? '';
}

String relatedStudentId(dynamic value) {
  if (value is Map) {
    return (value['_id'] ?? value['id'] ?? value['studentId'])?.toString() ??
        '';
  }
  return value?.toString() ?? '';
}

DateTime _dateOnly(DateTime date) => DateTime(date.year, date.month, date.day);
