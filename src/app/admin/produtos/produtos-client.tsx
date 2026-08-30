"use client";

import { useMemo, useState, type FormEvent } from "react";
import { BarcodeScanner } from "@/components/BarcodeScanner";

interface ProductVM {
  id: string;
  name: string;
  price: number;
  stock: number;
  unit: string;
  barcode: string | null;
  categoryId: string | null;
  categoryName: string | null;
}

interface CategoryVM {
  id: string;
  name: string;
}

function formatBRL(value: number) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

const inputClass =
  "mt-1 w-full p-2 border border-gray-200 rounded-lg bg-white text-gray-900 placeholder:text-gray-400 outline-none focus:border-indigo-500";

export function ProdutosClient({
  initialProducts,
  categories,
}: {
  initialProducts: ProductVM[];
  categories: CategoryVM[];
}) {
  const [products, setProducts] = useState(initialProducts);
  const [query, setQuery] = useState("");

  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");
  const [unit, setUnit] = useState("UN");
  const [barcode, setBarcode] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<{
    name: string;
    price: string;
    stock: string;
    unit: string;
    barcode: string;
    categoryId: string;
  } | null>(null);
  const [rowError, setRowError] = useState<string | null>(null);
  const [scanning, setScanning] = useState<"create" | "edit" | null>(null);

  const filteredProducts = useMemo(() => {
    if (!query.trim()) return products;
    const q = query.toLowerCase();
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.barcode && p.barcode.toLowerCase().includes(q))
    );
  }, [products, query]);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setSaving(true);

    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          price: Number(price),
          stock: Number(stock),
          unit,
          barcode: barcode || undefined,
          categoryId: categoryId || undefined,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? "Não foi possível salvar o produto.");
        return;
      }

      const category = categories.find((c) => c.id === categoryId);
      setProducts((prev) =>
        [
          ...prev,
          {
            id: data.id,
            name: data.name,
            price: data.price,
            stock: data.stock,
            unit: data.unit,
            barcode: data.barcode,
            categoryId: data.categoryId,
            categoryName: category?.name ?? null,
          },
        ].sort((a, b) => a.name.localeCompare(b.name))
      );
      setName("");
      setPrice("");
      setStock("");
      setBarcode("");
      setCategoryId("");
    } catch {
      setError("Erro de conexão. Tente novamente.");
    } finally {
      setSaving(false);
    }
  }

  function startEdit(product: ProductVM) {
    setEditingId(product.id);
    setRowError(null);
    setEditDraft({
      name: product.name,
      price: String(product.price),
      stock: String(product.stock),
      unit: product.unit,
      barcode: product.barcode ?? "",
      categoryId: product.categoryId ?? "",
    });
  }

  function cancelEdit() {
    setEditingId(null);
    setEditDraft(null);
    setRowError(null);
  }

  async function saveEdit(id: string) {
    if (!editDraft) return;
    setRowError(null);

    try {
      const res = await fetch(`/api/products/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: editDraft.name,
          price: Number(editDraft.price),
          stock: Number(editDraft.stock),
          unit: editDraft.unit,
          barcode: editDraft.barcode || null,
          categoryId: editDraft.categoryId || null,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setRowError(data.error ?? "Não foi possível salvar.");
        return;
      }

      const category = categories.find((c) => c.id === data.categoryId);
      setProducts((prev) =>
        prev
          .map((p) =>
            p.id === id
              ? {
                  id: data.id,
                  name: data.name,
                  price: data.price,
                  stock: data.stock,
                  unit: data.unit,
                  barcode: data.barcode,
                  categoryId: data.categoryId,
                  categoryName: category?.name ?? null,
                }
              : p
          )
          .sort((a, b) => a.name.localeCompare(b.name))
      );
      cancelEdit();
    } catch {
      setRowError("Erro de conexão. Tente novamente.");
    }
  }

  function handleScanned(code: string) {
    if (scanning === "create") {
      setBarcode(code);
    } else if (scanning === "edit" && editDraft) {
      setEditDraft({ ...editDraft, barcode: code });
    }
    setScanning(null);
  }

  async function handleDelete(id: string) {
    if (!confirm("Excluir este produto? Esta ação não pode ser desfeita.")) {
      return;
    }

    try {
      const res = await fetch(`/api/products/${id}`, { method: "DELETE" });
      const data = await res.json();

      if (!res.ok) {
        alert(data.error ?? "Não foi possível excluir o produto.");
        return;
      }

      setProducts((prev) => prev.filter((p) => p.id !== id));
    } catch {
      alert("Erro de conexão. Tente novamente.");
    }
  }

  return (
    <div className="p-8 max-w-6xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">
          Gerenciar Produtos
        </h1>
        <p className="text-gray-500">
          Cadastre e edite os produtos disponíveis para venda.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 grid grid-cols-2 md:grid-cols-6 gap-4 items-end"
      >
        <div className="col-span-2">
          <label className="text-sm font-medium text-gray-700">Nome</label>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={inputClass}
          />
        </div>
        <div>
          <label className="text-sm font-medium text-gray-700">Preço</label>
          <input
            required
            type="number"
            step="0.01"
            min="0"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className={inputClass}
          />
        </div>
        <div>
          <label className="text-sm font-medium text-gray-700">
            Estoque
          </label>
          <input
            required
            type="number"
            step="0.01"
            min="0"
            value={stock}
            onChange={(e) => setStock(e.target.value)}
            className={inputClass}
          />
        </div>
        <div>
          <label className="text-sm font-medium text-gray-700">
            Unidade
          </label>
          <select
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
            className={inputClass}
          >
            <option value="UN">UN</option>
            <option value="KG">KG</option>
            <option value="MT">MT</option>
            <option value="LT">LT</option>
          </select>
        </div>
        <div>
          <label className="text-sm font-medium text-gray-700">
            Categoria
          </label>
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className={inputClass}
          >
            <option value="">Sem categoria</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div className="col-span-2 md:col-span-3">
          <label className="text-sm font-medium text-gray-700">
            Código de barras (opcional)
          </label>
          <div className="flex gap-2">
            <input
              value={barcode}
              onChange={(e) => setBarcode(e.target.value)}
              placeholder="Digite ou escaneie"
              className={inputClass}
            />
            <button
              type="button"
              onClick={() => setScanning("create")}
              title="Escanear com a câmera"
              className="mt-1 px-3 border border-gray-200 rounded-lg bg-white hover:bg-gray-50 text-lg shrink-0"
            >
              📷
            </button>
          </div>
        </div>
        <div className="col-span-2 md:col-span-6">
          {error && <p className="text-sm text-red-600 mb-2">{error}</p>}
          <button
            type="submit"
            disabled={saving}
            className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
          >
            {saving ? "Salvando..." : "Adicionar Produto"}
          </button>
        </div>
      </form>

      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Buscar por nome ou código de barras..."
        className="w-full p-3 border border-gray-200 rounded-xl bg-white text-gray-900 placeholder:text-gray-400 outline-none focus:border-indigo-500"
      />

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-500 text-left">
            <tr>
              <th className="p-4">Nome</th>
              <th className="p-4">Categoria</th>
              <th className="p-4">Preço</th>
              <th className="p-4">Estoque</th>
              <th className="p-4">Código</th>
              <th className="p-4"></th>
            </tr>
          </thead>
          <tbody>
            {filteredProducts.map((product) => {
              const isEditing = editingId === product.id;
              return (
                <tr key={product.id} className="border-t border-gray-100 align-top">
                  {isEditing && editDraft ? (
                    <>
                      <td className="p-3">
                        <input
                          value={editDraft.name}
                          onChange={(e) =>
                            setEditDraft({ ...editDraft, name: e.target.value })
                          }
                          className={inputClass}
                        />
                      </td>
                      <td className="p-3">
                        <select
                          value={editDraft.categoryId}
                          onChange={(e) =>
                            setEditDraft({
                              ...editDraft,
                              categoryId: e.target.value,
                            })
                          }
                          className={inputClass}
                        >
                          <option value="">Sem categoria</option>
                          {categories.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.name}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="p-3">
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          value={editDraft.price}
                          onChange={(e) =>
                            setEditDraft({ ...editDraft, price: e.target.value })
                          }
                          className={inputClass}
                        />
                      </td>
                      <td className="p-3">
                        <div className="flex gap-2">
                          <input
                            type="number"
                            step="0.01"
                            min="0"
                            value={editDraft.stock}
                            onChange={(e) =>
                              setEditDraft({
                                ...editDraft,
                                stock: e.target.value,
                              })
                            }
                            className={inputClass}
                          />
                          <select
                            value={editDraft.unit}
                            onChange={(e) =>
                              setEditDraft({
                                ...editDraft,
                                unit: e.target.value,
                              })
                            }
                            className={inputClass}
                          >
                            <option value="UN">UN</option>
                            <option value="KG">KG</option>
                            <option value="MT">MT</option>
                            <option value="LT">LT</option>
                          </select>
                        </div>
                      </td>
                      <td className="p-3">
                        <div className="flex gap-2">
                          <input
                            value={editDraft.barcode}
                            onChange={(e) =>
                              setEditDraft({
                                ...editDraft,
                                barcode: e.target.value,
                              })
                            }
                            className={inputClass}
                          />
                          <button
                            type="button"
                            onClick={() => setScanning("edit")}
                            title="Escanear com a câmera"
                            className="mt-1 px-3 border border-gray-200 rounded-lg bg-white hover:bg-gray-50 text-lg shrink-0"
                          >
                            📷
                          </button>
                        </div>
                      </td>
                      <td className="p-3 space-y-2">
                        {rowError && (
                          <p className="text-xs text-red-600">{rowError}</p>
                        )}
                        <div className="flex gap-2">
                          <button
                            onClick={() => saveEdit(product.id)}
                            className="text-sm font-medium text-indigo-600 hover:underline"
                          >
                            Salvar
                          </button>
                          <button
                            onClick={cancelEdit}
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
                        {product.name}
                      </td>
                      <td className="p-4 text-gray-500">
                        {product.categoryName ?? "—"}
                      </td>
                      <td className="p-4 text-gray-800">
                        {formatBRL(product.price)}
                      </td>
                      <td className="p-4 text-gray-500">
                        {product.stock} {product.unit}
                      </td>
                      <td className="p-4 text-gray-500">
                        {product.barcode ?? "—"}
                      </td>
                      <td className="p-4">
                        <div className="flex gap-3">
                          <button
                            onClick={() => startEdit(product)}
                            className="text-sm font-medium text-indigo-600 hover:underline"
                          >
                            Editar
                          </button>
                          <button
                            onClick={() => handleDelete(product.id)}
                            className="text-sm font-medium text-red-600 hover:underline"
                          >
                            Excluir
                          </button>
                        </div>
                      </td>
                    </>
                  )}
                </tr>
              );
            })}
            {filteredProducts.length === 0 && (
              <tr>
                <td colSpan={6} className="p-6 text-center text-gray-400">
                  Nenhum produto encontrado.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {scanning && (
        <BarcodeScanner
          onDetected={handleScanned}
          onClose={() => setScanning(null)}
        />
      )}
    </div>
  );
}
