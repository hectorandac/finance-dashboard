import 'package:flutter/material.dart';
import '../dashboard/dashboard_screen.dart';
import '../funds/funds_screen.dart';
import '../quick_add_expense/quick_add_screen.dart';

/// Bottom-nav shell between the mobile screens: a dashboard for a quick
/// glance, quick-add for fast expense entry, and funds for a breakdown of
/// where savings actually sit — each keeps its own AppBar, this just
/// switches which one is visible.
class HomeShell extends StatefulWidget {
  const HomeShell({super.key});

  @override
  State<HomeShell> createState() => _HomeShellState();
}

class _HomeShellState extends State<HomeShell> {
  int _index = 0;

  static const _screens = [DashboardScreen(), QuickAddScreen(), FundsScreen()];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: IndexedStack(index: _index, children: _screens),
      bottomNavigationBar: NavigationBar(
        selectedIndex: _index,
        onDestinationSelected: (i) => setState(() => _index = i),
        destinations: const [
          NavigationDestination(
            icon: Icon(Icons.dashboard_outlined),
            selectedIcon: Icon(Icons.dashboard),
            label: 'Dashboard',
          ),
          NavigationDestination(
            icon: Icon(Icons.add_circle_outline),
            selectedIcon: Icon(Icons.add_circle),
            label: 'Quick add',
          ),
          NavigationDestination(
            icon: Icon(Icons.pie_chart_outline),
            selectedIcon: Icon(Icons.pie_chart),
            label: 'Funds',
          ),
        ],
      ),
    );
  }
}
