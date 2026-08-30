import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

export async function GET(
  _request: Request,
  context: RouteContext<"/api/comandas/[id]">
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }

  const { id } = await context.params;
  const comanda = await prisma.order.findFirst({
    where: { id, tenantId: session.tenantId },
    include: {
      items: { include: { product: true } },
      user: { select: { name: true } },
    },
  });

  if (!comanda) {
    return NextResponse.json(
      { error: "Comanda não encontrada." },
      { status: 404 }
    );
  }

  return NextResponse.json(comanda);
}
