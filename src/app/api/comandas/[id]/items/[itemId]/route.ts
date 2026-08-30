import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { recalculateOrderTotal } from "@/lib/comandas";

export async function DELETE(
  _request: Request,
  context: RouteContext<"/api/comandas/[id]/items/[itemId]">
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }

  const { id, itemId } = await context.params;

  try {
    await prisma.$transaction(async (tx) => {
      const order = await tx.order.findFirst({
        where: { id, tenantId: session.tenantId, status: "OPEN" },
      });
      if (!order) throw new Error("COMANDA_NOT_FOUND");

      const item = await tx.orderItem.findFirst({
        where: { id: itemId, orderId: id },
      });
      if (!item) throw new Error("ITEM_NOT_FOUND");

      await tx.orderItem.delete({ where: { id: itemId } });
      await tx.product.update({
        where: { id: item.productId },
        data: { stock: { increment: item.quantity } },
      });
      await recalculateOrderTotal(tx, id);
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof Error && error.message === "COMANDA_NOT_FOUND") {
      return NextResponse.json(
        { error: "Comanda não encontrada ou já fechada." },
        { status: 404 }
      );
    }
    if (error instanceof Error && error.message === "ITEM_NOT_FOUND") {
      return NextResponse.json(
        { error: "Item não encontrado." },
        { status: 404 }
      );
    }
    return NextResponse.json(
      { error: "Erro ao remover item." },
      { status: 500 }
    );
  }
}
