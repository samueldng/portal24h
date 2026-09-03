class Product {
  final String id;
  final String name;
  final double price;
  final double stock;
  final String unit;
  final String? barcode;

  Product({
    required this.id,
    required this.name,
    required this.price,
    required this.stock,
    required this.unit,
    required this.barcode,
  });

  factory Product.fromJson(Map<String, dynamic> json) => Product(
        id: json['id'] as String,
        name: json['name'] as String,
        price: (json['price'] as num).toDouble(),
        stock: (json['stock'] as num).toDouble(),
        unit: json['unit'] as String,
        barcode: json['barcode'] as String?,
      );
}

class CartItem {
  final Product product;
  double quantity;

  CartItem({required this.product, this.quantity = 1});

  double get total => product.price * quantity;
}

class Session {
  final String token;
  final String name;
  final String role;

  Session({required this.token, required this.name, required this.role});
}

class ComandaItem {
  final String id;
  final String productId;
  final String productName;
  final double price;
  final double quantity;

  ComandaItem({
    required this.id,
    required this.productId,
    required this.productName,
    required this.price,
    required this.quantity,
  });

  double get total => price * quantity;

  factory ComandaItem.fromJson(Map<String, dynamic> json) => ComandaItem(
        id: json['id'] as String,
        productId: json['productId'] as String,
        productName: (json['product'] as Map<String, dynamic>)['name'] as String,
        price: (json['price'] as num).toDouble(),
        quantity: (json['quantity'] as num).toDouble(),
      );
}

class Comanda {
  final String id;
  final int? tableNumber;
  final double total;
  final String waiterName;
  final List<ComandaItem> items;

  Comanda({
    required this.id,
    required this.tableNumber,
    required this.total,
    required this.waiterName,
    required this.items,
  });

  factory Comanda.fromJson(Map<String, dynamic> json) => Comanda(
        id: json['id'] as String,
        tableNumber: json['tableNumber'] as int?,
        total: (json['total'] as num).toDouble(),
        waiterName: (json['user'] as Map<String, dynamic>?)?['name'] as String? ?? '',
        items: (json['items'] as List<dynamic>? ?? [])
            .map((e) => ComandaItem.fromJson(e as Map<String, dynamic>))
            .toList(),
      );
}

class SaleOrder {
  final String id;
  final DateTime createdAt;
  final int? tableNumber;
  final double total;
  final String operatorName;
  final List<ComandaItem> items;

  SaleOrder({
    required this.id,
    required this.createdAt,
    required this.tableNumber,
    required this.total,
    required this.operatorName,
    required this.items,
  });

  factory SaleOrder.fromJson(Map<String, dynamic> json) => SaleOrder(
        id: json['id'] as String,
        createdAt: DateTime.parse(json['createdAt'] as String),
        tableNumber: json['tableNumber'] as int?,
        total: (json['total'] as num).toDouble(),
        operatorName: (json['user'] as Map<String, dynamic>?)?['name'] as String? ?? '',
        items: (json['items'] as List<dynamic>? ?? [])
            .map((e) => ComandaItem.fromJson(e as Map<String, dynamic>))
            .toList(),
      );
}

class SalesPage {
  final List<SaleOrder> orders;
  final double total;
  final int count;
  final int page;
  final int totalPages;

  SalesPage({
    required this.orders,
    required this.total,
    required this.count,
    required this.page,
    required this.totalPages,
  });

  factory SalesPage.fromJson(Map<String, dynamic> json) => SalesPage(
        orders: (json['orders'] as List<dynamic>)
            .map((e) => SaleOrder.fromJson(e as Map<String, dynamic>))
            .toList(),
        total: (json['total'] as num).toDouble(),
        count: json['count'] as int,
        page: json['page'] as int,
        totalPages: json['totalPages'] as int,
      );
}
