"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { cartTotal, useCartStore } from "@/store/cart";
import { BarcodeScanner } from "@/components/BarcodeScanner";

interface ProductVM {
  id: string;
  name: string;
  price: number;
  stock: number;
  unit: string;
  barcode: string | null;
}

function formatBRL(value: number) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export function PdvClient({
  operatorName,
  initialProducts,
}: {
  operatorName: string;
  initialProducts: ProductVM[];
}) {
  const router = useRouter();
  const [products, setProducts] = useState(initialProducts);
  const [query, setQuery] = useState("");
  const [finalizing, setFinalizing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);
  const [scanMessage, setScanMessage] = useState<string | null>(null);

  const { items, addItem, updateQuantity, clear } = useCartStore();
  const total = useMemo(() => cartTotal(items), [items]);

  const filteredProducts = useMemo(() => {
    if (!query.trim()) return products;
    const q = query.toLowerCase();
    return products.filter((p) => p.name.toLowerCase().includes(q));
  }, [products, query]);

  function handleAddProduct(product: ProductVM) {
    if (product.stock <= 0) return;
    addItem({
      productId: product.id,
      name: product.name,
      price: product.price,
      unit: product.unit,
    });
  }

  function handleScanned(code: string) {
    setScanning(false);
    const product = products.find((p) => p.barcode === code);
    if (!product) {
      setScanMessage(`Nenhum produto encontrado para o código ${code}.`);
      return;
    }
    if (product.stock <= 0) {
      setScanMessage(`${product.name} está sem estoque.`);
      return;
    }
    handleAddProduct(product);
    setScanMessage(`${product.name} adicionado ao cupom.`);
  }

  async function handleFinalize() {
    if (items.length === 0) return;
    setFinalizing(true);
    setError(null);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
          })),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? "Não foi possível finalizar a venda.");
        return;
      }

      setProducts((prev) =>
        prev.map((p) => {
          const sold = items.find((item) => item.productId === p.id);
          return sold ? { ...p, stock: p.stock - sold.quantity } : p;
        })
      );
      clear();
    } catch {
      setError("Erro de conexão. Tente novamente.");
    } finally {
      setFinalizing(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-slate-100 p-4">
      <div className="max-w-7xl mx-auto h-[90vh] bg-white rounded-2xl shadow-2xl overflow-hidden flex border border-slate-200">
        <div className="w-2/3 flex flex-col border-r border-slate-200">
          <div className="p-6 border-b border-slate-100 bg-white flex items-start justify-between">
            <div>
              <h1 className="text-2xl font-bold text-slate-800">
                Frente de Caixa (PDV)
              </h1>
              <p className="text-sm text-slate-500">
                Caixa Livre - Operador: {operatorName}
              </p>
            </div>
            <button
              onClick={handleLogout}
              className="text-sm text-slate-500 hover:text-slate-800 underline"
            >
              Sair
            </button>
          </div>
          <div className="p-6 pb-0 space-y-2">
            <div className="flex gap-2">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Busque o produto..."
                className="flex-1 p-4 text-lg border-2 border-indigo-100 rounded-xl bg-white text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:ring-0 outline-none transition-all shadow-sm"
              />
              <button
                onClick={() => {
                  setScanMessage(null);
                  setScanning(true);
                }}
                title="Escanear código de barras"
                className="px-5 rounded-xl border-2 border-indigo-100 bg-white hover:bg-indigo-50 text-2xl shrink-0 transition-colors"
              >
                📷
              </button>
            </div>
            {scanMessage && (
              <p className="text-sm text-slate-500">{scanMessage}</p>
            )}
          </div>

          <div className="flex-1 bg-slate-50 p-6 grid grid-cols-4 gap-4 overflow-y-auto content-start">
            {filteredProducts.map((product) => (
              <button
                key={product.id}
                onClick={() => handleAddProduct(product)}
                disabled={product.stock <= 0}
                className="bg-white rounded-xl p-4 shadow-sm border border-slate-100 hover:shadow-md disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-all flex flex-col items-center justify-center gap-2 aspect-square text-left"
              >
                <div className="w-16 h-16 bg-indigo-50 rounded-full flex items-center justify-center text-indigo-500">
                  🛒
                </div>
                <span className="font-semibold text-slate-700 text-sm text-center">
                  {product.name}
                </span>
                <span className="text-indigo-600 font-bold">
                  {formatBRL(product.price)}
                </span>
                <span className="text-xs text-slate-400">
                  {product.stock} {product.unit} em estoque
                </span>
              </button>
            ))}
            {filteredProducts.length === 0 && (
              <p className="col-span-4 text-center text-slate-400 mt-8">
                Nenhum produto encontrado.
              </p>
            )}
          </div>
        </div>

        <div className="w-1/3 bg-white flex flex-col">
          <div className="p-6 border-b border-slate-100">
            <h2 className="text-xl font-bold text-slate-800">Cupom Atual</h2>
          </div>

          <div className="flex-1 p-6 overflow-y-auto space-y-4">
            {items.length === 0 && (
              <p className="text-sm text-slate-400 text-center mt-8">
                Nenhum item adicionado.
              </p>
            )}
            {items.map((item) => (
              <div
                key={item.productId}
                className="flex justify-between items-center p-4 bg-slate-50 rounded-xl border border-slate-100"
              >
                <div className="flex-1">
                  <p className="font-semibold text-slate-800">{item.name}</p>
                  <p className="text-sm text-slate-500">
                    {formatBRL(item.price)} un
                  </p>
                  <div className="flex items-center gap-2 mt-2">
                    <button
                      onClick={() =>
                        updateQuantity(item.productId, item.quantity - 1)
                      }
                      className="w-6 h-6 rounded-full bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold flex items-center justify-center"
                    >
                      -
                    </button>
                    <span className="text-sm font-medium w-6 text-center">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() =>
                        updateQuantity(item.productId, item.quantity + 1)
                      }
                      className="w-6 h-6 rounded-full bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold flex items-center justify-center"
                    >
                      +
                    </button>
                  </div>
                </div>
                <p className="font-bold text-slate-800">
                  {formatBRL(item.price * item.quantity)}
                </p>
              </div>
            ))}
          </div>

          <div className="p-6 bg-slate-900 text-white rounded-tl-3xl">
            {error && (
              <div className="text-sm text-red-300 bg-red-950/50 rounded-lg px-3 py-2 mb-4">
                {error}
              </div>
            )}
            <div className="flex justify-between items-center mb-6">
              <span className="text-lg text-slate-300">Total</span>
              <span className="text-4xl font-bold text-emerald-400">
                {formatBRL(total)}
              </span>
            </div>
            <button
              onClick={handleFinalize}
              disabled={items.length === 0 || finalizing}
              className="w-full bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xl font-bold py-5 rounded-xl shadow-lg transition-colors flex items-center justify-center gap-2"
            >
              {finalizing ? "Finalizando..." : "Finalizar Venda"}
            </button>
          </div>
        </div>
      </div>

      {scanning && (
        <BarcodeScanner
          onDetected={handleScanned}
          onClose={() => setScanning(false)}
        />
      )}
    </div>
  );
}
