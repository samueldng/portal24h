import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import '../api_client.dart';
import '../models.dart';
import 'login_screen.dart';

final _currency = NumberFormat.currency(locale: 'pt_BR', symbol: 'R\$');
final _dateFormat = DateFormat('dd/MM/yyyy HH:mm');

class SalesHistoryScreen extends StatefulWidget {
  const SalesHistoryScreen({super.key});

  @override
  State<SalesHistoryScreen> createState() => _SalesHistoryScreenState();
}

class _SalesHistoryScreenState extends State<SalesHistoryScreen> {
  SalesPage? _page;
  bool _loading = true;
  String? _error;
  int? _presetDays;

  @override
  void initState() {
    super.initState();
    _load(1);
  }

  Future<void> _load(int page) async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      DateTime? from;
      if (_presetDays != null) {
        final now = DateTime.now();
        from = DateTime(now.year, now.month, now.day).subtract(Duration(days: _presetDays! - 1));
      }
      final result = await ApiClient.instance.getSalesHistory(page: page, from: from);
      setState(() => _page = result);
    } catch (e) {
      setState(() => _error = e.toString().replaceFirst('ApiException: ', ''));
    } finally {
      setState(() => _loading = false);
    }
  }

  void _applyPreset(int? days) {
    setState(() => _presetDays = days);
    _load(1);
  }

  Future<void> _logout() async {
    await ApiClient.instance.logout();
    if (!mounted) return;
    Navigator.of(context).pushReplacement(
      MaterialPageRoute(builder: (_) => const LoginScreen()),
    );
  }

  void _showDetails(SaleOrder order) {
    showModalBottomSheet(
      context: context,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(20)),
      ),
      builder: (context) => SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(20),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                _dateFormat.format(order.createdAt.toLocal()),
                style: const TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
              ),
              if (order.tableNumber != null)
                Text('Mesa ${order.tableNumber}', style: const TextStyle(color: Colors.grey)),
              Text('Operador: ${order.operatorName}', style: const TextStyle(color: Colors.grey)),
              const Divider(height: 24),
              for (final item in order.items)
                Padding(
                  padding: const EdgeInsets.symmetric(vertical: 4),
                  child: Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Expanded(
                        child: Text('${item.quantity.toStringAsFixed(0)}x ${item.productName}'),
                      ),
                      Text(_currency.format(item.total)),
                    ],
                  ),
                ),
              const Divider(height: 24),
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  const Text('Total', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 16)),
                  Text(
                    _currency.format(order.total),
                    style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 16, color: Colors.indigo),
                  ),
                ],
              ),
            ],
          ),
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final page = _page;
    return Scaffold(
      backgroundColor: const Color(0xFFF1F5F9),
      appBar: AppBar(
        title: const Text('Histórico de Vendas'),
        actions: [
          IconButton(icon: const Icon(Icons.logout), onPressed: _logout),
        ],
      ),
      body: Column(
        children: [
          Padding(
            padding: const EdgeInsets.all(12),
            child: Wrap(
              spacing: 8,
              children: [
                ChoiceChip(
                  label: const Text('Hoje'),
                  selected: _presetDays == 1,
                  onSelected: (_) => _applyPreset(1),
                ),
                ChoiceChip(
                  label: const Text('7 dias'),
                  selected: _presetDays == 7,
                  onSelected: (_) => _applyPreset(7),
                ),
                ChoiceChip(
                  label: const Text('30 dias'),
                  selected: _presetDays == 30,
                  onSelected: (_) => _applyPreset(30),
                ),
                ChoiceChip(
                  label: const Text('Tudo'),
                  selected: _presetDays == null,
                  onSelected: (_) => _applyPreset(null),
                ),
              ],
            ),
          ),
          if (page != null)
            Container(
              width: double.infinity,
              margin: const EdgeInsets.symmetric(horizontal: 12),
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: Colors.indigo.shade50,
                borderRadius: BorderRadius.circular(14),
              ),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Text('${page.count} pedido(s)', style: const TextStyle(color: Colors.indigo)),
                  Text(
                    _currency.format(page.total),
                    style: const TextStyle(fontWeight: FontWeight.bold, color: Colors.indigo, fontSize: 16),
                  ),
                ],
              ),
            ),
          const SizedBox(height: 8),
          if (_error != null)
            Expanded(
              child: Center(child: Text(_error!, style: TextStyle(color: Colors.red.shade700))),
            )
          else if (_loading)
            const Expanded(child: Center(child: CircularProgressIndicator()))
          else
            Expanded(
              child: RefreshIndicator(
                onRefresh: () => _load(page?.page ?? 1),
                child: page == null || page.orders.isEmpty
                    ? ListView(
                        children: const [
                          Padding(
                            padding: EdgeInsets.all(48),
                            child: Text(
                              'Nenhuma venda encontrada no período.',
                              textAlign: TextAlign.center,
                              style: TextStyle(color: Colors.grey),
                            ),
                          ),
                        ],
                      )
                    : ListView.builder(
                        padding: const EdgeInsets.all(12),
                        itemCount: page.orders.length,
                        itemBuilder: (context, index) {
                          final order = page.orders[index];
                          return Card(
                            margin: const EdgeInsets.only(bottom: 8),
                            child: ListTile(
                              onTap: () => _showDetails(order),
                              title: Text(_dateFormat.format(order.createdAt.toLocal())),
                              subtitle: Text(
                                order.tableNumber != null
                                    ? 'Mesa ${order.tableNumber} · ${order.operatorName}'
                                    : order.operatorName,
                              ),
                              trailing: Text(
                                _currency.format(order.total),
                                style: const TextStyle(fontWeight: FontWeight.bold, color: Colors.indigo),
                              ),
                            ),
                          );
                        },
                      ),
              ),
            ),
          if (page != null && page.totalPages > 1)
            Padding(
              padding: const EdgeInsets.all(12),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  TextButton(
                    onPressed: page.page > 1 ? () => _load(page.page - 1) : null,
                    child: const Text('← Anterior'),
                  ),
                  Text('Página ${page.page} de ${page.totalPages}'),
                  TextButton(
                    onPressed: page.page < page.totalPages ? () => _load(page.page + 1) : null,
                    child: const Text('Próxima →'),
                  ),
                ],
              ),
            ),
        ],
      ),
    );
  }
}
