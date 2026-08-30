import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { ComandasClient } from "./comandas-client";

export default async function ComandasPage() {
  const session = await getSession();

  const tenant = await prisma.tenant.findUnique({
    where: { id: session!.tenantId },
    select: { modules: true },
  });
  if (!tenant?.modules.includes("RESTAURANTE")) {
    redirect("/admin");
  }

  const [comandas, products] = await Promise.all([
    prisma.order.findMany({
      where: { tenantId: session!.tenantId, status: "OPEN" },
      include: { items: { include: { product: true } }, user: { select: { name: true } } },
      orderBy: { createdAt: "asc" },
    }),
    prisma.product.findMany({
      where: { tenantId: session!.tenantId },
      orderBy: { name: "asc" },
    }),
  ]);

  return (
    <ComandasClient
      initialComandas={comandas.map((c) => ({
        id: c.id,
        tableNumber: c.tableNumber,
        total: c.total,
        waiterName: c.user.name,
        items: c.items.map((item) => ({
          id: item.id,
          productId: item.productId,
          name: item.product.name,
          price: item.price,
          quantity: item.quantity,
        })),
      }))}
      products={products.map((p) => ({
        id: p.id,
        name: p.name,
        price: p.price,
        stock: p.stock,
        unit: p.unit,
      }))}
    />
  );
}
