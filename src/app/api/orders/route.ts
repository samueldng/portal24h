import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

const createOrderSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string().uuid(),
        quantity: z.number().positive(),
      })
    )
    .min(1),
  tableNumber: z.number().int().positive().optional(),
});

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = createOrderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Dados inválidos." }, { status: 400 });
  }

  const { items, tableNumber } = parsed.data;

  try {
    const order = await prisma.$transaction(async (tx) => {
      const productIds = items.map((item) => item.productId);
      const products = await tx.product.findMany({
        where: { id: { in: productIds }, tenantId: session.tenantId },
      });

      if (products.length !== productIds.length) {
        throw new Error("PRODUCT_NOT_FOUND");
      }

      const productMap = new Map(products.map((p) => [p.id, p]));

      let total = 0;
      for (const item of items) {
        const product = productMap.get(item.productId)!;
        if (product.stock < item.quantity) {
          throw new Error(`OUT_OF_STOCK:${product.name}`);
        }
        total += product.price * item.quantity;
      }

      const created = await tx.order.create({
        data: {
          tenantId: session.tenantId,
          userId: session.userId,
          tableNumber,
          status: "CLOSED",
          total,
          items: {
            create: items.map((item) => ({
              productId: item.productId,
              quantity: item.quantity,
              price: productMap.get(item.productId)!.price,
            })),
          },
        },
        include: { items: true },
      });

      for (const item of items) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { decrement: item.quantity } },
        });
      }

      return created;
    });

    return NextResponse.json(order, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message.startsWith("OUT_OF_STOCK:")) {
      return NextResponse.json(
        { error: `Estoque insuficiente: ${error.message.split(":")[1]}` },
        { status: 409 }
      );
    }
    if (error instanceof Error && error.message === "PRODUCT_NOT_FOUND") {
      return NextResponse.json(
        { error: "Produto não encontrado." },
        { status: 404 }
      );
    }
    return NextResponse.json(
      { error: "Erro ao finalizar venda." },
      { status: 500 }
    );
  }
}

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }

  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  const orders = await prisma.order.findMany({
    where: {
      tenantId: session.tenantId,
      status: "CLOSED",
      createdAt: { gte: startOfDay },
    },
    orderBy: { createdAt: "desc" },
  });

  const totalToday = orders.reduce((sum, order) => sum + order.total, 0);

  return NextResponse.json({ orders, totalToday, count: orders.length });
}
