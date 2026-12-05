import 'package:flutter/material.dart';
import 'package:intl/intl.dart';

class DateRangeFilterBar extends StatelessWidget {
  const DateRangeFilterBar({
    super.key,
    required this.startDate,
    required this.endDate,
    required this.onRangeChanged,
  });

  final DateTime? startDate;
  final DateTime? endDate;
  final void Function(DateTime? startDate, DateTime? endDate) onRangeChanged;

  static final DateFormat _dateFormat = DateFormat('d MMM yyyy');

  Future<void> _selectStartDate(BuildContext context) async {
    final picked = await showDatePicker(
      context: context,
      initialDate: startDate ?? endDate ?? DateTime.now(),
      firstDate: DateTime(2000),
      lastDate: DateTime(2100),
      helpText: 'Select start date',
    );
    if (picked == null) return;

    final nextEndDate =
        endDate != null && endDate!.isBefore(picked) ? picked : endDate;
    onRangeChanged(picked, nextEndDate);
  }

  Future<void> _selectEndDate(BuildContext context) async {
    final picked = await showDatePicker(
      context: context,
      initialDate: endDate ?? startDate ?? DateTime.now(),
      firstDate: DateTime(2000),
      lastDate: DateTime(2100),
      helpText: 'Select end date',
    );
    if (picked == null) return;

    final nextStartDate =
        startDate != null && startDate!.isAfter(picked) ? picked : startDate;
    onRangeChanged(nextStartDate, picked);
  }

  @override
  Widget build(BuildContext context) {
    final buttonStyle = OutlinedButton.styleFrom(
      foregroundColor: const Color(0xFF5E49A6),
      side: const BorderSide(color: Color(0xFF888888)),
      padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 11),
      shape: const StadiumBorder(),
      textStyle: const TextStyle(fontSize: 15, fontWeight: FontWeight.w400),
    );

    return Wrap(
      alignment: WrapAlignment.center,
      spacing: 10,
      runSpacing: 8,
      children: [
        OutlinedButton(
          onPressed: () => _selectStartDate(context),
          style: buttonStyle,
          child: Text(
            startDate == null ? 'Start Date' : _dateFormat.format(startDate!),
          ),
        ),
        OutlinedButton(
          onPressed: () => _selectEndDate(context),
          style: buttonStyle,
          child: Text(
            endDate == null ? 'End Date' : _dateFormat.format(endDate!),
          ),
        ),
      ],
    );
  }
}
