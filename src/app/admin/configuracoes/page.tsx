import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { ConfiguracoesClient } from "./configuracoes-client";

export default async function ConfiguracoesPage() {
  const session = await getSession();

  const tenant = await prisma.tenant.findUnique({
    where: { id: session!.tenantId },
    select: { name: true, cnpj: true, modules: true },
  });

  return (
    <ConfiguracoesClient
      tenantName={tenant?.name ?? ""}
      tenantCnpj={tenant?.cnpj ?? null}
      initialModules={tenant?.modules ?? []}
      canEdit={session!.role === "ADMIN" || session!.role === "SUPER_ADMIN"}
    />
  );
}
