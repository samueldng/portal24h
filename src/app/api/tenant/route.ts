import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

const MODULES = ["COMERCIO", "CONSTRUCAO", "RESTAURANTE"] as const;

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }

  const tenant = await prisma.tenant.findUnique({
    where: { id: session.tenantId },
    select: { id: true, name: true, cnpj: true, modules: true },
  });

  return NextResponse.json(tenant);
}

const updateTenantSchema = z.object({
  modules: z.array(z.enum(MODULES)).min(1),
});

export async function PATCH(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }
  if (!["ADMIN", "SUPER_ADMIN"].includes(session.role)) {
    return NextResponse.json({ error: "Sem permissão." }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  const parsed = updateTenantSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Dados inválidos." }, { status: 400 });
  }

  const tenant = await prisma.tenant.update({
    where: { id: session.tenantId },
    data: { modules: parsed.data.modules },
    select: { id: true, name: true, cnpj: true, modules: true },
  });

  return NextResponse.json(tenant);
}
