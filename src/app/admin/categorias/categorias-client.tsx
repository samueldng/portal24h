"use client";

import { useState, type FormEvent } from "react";

interface CategoryVM {
  id: string;
  name: string;
  productCount: number;
}

const inputClass =
  "mt-1 w-full p-2 border border-gray-200 rounded-lg bg-white text-gray-900 placeholder:text-gray-400 outline-none focus:border-indigo-500";

export function CategoriasClient({
  initialCategories,
}: {
  initialCategories: CategoryVM[];
}) {
  const [categories, setCategories] = useState(initialCategories);
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [rowError, setRowError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setSaving(true);

    try {
      const res = await fetch("/api/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? "Não foi possível salvar a categoria.");
        return;
      }

      setCategories((prev) =>
        [...prev, { id: data.id, name: data.name, productCount: 0 }].sort(
          (a, b) => a.name.localeCompare(b.name)
        )
      );
      setName("");
    } catch {
      setError("Erro de conexão. Tente novamente.");
    } finally {
      setSaving(false);
    }
  }

  function startEdit(category: CategoryVM) {
    setEditingId(category.id);
    setEditName(category.name);
    setRowError(null);
  }

  async function saveEdit(id: string) {
    setRowError(null);
    try {
      const res = await fetch(`/api/categories/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: editName }),
      });
      const data = await res.json();

      if (!res.ok) {
        setRowError(data.error ?? "Não foi possível salvar.");
        return;
      }

      setCategories((prev) =>
        prev
          .map((c) => (c.id === id ? { ...c, name: data.name } : c))
          .sort((a, b) => a.name.localeCompare(b.name))
      );
      setEditingId(null);
    } catch {
      setRowError("Erro de conexão. Tente novamente.");
    }
  }

  async function handleDelete(id: string) {
    if (
      !confirm(
        "Excluir esta categoria? Os produtos vinculados ficarão sem categoria."
      )
    ) {
      return;
    }

    try {
      const res = await fetch(`/api/categories/${id}`, { method: "DELETE" });
      const data = await res.json();

      if (!res.ok) {
        alert(data.error ?? "Não foi possível excluir a categoria.");
        return;
      }

      setCategories((prev) => prev.filter((c) => c.id !== id));
    } catch {
      alert("Erro de conexão. Tente novamente.");
    }
  }

  return (
    <div className="p-8 max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Categorias</h1>
        <p className="text-gray-500">
          Organize seus produtos em categorias para facilitar a busca no PDV.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex gap-4 items-end"
      >
        <div className="flex-1">
          <label className="text-sm font-medium text-gray-700">Nome</label>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={inputClass}
          />
        </div>
        <button
          type="submit"
          disabled={saving}
          className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
        >
          {saving ? "Salvando..." : "Adicionar"}
        </button>
      </form>
      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-500 text-left">
            <tr>
              <th className="p-4">Nome</th>
              <th className="p-4">Produtos</th>
              <th className="p-4"></th>
            </tr>
          </thead>
          <tbody>
            {categories.map((category) => (
              <tr key={category.id} className="border-t border-gray-100">
                {editingId === category.id ? (
                  <>
                    <td className="p-3">
                      <input
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className={inputClass}
                      />
                    </td>
                    <td className="p-4 text-gray-500">
                      {category.productCount}
                    </td>
                    <td className="p-3">
                      {rowError && (
                        <p className="text-xs text-red-600 mb-1">
                          {rowError}
                        </p>
                      )}
                      <div className="flex gap-3">
                        <button
                          onClick={() => saveEdit(category.id)}
                          className="text-sm font-medium text-indigo-600 hover:underline"
                        >
                          Salvar
                        </button>
                        <button
                          onClick={() => setEditingId(null)}
                          className="text-sm font-medium text-gray-500 hover:underline"
                        >
                          Cancelar
                        </button>
                      </div>
                    </td>
                  </>
                ) : (
                  <>
                    <td className="p-4 font-medium text-gray-800">
                      {category.name}
                    </td>
                    <td className="p-4 text-gray-500">
                      {category.productCount}
                    </td>
                    <td className="p-4">
                      <div className="flex gap-3">
                        <button
                          onClick={() => startEdit(category)}
                          className="text-sm font-medium text-indigo-600 hover:underline"
                        >
                          Editar
                        </button>
                        <button
                          onClick={() => handleDelete(category.id)}
                          className="text-sm font-medium text-red-600 hover:underline"
                        >
                          Excluir
                        </button>
                      </div>
                    </td>
                  </>
                )}
              </tr>
            ))}
            {categories.length === 0 && (
              <tr>
                <td colSpan={3} className="p-6 text-center text-gray-400">
                  Nenhuma categoria cadastrada.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
