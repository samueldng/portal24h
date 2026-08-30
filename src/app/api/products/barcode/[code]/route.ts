import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

export async function GET(
  _request: Request,
  context: RouteContext<"/api/products/barcode/[code]">
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }

  const { code } = await context.params;
  const product = await prisma.product.findFirst({
    where: { tenantId: session.tenantId, barcode: code },
    include: { category: true },
  });

  if (!product) {
    return NextResponse.json(
      { error: "Produto não encontrado para este código de barras." },
      { status: 404 }
    );
  }

  return NextResponse.json(product);
}
