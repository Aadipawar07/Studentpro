import 'package:flutter/material.dart';

import '../widgets/student_screen_widgets.dart';
import 'student_api_screen.dart';

class ResourceListScreen extends StudentApiScreen {
  const ResourceListScreen({
    super.key,
    required super.student,
    required this.category,
    required this.searchHint,
    required this.emptyMessage,
  });

  final String category;
  final String searchHint;
  final String emptyMessage;

  @override
  String get endpoint => '/resources';

  @override
  String get filterField => 'batchName';

  @override
  StudentApiScreenState createState() => _ResourceListScreenState();
}

class _ResourceListScreenState extends StudentApiScreenState {
  final TextEditingController _searchController = TextEditingController();
  String _search = '';

  @override
  void dispose() {
    _searchController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final resourceScreen = widget as ResourceListScreen;
    final filtered = records.where((record) {
      return record['category'] == resourceScreen.category &&
          (record['title']?.toString().toLowerCase().contains(_search) ?? false);
    }).toList()
      ..sort((left, right) => (left['title']?.toString() ?? '')
          .compareTo(right['title']?.toString() ?? ''));
    final children = <Widget>[
      TextField(
        controller: _searchController,
        onChanged: (value) => setState(() => _search = value.trim().toLowerCase()),
        decoration: InputDecoration(
          hintText: resourceScreen.searchHint,
          prefixIcon: const Icon(Icons.search_rounded),
          suffixIcon: _search.isEmpty
              ? null
              : IconButton(
                  tooltip: 'Clear search',
                  onPressed: () {
                    _searchController.clear();
                    setState(() => _search = '');
                  },
                  icon: const Icon(Icons.close_rounded),
                ),
          filled: true,
          fillColor: Colors.white,
          contentPadding: const EdgeInsets.symmetric(vertical: 13),
          border: OutlineInputBorder(
            borderRadius: BorderRadius.circular(14),
            borderSide: const BorderSide(color: Color(0xFFE5E4E9)),
          ),
          enabledBorder: OutlineInputBorder(
            borderRadius: BorderRadius.circular(14),
            borderSide: const BorderSide(color: Color(0xFFE5E4E9)),
          ),
          focusedBorder: OutlineInputBorder(
            borderRadius: BorderRadius.circular(14),
            borderSide: const BorderSide(color: studentPurple, width: 1.4),
          ),
        ),
      ),
      const SizedBox(height: 12),
      ...apiStatusWidgets,
    ];

    if (canShowEmptyState || (!isLoading && loadError == null && filtered.isEmpty)) {
      children.add(
        StudentEmptyState(
          message: resourceScreen.emptyMessage,
          icon: resourceScreen.category == 'document'
              ? Icons.description_outlined
              : Icons.play_circle_outline_rounded,
        ),
      );
    } else {
      for (final resource in filtered) {
        children.add(
          StudentCard(
            child: Row(
              children: [
                Container(
                  width: 42,
                  height: 42,
                  decoration: const BoxDecoration(
                    color: Color(0xFFF0EDFA),
                    shape: BoxShape.circle,
                  ),
                  child: Icon(
                    resourceScreen.category == 'document'
                        ? Icons.description_outlined
                        : Icons.play_circle_outline_rounded,
                    color: studentPurple,
                    size: 20,
                  ),
                ),
                const SizedBox(width: 13),
                Expanded(
                  child: Text(
                    resource['title']?.toString() ?? '',
                    style: const TextStyle(
                      color: Color(0xFF292832),
                      fontSize: 14,
                      fontWeight: FontWeight.w600,
                    ),
                  ),
                ),
              ],
            ),
          ),
        );
      }
    }

    return buildRefreshList(children);
  }
}
