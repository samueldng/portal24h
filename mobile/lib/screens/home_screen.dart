import 'package:flutter/material.dart';
import 'comandas_screen.dart';
import 'pdv_screen.dart';
import 'sales_history_screen.dart';

/// Root screen after login. Which tabs are shown depends on role:
/// waiters only manage tables (Comandas), cashiers only run the PDV,
/// and admin/manager/super-admin get Comandas, PDV, and the sales
/// history, with Comandas first since it's the primary day-to-day
/// workflow.
class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key, required this.role});

  final String role;

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  late final List<_Tab> _tabs = _tabsForRole(widget.role);
  int _index = 0;

  static List<_Tab> _tabsForRole(String role) {
    switch (role) {
      case 'WAITER':
        return [_Tab('Comandas', Icons.table_bar_outlined, Icons.table_bar, const ComandasScreen())];
      case 'CASHIER':
        return [_Tab('PDV', Icons.point_of_sale_outlined, Icons.point_of_sale, const PdvScreen())];
      default:
        return [
          _Tab('Comandas', Icons.table_bar_outlined, Icons.table_bar, const ComandasScreen()),
          _Tab('PDV', Icons.point_of_sale_outlined, Icons.point_of_sale, const PdvScreen()),
          _Tab('Vendas', Icons.receipt_long_outlined, Icons.receipt_long, const SalesHistoryScreen()),
        ];
    }
  }

  @override
  Widget build(BuildContext context) {
    if (_tabs.length == 1) {
      return _tabs.first.screen;
    }

    return Scaffold(
      body: IndexedStack(
        index: _index,
        children: _tabs.map((t) => t.screen).toList(),
      ),
      bottomNavigationBar: Container(
        decoration: BoxDecoration(
          color: Colors.white,
          boxShadow: [
            BoxShadow(
              color: Colors.black.withOpacity(0.05),
              blurRadius: 10,
              offset: const Offset(0, -5),
            ),
          ],
        ),
        child: NavigationBar(
          selectedIndex: _index,
          onDestinationSelected: (i) => setState(() => _index = i),
          backgroundColor: Colors.white,
          indicatorColor: Theme.of(context).colorScheme.primary.withOpacity(0.15),
          elevation: 0,
          destinations: [
            for (int i = 0; i < _tabs.length; i++)
              NavigationDestination(
                icon: Icon(_index == i ? _tabs[i].activeIcon : _tabs[i].icon),
                label: _tabs[i].label,
              ),
          ],
        ),
      ),
    );
  }
}

class _Tab {
  final String label;
  final IconData icon;
  final IconData activeIcon;
  final Widget screen;
  _Tab(this.label, this.icon, this.activeIcon, this.screen);
}
