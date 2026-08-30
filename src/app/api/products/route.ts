import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }

  const products = await prisma.product.findMany({
    where: { tenantId: session.tenantId },
    include: { category: true },
    orderBy: { name: "asc" },
  });

  return NextResponse.json(products);
}

const createProductSchema = z.object({
  name: z.string().min(1),
  price: z.number().positive(),
  stock: z.number().nonnegative(),
  unit: z.string().min(1).default("UN"),
  barcode: z.string().optional(),
  categoryId: z.string().uuid().optional(),
});

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }
  if (!["ADMIN", "SUPER_ADMIN", "MANAGER"].includes(session.role)) {
    return NextResponse.json({ error: "Sem permissão." }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  const parsed = createProductSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Dados inválidos." }, { status: 400 });
  }

  const product = await prisma.product.create({
    data: { ...parsed.data, tenantId: session.tenantId },
  });

  return NextResponse.json(product, { status: 201 });
}
