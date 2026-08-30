"use client";

import { useMemo, useState } from "react";

interface ComandaItemVM {
  id: string;
  productId: string;
  name: string;
  price: number;
  quantity: number;
}

interface ComandaVM {
  id: string;
  tableNumber: number | null;
  total: number;
  waiterName: string;
  items: ComandaItemVM[];
}

interface ProductVM {
  id: string;
  name: string;
  price: number;
  stock: number;
  unit: string;
}

function formatBRL(value: number) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export function ComandasClient({
  initialComandas,
  products,
}: {
  initialComandas: ComandaVM[];
  products: ProductVM[];
}) {
  const [comandas, setComandas] = useState(initialComandas);
  const [selectedId, setSelectedId] = useState<string | null>(
    initialComandas[0]?.id ?? null
  );
  const [newTableNumber, setNewTableNumber] = useState("");
  const [openError, setOpenError] = useState<string | null>(null);
  const [opening, setOpening] = useState(false);
  const [itemError, setItemError] = useState<string | null>(null);
  const [productQuery, setProductQuery] = useState("");

  const selected = comandas.find((c) => c.id === selectedId) ?? null;

  const filteredProducts = useMemo(() => {
    if (!productQuery.trim()) return products;
    const q = productQuery.toLowerCase();
    return products.filter((p) => p.name.toLowerCase().includes(q));
  }, [productQuery, products]);

  async function handleOpenTable() {
    const tableNumber = Number(newTableNumber);
    if (!tableNumber || tableNumber <= 0) {
      setOpenError("Informe um número de mesa válido.");
      return;
    }
    setOpenError(null);
    setOpening(true);

    try {
      const res = await fetch("/api/comandas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tableNumber }),
      });
      const data = await res.json();

      if (!res.ok) {
        setOpenError(data.error ?? "Não foi possível abrir a mesa.");
        return;
      }

      const comanda: ComandaVM = {
        id: data.id,
        tableNumber: data.tableNumber,
        total: data.total,
        waiterName: "",
        items: [],
      };
      setComandas((prev) => [...prev, comanda]);
      setSelectedId(comanda.id);
      setNewTableNumber("");
    } catch {
      setOpenError("Erro de conexão. Tente novamente.");
    } finally {
      setOpening(false);
    }
  }

  async function refreshComanda(id: string) {
    const res = await fetch(`/api/comandas/${id}`);
    if (!res.ok) return;
    const data = await res.json();
    setComandas((prev) =>
      prev.map((c) =>
        c.id === id
          ? {
              id: data.id,
              tableNumber: data.tableNumber,
              total: data.total,
              waiterName: data.user.name,
              items: data.items.map((item: {
                id: string;
                productId: string;
                price: number;
                quantity: number;
                product: { name: string };
              }) => ({
                id: item.id,
                productId: item.productId,
                name: item.product.name,
                price: item.price,
                quantity: item.quantity,
              })),
            }
          : c
      )
    );
  }

  async function handleAddItem(productId: string) {
    if (!selected) return;
    setItemError(null);

    try {
      const res = await fetch(`/api/comandas/${selected.id}/items`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, quantity: 1 }),
      });
      const data = await res.json();

      if (!res.ok) {
        setItemError(data.error ?? "Não foi possível adicionar o item.");
        return;
      }

      await refreshComanda(selected.id);
    } catch {
      setItemError("Erro de conexão. Tente novamente.");
    }
  }

  async function handleRemoveItem(itemId: string) {
    if (!selected) return;
    setItemError(null);

    try {
      const res = await fetch(
        `/api/comandas/${selected.id}/items/${itemId}`,
        { method: "DELETE" }
      );
      const data = await res.json();

      if (!res.ok) {
        setItemError(data.error ?? "Não foi possível remover o item.");
        return;
      }

      await refreshComanda(selected.id);
    } catch {
      setItemError("Erro de conexão. Tente novamente.");
    }
  }

  async function handleClose() {
    if (!selected) return;
    if (!confirm(`Fechar a conta da mesa ${selected.tableNumber}?`)) return;

    try {
      const res = await fetch(`/api/comandas/${selected.id}/close`, {
        method: "POST",
      });
      const data = await res.json();

      if (!res.ok) {
        setItemError(data.error ?? "Não foi possível fechar a comanda.");
        return;
      }

      setComandas((prev) => prev.filter((c) => c.id !== selected.id));
      setSelectedId(null);
    } catch {
      setItemError("Erro de conexão. Tente novamente.");
    }
  }

  async function handleCancel() {
    if (!selected) return;
    if (
      !confirm(
        `Cancelar a comanda da mesa ${selected.tableNumber}? O estoque será restaurado.`
      )
    )
      return;

    try {
      const res = await fetch(`/api/comandas/${selected.id}/cancel`, {
        method: "POST",
      });
      const data = await res.json();

      if (!res.ok) {
        setItemError(data.error ?? "Não foi possível cancelar a comanda.");
        return;
      }

      setComandas((prev) => prev.filter((c) => c.id !== selected.id));
      setSelectedId(null);
    } catch {
      setItemError("Erro de conexão. Tente novamente.");
    }
  }

  return (
    <div className="p-8 h-screen flex flex-col max-w-6xl">
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Comandas</h1>
          <p className="text-gray-500">Gestão de mesas do salão.</p>
        </div>
        <div className="flex items-end gap-2">
          <div>
            <label className="text-sm font-medium text-gray-700 block">
              Nº da mesa
            </label>
            <input
              type="number"
              min="1"
              value={newTableNumber}
              onChange={(e) => setNewTableNumber(e.target.value)}
              className="mt-1 w-28 p-2 border border-gray-200 rounded-lg bg-white text-gray-900 outline-none focus:border-indigo-500"
            />
          </div>
          <button
            onClick={handleOpenTable}
            disabled={opening}
            className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
          >
            Abrir Mesa
          </button>
        </div>
      </div>
      {openError && <p className="text-sm text-red-600 mb-4">{openError}</p>}

      <div className="flex-1 flex gap-6 min-h-0">
        <div className="w-1/3 overflow-y-auto grid grid-cols-2 gap-3 content-start">
          {comandas.map((comanda) => (
            <button
              key={comanda.id}
              onClick={() => setSelectedId(comanda.id)}
              className={`p-4 rounded-xl border text-left transition-colors ${
                selectedId === comanda.id
                  ? "border-indigo-400 bg-indigo-50"
                  : "border-gray-200 bg-white hover:bg-gray-50"
              }`}
            >
              <p className="font-bold text-gray-800">
                Mesa {comanda.tableNumber}
              </p>
              <p className="text-xs text-gray-500">
                {comanda.items.length} item(ns)
              </p>
              <p className="text-indigo-600 font-semibold mt-1">
                {formatBRL(comanda.total)}
              </p>
            </button>
          ))}
          {comandas.length === 0 && (
            <p className="col-span-2 text-center text-gray-400 mt-8">
              Nenhuma mesa aberta.
            </p>
          )}
        </div>

        <div className="flex-1 bg-white rounded-2xl border border-gray-100 shadow-sm flex flex-col min-h-0">
          {!selected ? (
            <div className="flex-1 flex items-center justify-center text-gray-400">
              Selecione uma mesa para gerenciar os itens.
            </div>
          ) : (
            <>
              <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-gray-800">
                    Mesa {selected.tableNumber}
                  </h2>
                  <p className="text-sm text-gray-500">
                    Total: {formatBRL(selected.total)}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={handleClose}
                    className="bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-semibold py-2 px-4 rounded-lg transition-colors"
                  >
                    Fechar Conta
                  </button>
                  <button
                    onClick={handleCancel}
                    className="bg-white border border-red-200 text-red-600 hover:bg-red-50 text-sm font-semibold py-2 px-4 rounded-lg transition-colors"
                  >
                    Cancelar
                  </button>
                </div>
              </div>

              {itemError && (
                <p className="text-sm text-red-600 px-6 pt-3">{itemError}</p>
              )}

              <div className="flex-1 flex min-h-0">
                <div className="w-1/2 p-6 overflow-y-auto border-r border-gray-100">
                  <input
                    value={productQuery}
                    onChange={(e) => setProductQuery(e.target.value)}
                    placeholder="Buscar produto..."
                    className="w-full mb-4 p-2 border border-gray-200 rounded-lg bg-white text-gray-900 placeholder:text-gray-400 outline-none focus:border-indigo-500"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    {filteredProducts.map((product) => (
                      <button
                        key={product.id}
                        onClick={() => handleAddItem(product.id)}
                        disabled={product.stock <= 0}
                        className="p-3 rounded-lg border border-gray-100 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed text-left"
                      >
                        <p className="text-sm font-medium text-gray-800">
                          {product.name}
                        </p>
                        <p className="text-xs text-indigo-600 font-semibold">
                          {formatBRL(product.price)}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
                <div className="w-1/2 p-6 overflow-y-auto space-y-3">
                  {selected.items.length === 0 && (
                    <p className="text-sm text-gray-400 text-center mt-8">
                      Nenhum item adicionado.
                    </p>
                  )}
                  {selected.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-100"
                    >
                      <div>
                        <p className="text-sm font-medium text-gray-800">
                          {item.quantity}x {item.name}
                        </p>
                        <p className="text-xs text-gray-500">
                          {formatBRL(item.price)} un
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <p className="text-sm font-semibold text-gray-800">
                          {formatBRL(item.price * item.quantity)}
                        </p>
                        <button
                          onClick={() => handleRemoveItem(item.id)}
                          className="text-xs text-red-600 hover:underline"
                        >
                          Remover
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
