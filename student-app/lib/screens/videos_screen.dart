import 'package:flutter/material.dart';

import 'resource_list_screen.dart';

class VideosScreen extends ResourceListScreen {
  const VideosScreen({
    Key? key,
    required Map<String, dynamic> student,
  }) : super(
          key: key,
          student: student,
          category: 'video',
          searchHint: 'Search videos...',
          emptyMessage: 'No videos in this folder.',
        );
}
