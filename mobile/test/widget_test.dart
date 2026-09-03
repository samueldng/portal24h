import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

import 'package:portal24h_mobile/screens/login_screen.dart';

void main() {
  testWidgets('Login screen renders its form', (WidgetTester tester) async {
    await tester.pumpWidget(const MaterialApp(home: LoginScreen()));
    await tester.pumpAndSettle();

    expect(find.text('Portal 24h'), findsOneWidget);
    expect(find.text('Entrar no sistema'), findsOneWidget);
    expect(find.byType(TextField), findsNWidgets(3));
  });
}
