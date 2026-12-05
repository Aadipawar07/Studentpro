import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:student_app/main.dart';

void main() {
  testWidgets('shows student login when no account is saved', (tester) async {
    SharedPreferences.setMockInitialValues({});

    await tester.pumpWidget(const StudentPortalApp());
    await tester.pumpAndSettle();

    expect(find.text('Welcome back'), findsOneWidget);
    expect(
      find.text('Sign in to your student learning portal.'),
      findsOneWidget,
    );
  });
}
