import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { AdminNav } from "./admin-nav";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();

  const tenant = await prisma.tenant.findUnique({
    where: { id: session!.tenantId },
    select: { name: true, modules: true },
  });

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <AdminNav
        tenantName={tenant?.name ?? "Portal 24h"}
        userName={session!.name}
        userRole={session!.role}
        modules={tenant?.modules ?? []}
      />
      <main className="flex-1 min-w-0">{children}</main>
    </div>
  );
}
