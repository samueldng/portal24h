import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { VendasClient } from "./vendas-client";

const PAGE_SIZE = 20;

export default async function VendasPage() {
  const session = await getSession();
  if (!["ADMIN", "SUPER_ADMIN", "MANAGER"].includes(session!.role)) {
    redirect("/admin");
  }

  const where = { tenantId: session!.tenantId, status: "CLOSED" as const };

  const [orders, count, sum] = await Promise.all([
    prisma.order.findMany({
      where,
      include: {
        items: { include: { product: { select: { name: true } } } },
        user: { select: { name: true } },
      },
      orderBy: { createdAt: "desc" },
      take: PAGE_SIZE,
    }),
    prisma.order.count({ where }),
    prisma.order.aggregate({ where, _sum: { total: true } }),
  ]);

  return (
    <VendasClient
      initialOrders={orders.map((o) => ({
        id: o.id,
        createdAt: o.createdAt.toISOString(),
        tableNumber: o.tableNumber,
        total: o.total,
        operatorName: o.user.name,
        items: o.items.map((item) => ({
          id: item.id,
          productName: item.product.name,
          quantity: item.quantity,
          price: item.price,
        })),
      }))}
      initialCount={count}
      initialSum={sum._sum.total ?? 0}
      pageSize={PAGE_SIZE}
    />
  );
}
