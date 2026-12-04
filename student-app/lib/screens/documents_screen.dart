import 'package:flutter/material.dart';

import 'resource_list_screen.dart';

class DocumentsScreen extends ResourceListScreen {
  const DocumentsScreen({
    Key? key,
    required Map<String, dynamic> student,
  }) : super(
          key: key,
          student: student,
          category: 'document',
          searchHint: 'Search documents...',
          emptyMessage: 'No documents in this folder.',
        );
}
