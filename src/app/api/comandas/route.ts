import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }

  const comandas = await prisma.order.findMany({
    where: { tenantId: session.tenantId, status: "OPEN" },
    include: {
      items: { include: { product: true } },
      user: { select: { name: true } },
    },
    orderBy: { createdAt: "asc" },
  });

  return NextResponse.json(comandas);
}

const openComandaSchema = z.object({
  tableNumber: z.number().int().positive(),
});

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = openComandaSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Dados inválidos." }, { status: 400 });
  }

  const alreadyOpen = await prisma.order.findFirst({
    where: {
      tenantId: session.tenantId,
      status: "OPEN",
      tableNumber: parsed.data.tableNumber,
    },
  });
  if (alreadyOpen) {
    return NextResponse.json(
      { error: "Já existe uma comanda aberta para esta mesa." },
      { status: 409 }
    );
  }

  const comanda = await prisma.order.create({
    data: {
      tenantId: session.tenantId,
      userId: session.userId,
      tableNumber: parsed.data.tableNumber,
      status: "OPEN",
      total: 0,
    },
    include: { items: true },
  });

  return NextResponse.json(comanda, { status: 201 });
}
