import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { recalculateOrderTotal } from "@/lib/comandas";

const addItemSchema = z.object({
  productId: z.string().uuid(),
  quantity: z.number().positive(),
});

export async function POST(
  request: Request,
  context: RouteContext<"/api/comandas/[id]/items">
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }

  const { id } = await context.params;
  const body = await request.json().catch(() => null);
  const parsed = addItemSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Dados inválidos." }, { status: 400 });
  }

  try {
    const comanda = await prisma.$transaction(async (tx) => {
      const order = await tx.order.findFirst({
        where: { id, tenantId: session.tenantId, status: "OPEN" },
      });
      if (!order) throw new Error("COMANDA_NOT_FOUND");

      const product = await tx.product.findFirst({
        where: { id: parsed.data.productId, tenantId: session.tenantId },
      });
      if (!product) throw new Error("PRODUCT_NOT_FOUND");
      if (product.stock < parsed.data.quantity) {
        throw new Error(`OUT_OF_STOCK:${product.name}`);
      }

      const existingItem = await tx.orderItem.findFirst({
        where: { orderId: id, productId: product.id, price: product.price },
      });

      if (existingItem) {
        await tx.orderItem.update({
          where: { id: existingItem.id },
          data: { quantity: existingItem.quantity + parsed.data.quantity },
        });
      } else {
        await tx.orderItem.create({
          data: {
            orderId: id,
            productId: product.id,
            quantity: parsed.data.quantity,
            price: product.price,
          },
        });
      }

      await tx.product.update({
        where: { id: product.id },
        data: { stock: { decrement: parsed.data.quantity } },
      });

      await recalculateOrderTotal(tx, id);

      return tx.order.findUniqueOrThrow({
        where: { id },
        include: { items: { include: { product: true } } },
      });
    });

    return NextResponse.json(comanda, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "COMANDA_NOT_FOUND") {
      return NextResponse.json(
        { error: "Comanda não encontrada ou já fechada." },
        { status: 404 }
      );
    }
    if (error instanceof Error && error.message === "PRODUCT_NOT_FOUND") {
      return NextResponse.json(
        { error: "Produto não encontrado." },
        { status: 404 }
      );
    }
    if (error instanceof Error && error.message.startsWith("OUT_OF_STOCK:")) {
      return NextResponse.json(
        { error: `Estoque insuficiente: ${error.message.split(":")[1]}` },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { error: "Erro ao adicionar item." },
      { status: 500 }
    );
  }
}
