import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

export async function POST(
  _request: Request,
  context: RouteContext<"/api/comandas/[id]/close">
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }

  const { id } = await context.params;
  const order = await prisma.order.findFirst({
    where: { id, tenantId: session.tenantId, status: "OPEN" },
    include: { items: true },
  });

  if (!order) {
    return NextResponse.json(
      { error: "Comanda não encontrada ou já fechada." },
      { status: 404 }
    );
  }

  if (order.items.length === 0) {
    return NextResponse.json(
      { error: "Não é possível fechar uma comanda sem itens." },
      { status: 400 }
    );
  }

  const closed = await prisma.order.update({
    where: { id },
    data: { status: "CLOSED" },
    include: { items: { include: { product: true } } },
  });

  return NextResponse.json(closed);
}
