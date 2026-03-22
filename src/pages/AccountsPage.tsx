import { useCallback, useEffect, useState } from "react";
import * as api from "../api/financeApi";
import { parseApiError } from "../api/client";
import type { Account } from "../types/models";
import { formatVnd } from "../utils/format";

export function AccountsPage(): React.ReactElement {
  const [items, setItems] = useState<Account[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [editing, setEditing] = useState<Account | null>(null);
  const [pending, setPending] = useState(false);

  const load = useCallback(async () => {
    setError(null);
    try {
      const list = await api.fetchAccounts();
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
      await api.createAccount({ name: name.trim() });
      setName("");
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
      await api.updateAccount(editing.id, { name: name.trim() });
      setEditing(null);
      setName("");
      await load();
    } catch (ex) {
      setError(parseApiError(ex));
    } finally {
      setPending(false);
    }
  }

  async function remove(a: Account): Promise<void> {
    if (a.isSystem) {
      setError("Không xoá ví hệ thống từ giao diện này.");
      return;
    }
    if (!confirm(`Xoá mềm ví "${a.name}"?`)) return;
    try {
      await api.deleteAccount(a.id);
      await load();
    } catch (ex) {
      setError(parseApiError(ex));
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Ví / tài khoản nguồn</h1>
        <p className="text-sm text-slate-500">Số dư cập nhật theo giao dịch thu chi.</p>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <form
        onSubmit={editing ? saveEdit : create}
        className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-end md:p-6"
      >
        <div className="flex-1">
          <label className="text-sm text-slate-600">{editing ? "Tên mới" : "Tên ví mới"}</label>
          <input
            required
            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ví chính"
          />
        </div>
        <div className="flex gap-2">
          <button
            type="submit"
            disabled={pending}
            className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
          >
            {editing ? "Lưu" : "Thêm ví"}
          </button>
          {editing && (
            <button
              type="button"
              className="rounded-lg border px-4 py-2 text-sm"
              onClick={() => {
                setEditing(null);
                setName("");
              }}
            >
              Huỷ
            </button>
          )}
        </div>
      </form>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((a) => (
          <div
            key={a.id}
            className={`rounded-xl border bg-white p-4 shadow-sm ${
              a.balance < 0 ? "border-amber-300" : "border-slate-200"
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-semibold text-slate-900">{a.name}</h3>
                <p className="text-xs text-slate-500">
                  {a.isSystem ? "Ví hệ thống" : "Ví của bạn"}
                </p>
              </div>
              {a.balance < 0 && (
                <span className="shrink-0 rounded bg-amber-100 px-2 py-0.5 text-xs text-amber-900">Âm</span>
              )}
            </div>
            <p className={`mt-3 text-xl font-semibold ${a.balance < 0 ? "text-amber-700" : "text-slate-800"}`}>
              {formatVnd(a.balance)}
            </p>
            <div className="mt-3 flex gap-2 text-sm">
              <button
                type="button"
                className="text-emerald-700 hover:underline"
                onClick={() => {
                  setEditing(a);
                  setName(a.name);
                }}
              >
                Đổi tên
              </button>
              {!a.isSystem && (
                <button type="button" className="text-red-600 hover:underline" onClick={() => void remove(a)}>
                  Xoá
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
