import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { CategoriasClient } from "./categorias-client";

export default async function CategoriasPage() {
  const session = await getSession();

  const categories = await prisma.category.findMany({
    where: { tenantId: session!.tenantId },
    include: { _count: { select: { products: true } } },
    orderBy: { name: "asc" },
  });

  return (
    <CategoriasClient
      initialCategories={categories.map((c) => ({
        id: c.id,
        name: c.name,
        productCount: c._count.products,
      }))}
    />
  );
}
