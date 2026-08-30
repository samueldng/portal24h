import 'package:flutter_test/flutter_test.dart';

import 'package:portal24h_mobile/main.dart';

void main() {
  testWidgets('App boots to the login screen', (WidgetTester tester) async {
    await tester.pumpWidget(const Portal24hApp());
    await tester.pumpAndSettle();

    expect(find.text('Portal 24h'), findsOneWidget);
    expect(find.text('Entrar'), findsOneWidget);
  });
}
