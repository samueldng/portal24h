import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

function formatBRL(value: number) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export default async function AdminDashboard() {
  const session = await getSession();

  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  const [salesToday, openComandas, productCount] = await Promise.all([
    prisma.order.aggregate({
      where: {
        tenantId: session!.tenantId,
        status: "CLOSED",
        createdAt: { gte: startOfDay },
      },
      _sum: { total: true },
      _count: true,
    }),
    prisma.order.count({
      where: { tenantId: session!.tenantId, status: "OPEN" },
    }),
    prisma.product.count({ where: { tenantId: session!.tenantId } }),
  ]);

  const totalToday = salesToday._sum.total ?? 0;

  return (
    <div className="p-8 max-w-5xl">
      <h1 className="text-2xl font-bold text-gray-800 mb-1">Visão Geral</h1>
      <p className="text-gray-500 mb-8">
        Bem-vindo, {session!.name}. Confira o resumo do seu estabelecimento.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <p className="text-sm text-gray-500">Vendas Hoje</p>
          <p className="text-2xl font-bold text-gray-800 mt-1">
            {formatBRL(totalToday)}
          </p>
          <p className="text-xs text-gray-400 mt-1">
            {salesToday._count} pedido(s) finalizado(s)
          </p>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <p className="text-sm text-gray-500">Comandas Abertas</p>
          <p className="text-2xl font-bold text-gray-800 mt-1">
            {openComandas}
          </p>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <p className="text-sm text-gray-500">Produtos Cadastrados</p>
          <p className="text-2xl font-bold text-gray-800 mt-1">
            {productCount}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Link
          href="/pdv"
          className="block text-center bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 px-4 rounded-lg transition-colors shadow-md"
        >
          Acessar PDV / Frente de Caixa
        </Link>
        <Link
          href="/admin/produtos"
          className="block text-center bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 font-semibold py-3 px-4 rounded-lg transition-colors shadow-sm"
        >
          Gerenciar Produtos
        </Link>
      </div>
    </div>
  );
}
