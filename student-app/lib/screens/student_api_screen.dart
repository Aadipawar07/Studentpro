import 'package:flutter/material.dart';

import '../config/api_config.dart';
import '../widgets/student_screen_widgets.dart';

abstract class StudentApiScreen extends StatefulWidget {
  const StudentApiScreen({
    super.key,
    required this.student,
  });

  final Map<String, dynamic> student;

  String get endpoint;
  String get filterField;

  @override
  StudentApiScreenState createState();
}

abstract class StudentApiScreenState extends State<StudentApiScreen> {
  List<Map<String, dynamic>> records = [];
  bool isLoading = true;
  String? loadError;
  int _requestVersion = 0;

  String get filterValue {
    if (widget.filterField == 'studentId') {
      return studentProfileId(widget.student);
    }
    return widget.student[widget.filterField]?.toString() ?? '';
  }

  @override
  void initState() {
    super.initState();
    refresh();
  }

  @override
  void didUpdateWidget(covariant StudentApiScreen oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (studentProfileId(oldWidget.student) != studentProfileId(widget.student)) {
      refresh();
    }
  }

  Future<void> refresh() async {
    final requestVersion = ++_requestVersion;
    if (mounted) {
      setState(() {
        isLoading = true;
        loadError = null;
      });
    }

    try {
      final response = await ApiConfig.get(widget.endpoint);
      if (response is! List) {
        throw const ApiException('The portal returned an invalid list response.');
      }

      final loadedRecords = response
          .whereType<Map>()
          .map((record) => Map<String, dynamic>.from(record))
          .where(_belongsToActiveStudent)
          .toList();

      if (!mounted || requestVersion != _requestVersion) return;
      setState(() {
        records = loadedRecords;
        isLoading = false;
      });
    } catch (error) {
      if (!mounted || requestVersion != _requestVersion) return;
      setState(() {
        loadError = error.toString();
        isLoading = false;
      });
    }
  }

  bool _belongsToActiveStudent(Map<String, dynamic> record) {
    final recordValue = record[widget.filterField];
    if (widget.filterField == 'studentId') {
      return relatedStudentId(recordValue) == filterValue;
    }
    return recordValue?.toString() == filterValue;
  }

  List<Widget> get apiStatusWidgets {
    if (isLoading && records.isEmpty) {
      return const [StudentLoadingState()];
    }
    if (loadError != null) {
      return [
        StudentErrorState(message: loadError!, onRetry: refresh),
      ];
    }
    return const [];
  }

  bool get canShowEmptyState => !isLoading && loadError == null && records.isEmpty;

  Widget buildRefreshList(
    List<Widget> children, {
    EdgeInsetsGeometry padding = const EdgeInsets.fromLTRB(16, 12, 16, 24),
  }) {
    return RefreshIndicator(
      color: studentPurple,
      onRefresh: refresh,
      child: ListView(
        padding: padding,
        physics: const AlwaysScrollableScrollPhysics(),
        children: children,
      ),
    );
  }
}
