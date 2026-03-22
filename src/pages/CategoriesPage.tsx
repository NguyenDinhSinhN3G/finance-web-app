import { useCallback, useEffect, useState } from "react";
import * as api from "../api/financeApi";
import { parseApiError } from "../api/client";
import { useAuth } from "../context/AuthContext";
import type { Category } from "../types/models";

export function CategoriesPage(): React.ReactElement {
  const { isAdmin } = useAuth();
  const [items, setItems] = useState<Category[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [systemCat, setSystemCat] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [pending, setPending] = useState(false);

  const load = useCallback(async () => {
    setError(null);
    try {
      const list = await api.fetchCategories();
      setItems(list);
    } catch (e) {
      setError(parseApiError(e));
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function create(e: React.FormEvent): Promise<void> {
    e.preventDefault();
    if (!name.trim()) return;
    setPending(true);
    try {
      await api.createCategory({
        name: name.trim(),
        isSystem: isAdmin && systemCat,
      });
      setName("");
      setSystemCat(false);
      await load();
    } catch (ex) {
      setError(parseApiError(ex));
    } finally {
      setPending(false);
    }
  }

  async function saveEdit(e: React.FormEvent): Promise<void> {
    e.preventDefault();
    if (!editing || !name.trim()) return;
    setPending(true);
    try {
      await api.updateCategory(editing.id, { name: name.trim() });
      setEditing(null);
      setName("");
      await load();
    } catch (ex) {
      setError(parseApiError(ex));
    } finally {
      setPending(false);
    }
  }

  async function remove(c: Category): Promise<void> {
    if (!confirm(`Xoá mềm danh mục "${c.name}"?`)) return;
    try {
      await api.deleteCategory(c.id);
      await load();
    } catch (ex) {
      setError(parseApiError(ex));
    }
  }

  function startEdit(c: Category): void {
    setEditing(c);
    setName(c.name);
  }

  function cancelEdit(): void {
    setEditing(null);
    setName("");
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Danh mục</h1>
        <p className="text-sm text-slate-500">
          Danh mục chỉ là nhóm giao dịch; <strong>thu hay chi</strong> do bạn chọn khi ghi giao dịch (cùng một danh mục
          có thể dùng cho cả thu và chi). {isAdmin && "Admin có thể thêm danh mục hệ thống."}
        </p>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <form
        onSubmit={editing ? saveEdit : create}
        className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm md:p-6"
      >
        <h2 className="font-medium text-slate-800">{editing ? "Cập nhật danh mục" : "Thêm danh mục"}</h2>
        <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-end">
          <div className="min-w-[200px] flex-1">
            <label className="text-sm text-slate-600">Tên</label>
            <input
              required
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ví dụ: Lương, Ăn uống…"
            />
          </div>
          {!editing && isAdmin && (
            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input type="checkbox" checked={systemCat} onChange={(e) => setSystemCat(e.target.checked)} />
              Danh mục hệ thống
            </label>
          )}
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={pending}
              className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
            >
              {pending ? "…" : editing ? "Lưu" : "Thêm"}
            </button>
            {editing && (
              <button type="button" className="rounded-lg border px-4 py-2 text-sm" onClick={cancelEdit}>
                Huỷ
              </button>
            )}
          </div>
        </div>
      </form>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full min-w-[400px] text-left text-sm">
          <thead className="border-b bg-slate-50 text-slate-600">
            <tr>
              <th className="px-4 py-3 font-medium">Tên</th>
              <th className="px-4 py-3 font-medium">Nguồn</th>
              <th className="px-4 py-3 font-medium" />
            </tr>
          </thead>
          <tbody>
            {items.map((c) => (
              <tr key={c.id} className="border-b border-slate-50">
                <td className="px-4 py-3 font-medium">{c.name}</td>
                <td className="px-4 py-3">
                  {c.isSystem ? (
                    <span className="rounded bg-slate-100 px-2 py-0.5 text-xs">Hệ thống</span>
                  ) : (
                    <span className="rounded bg-emerald-50 px-2 py-0.5 text-xs text-emerald-800">Của bạn</span>
                  )}
                </td>
                <td className="space-x-2 px-4 py-3 text-right">
                  <button type="button" className="text-emerald-700 hover:underline" onClick={() => startEdit(c)}>
                    Sửa
                  </button>
                  <button type="button" className="text-red-600 hover:underline" onClick={() => void remove(c)}>
                    Xoá
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
