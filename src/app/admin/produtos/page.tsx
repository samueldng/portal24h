import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { ProdutosClient } from "./produtos-client";

export default async function ProdutosPage() {
  const session = await getSession();

  const [products, categories] = await Promise.all([
    prisma.product.findMany({
      where: { tenantId: session!.tenantId },
      include: { category: true },
      orderBy: { name: "asc" },
    }),
    prisma.category.findMany({
      where: { tenantId: session!.tenantId },
      orderBy: { name: "asc" },
    }),
  ]);

  return (
    <ProdutosClient
      initialProducts={products.map((p) => ({
        id: p.id,
        name: p.name,
        price: p.price,
        stock: p.stock,
        unit: p.unit,
        barcode: p.barcode,
        categoryId: p.categoryId,
        categoryName: p.category?.name ?? null,
      }))}
      categories={categories.map((c) => ({ id: c.id, name: c.name }))}
    />
  );
}
