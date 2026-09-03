"use client";

import { Fragment, useState } from "react";

interface OrderItemVM {
  id: string;
  productName: string;
  quantity: number;
  price: number;
}

interface OrderVM {
  id: string;
  createdAt: string;
  tableNumber: number | null;
  total: number;
  operatorName: string;
  items: OrderItemVM[];
}

function formatBRL(value: number) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function formatDateTime(iso: string) {
  return new Date(iso).toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

const inputClass =
  "p-2 border border-gray-200 rounded-lg bg-white text-gray-900 outline-none focus:border-indigo-500";

export function VendasClient({
  initialOrders,
  initialCount,
  initialSum,
  pageSize,
}: {
  initialOrders: OrderVM[];
  initialCount: number;
  initialSum: number;
  pageSize: number;
}) {
  const [orders, setOrders] = useState(initialOrders);
  const [count, setCount] = useState(initialCount);
  const [sum, setSum] = useState(initialSum);
  const [page, setPage] = useState(1);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const totalPages = Math.max(1, Math.ceil(count / pageSize));

  async function fetchPage(nextPage: number, nextFrom = from, nextTo = to) {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        page: String(nextPage),
        pageSize: String(pageSize),
      });
      if (nextFrom) params.set("from", nextFrom);
      if (nextTo) params.set("to", nextTo);

      const res = await fetch(`/api/orders?${params.toString()}`);
      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? "Não foi possível carregar as vendas.");
        return;
      }

      setOrders(
        data.orders.map((o: {
          id: string;
          createdAt: string;
          tableNumber: number | null;
          total: number;
          user: { name: string };
          items: { id: string; quantity: number; price: number; product: { name: string } }[];
        }) => ({
          id: o.id,
          createdAt: o.createdAt,
          tableNumber: o.tableNumber,
          total: o.total,
          operatorName: o.user.name,
          items: o.items.map((item) => ({
            id: item.id,
            productName: item.product.name,
            quantity: item.quantity,
            price: item.price,
          })),
        }))
      );
      setCount(data.count);
      setSum(data.total);
      setPage(nextPage);
    } catch {
      setError("Erro de conexão. Tente novamente.");
    } finally {
      setLoading(false);
    }
  }

  function applyFilter() {
    fetchPage(1);
  }

  function applyPreset(days: number | null) {
    if (days === null) {
      setFrom("");
      setTo("");
      fetchPage(1, "", "");
      return;
    }
    const end = new Date();
    const start = new Date();
    start.setDate(start.getDate() - (days - 1));
    const toStr = end.toISOString().slice(0, 10);
    const fromStr = start.toISOString().slice(0, 10);
    setFrom(fromStr);
    setTo(toStr);
    fetchPage(1, fromStr, toStr);
  }

  return (
    <div className="p-8 max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">
          Histórico de Vendas
        </h1>
        <p className="text-gray-500">
          Consulte todas as vendas finalizadas do seu estabelecimento.
        </p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-wrap items-end gap-4">
        <div>
          <label className="text-sm font-medium text-gray-700 block">De</label>
          <input
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className={inputClass}
          />
        </div>
        <div>
          <label className="text-sm font-medium text-gray-700 block">Até</label>
          <input
            type="date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className={inputClass}
          />
        </div>
        <button
          onClick={applyFilter}
          className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
        >
          Filtrar
        </button>
        <div className="flex gap-2 ml-auto">
          <button
            onClick={() => applyPreset(1)}
            className="text-sm text-gray-600 hover:text-indigo-600 underline"
          >
            Hoje
          </button>
          <button
            onClick={() => applyPreset(7)}
            className="text-sm text-gray-600 hover:text-indigo-600 underline"
          >
            7 dias
          </button>
          <button
            onClick={() => applyPreset(30)}
            className="text-sm text-gray-600 hover:text-indigo-600 underline"
          >
            30 dias
          </button>
          <button
            onClick={() => applyPreset(null)}
            className="text-sm text-gray-600 hover:text-indigo-600 underline"
          >
            Tudo
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <p className="text-sm text-gray-500">Total no período</p>
          <p className="text-2xl font-bold text-gray-800 mt-1">
            {formatBRL(sum)}
          </p>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <p className="text-sm text-gray-500">Pedidos no período</p>
          <p className="text-2xl font-bold text-gray-800 mt-1">{count}</p>
        </div>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-500 text-left">
            <tr>
              <th className="p-4">Data/Hora</th>
              <th className="p-4">Operador</th>
              <th className="p-4">Mesa</th>
              <th className="p-4">Itens</th>
              <th className="p-4">Total</th>
              <th className="p-4"></th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <Fragment key={order.id}>
                <tr className="border-t border-gray-100">
                  <td className="p-4 text-gray-800">
                    {formatDateTime(order.createdAt)}
                  </td>
                  <td className="p-4 text-gray-600">{order.operatorName}</td>
                  <td className="p-4 text-gray-500">
                    {order.tableNumber ?? "—"}
                  </td>
                  <td className="p-4 text-gray-500">{order.items.length}</td>
                  <td className="p-4 font-semibold text-gray-800">
                    {formatBRL(order.total)}
                  </td>
                  <td className="p-4">
                    <button
                      onClick={() =>
                        setExpandedId(expandedId === order.id ? null : order.id)
                      }
                      className="text-sm text-indigo-600 hover:underline"
                    >
                      {expandedId === order.id ? "Ocultar" : "Detalhes"}
                    </button>
                  </td>
                </tr>
                {expandedId === order.id && (
                  <tr className="bg-gray-50">
                    <td colSpan={6} className="p-4">
                      <ul className="space-y-1">
                        {order.items.map((item) => (
                          <li
                            key={item.id}
                            className="flex justify-between text-gray-600"
                          >
                            <span>
                              {item.quantity}x {item.productName}
                            </span>
                            <span>{formatBRL(item.price * item.quantity)}</span>
                          </li>
                        ))}
                      </ul>
                    </td>
                  </tr>
                )}
              </Fragment>
            ))}
            {orders.length === 0 && !loading && (
              <tr>
                <td colSpan={6} className="p-6 text-center text-gray-400">
                  Nenhuma venda encontrada no período.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between">
        <button
          onClick={() => fetchPage(page - 1)}
          disabled={page <= 1 || loading}
          className="text-sm font-medium text-gray-600 disabled:opacity-40 hover:text-indigo-600"
        >
          ← Anterior
        </button>
        <span className="text-sm text-gray-500">
          Página {page} de {totalPages}
        </span>
        <button
          onClick={() => fetchPage(page + 1)}
          disabled={page >= totalPages || loading}
          className="text-sm font-medium text-gray-600 disabled:opacity-40 hover:text-indigo-600"
        >
          Próxima →
        </button>
      </div>
    </div>
  );
}
