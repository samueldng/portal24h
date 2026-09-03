"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { Module } from "@/generated/prisma";

const ADMIN_ROLES = ["ADMIN", "SUPER_ADMIN", "MANAGER"];

const links = [
  { href: "/admin", label: "Visão Geral", modules: null, roles: null },
  { href: "/admin/produtos", label: "Produtos", modules: null, roles: null },
  { href: "/admin/categorias", label: "Categorias", modules: null, roles: null },
  {
    href: "/admin/comandas",
    label: "Comandas",
    modules: ["RESTAURANTE"] as Module[],
    roles: null,
  },
  {
    href: "/admin/vendas",
    label: "Histórico de Vendas",
    modules: null,
    roles: ADMIN_ROLES,
  },
  { href: "/admin/configuracoes", label: "Configurações", modules: null, roles: null },
];

export function AdminNav({
  tenantName,
  userName,
  userRole,
  modules,
}: {
  tenantName: string;
  userName: string;
  userRole: string;
  modules: Module[];
}) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  const visibleLinks = links.filter(
    (link) =>
      (!link.modules || link.modules.some((m) => modules.includes(m))) &&
      (!link.roles || link.roles.includes(userRole))
  );

  return (
    <aside className="w-64 shrink-0 bg-slate-900 text-white flex flex-col min-h-screen">
      <div className="p-6 border-b border-white/10">
        <h2 className="text-xl font-bold">{tenantName}</h2>
        <p className="text-sm text-slate-400">Painel Administrativo</p>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        {visibleLinks.map((link) => {
          const active =
            link.href === "/admin"
              ? pathname === "/admin"
              : pathname.startsWith(link.href);
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`block px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                active
                  ? "bg-indigo-600 text-white"
                  : "text-slate-300 hover:bg-white/5 hover:text-white"
              }`}
            >
              {link.label}
            </Link>
          );
        })}
        <Link
          href="/pdv"
          className="block px-4 py-2.5 rounded-lg text-sm font-medium text-slate-300 hover:bg-white/5 hover:text-white transition-colors"
        >
          Acessar PDV
        </Link>
      </nav>

      <div className="p-4 border-t border-white/10 flex items-center justify-between">
        <span className="text-sm text-slate-300 truncate">{userName}</span>
        <button
          onClick={handleLogout}
          className="text-sm text-slate-400 hover:text-white underline shrink-0"
        >
          Sair
        </button>
      </div>
    </aside>
  );
}
