import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

export async function POST(
  _request: Request,
  context: RouteContext<"/api/comandas/[id]/cancel">
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }

  const { id } = await context.params;

  try {
    await prisma.$transaction(async (tx) => {
      const order = await tx.order.findFirst({
        where: { id, tenantId: session.tenantId, status: "OPEN" },
        include: { items: true },
      });
      if (!order) throw new Error("COMANDA_NOT_FOUND");

      for (const item of order.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { increment: item.quantity } },
        });
      }

      await tx.order.update({
        where: { id },
        data: { status: "CANCELLED" },
      });
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof Error && error.message === "COMANDA_NOT_FOUND") {
      return NextResponse.json(
        { error: "Comanda não encontrada ou já fechada." },
        { status: 404 }
      );
    }
    return NextResponse.json(
      { error: "Erro ao cancelar comanda." },
      { status: 500 }
    );
  }
}
