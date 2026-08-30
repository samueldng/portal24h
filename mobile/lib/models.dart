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
