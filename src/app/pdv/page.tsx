import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { PdvClient } from "./pdv-client";

export default async function PDV() {
  const session = await getSession();

  const products = await prisma.product.findMany({
    where: { tenantId: session!.tenantId },
    orderBy: { name: "asc" },
  });

  return (
    <PdvClient
      operatorName={session!.name}
      initialProducts={products.map((p) => ({
        id: p.id,
        name: p.name,
        price: p.price,
        stock: p.stock,
        unit: p.unit,
        barcode: p.barcode,
      }))}
    />
  );
}
