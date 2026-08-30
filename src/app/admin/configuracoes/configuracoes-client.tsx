"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Module } from "@/generated/prisma";

const MODULE_INFO: { value: Module; label: string; description: string }[] = [
  {
    value: "COMERCIO",
    label: "Comércio / Supermercado",
    description: "PDV rápido, cadastro de produtos e controle de estoque.",
  },
  {
    value: "CONSTRUCAO",
    label: "Material de Construção",
    description: "Unidades fracionadas (m, kg, L) e estoque especializado.",
  },
  {
    value: "RESTAURANTE",
    label: "Restaurante / Bar",
    description: "Comandas por mesa, garçons e fechamento de conta.",
  },
];

export function ConfiguracoesClient({
  tenantName,
  tenantCnpj,
  initialModules,
  canEdit,
}: {
  tenantName: string;
  tenantCnpj: string | null;
  initialModules: Module[];
  canEdit: boolean;
}) {
  const router = useRouter();
  const [modules, setModules] = useState<Module[]>(initialModules);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  function toggleModule(mod: Module) {
    setSaved(false);
    setModules((prev) =>
      prev.includes(mod) ? prev.filter((m) => m !== mod) : [...prev, mod]
    );
  }

  async function handleSave() {
    if (modules.length === 0) {
      setError("Selecione ao menos um módulo.");
      return;
    }
    setError(null);
    setSaving(true);

    try {
      const res = await fetch("/api/tenant", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ modules }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? "Não foi possível salvar.");
        return;
      }

      setSaved(true);
      router.refresh();
    } catch {
      setError("Erro de conexão. Tente novamente.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="p-8 max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Configurações</h1>
        <p className="text-gray-500">
          {tenantName}
          {tenantCnpj ? ` · ${tenantCnpj}` : ""}
        </p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-4">
        <div>
          <h2 className="font-semibold text-gray-800">
            Módulos habilitados
          </h2>
          <p className="text-sm text-gray-500">
            Escolha quais frentes de negócio seu estabelecimento utiliza. A
            navegação do painel se adapta automaticamente.
          </p>
        </div>

        <div className="space-y-3">
          {MODULE_INFO.map((mod) => (
            <label
              key={mod.value}
              className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-colors ${
                modules.includes(mod.value)
                  ? "border-indigo-300 bg-indigo-50"
                  : "border-gray-200 hover:bg-gray-50"
              } ${!canEdit ? "cursor-not-allowed opacity-70" : ""}`}
            >
              <input
                type="checkbox"
                checked={modules.includes(mod.value)}
                onChange={() => canEdit && toggleModule(mod.value)}
                disabled={!canEdit}
                className="mt-1"
              />
              <div>
                <p className="font-medium text-gray-800">{mod.label}</p>
                <p className="text-sm text-gray-500">{mod.description}</p>
              </div>
            </label>
          ))}
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}
        {saved && !error && (
          <p className="text-sm text-emerald-600">
            Configurações salvas com sucesso.
          </p>
        )}

        {canEdit && (
          <button
            onClick={handleSave}
            disabled={saving}
            className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
          >
            {saving ? "Salvando..." : "Salvar Configurações"}
          </button>
        )}
        {!canEdit && (
          <p className="text-sm text-gray-400">
            Apenas administradores podem alterar os módulos habilitados.
          </p>
        )}
      </div>
    </div>
  );
}
