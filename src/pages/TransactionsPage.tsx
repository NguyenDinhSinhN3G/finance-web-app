import { useCallback, useEffect, useState } from "react";
import * as api from "../api/financeApi";
import { parseApiError } from "../api/client";
import {
  TransactionType,
  type Account,
  type Category,
  type PagedResult,
  type Transaction,
  type TransactionTypeValue,
} from "../types/models";
import { localCalendarDateYmd } from "../utils/dateRange";
import { formatDateTime, formatVnd, isoToLocalInput, localInputToIso, nowLocalDatetimeInput } from "../utils/format";

export function TransactionsPage(): React.ReactElement {
  const [page, setPage] = useState(1);
  const [result, setResult] = useState<PagedResult<Transaction> | null>(null);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [filterAccount, setFilterAccount] = useState("");
  const [filterCategory, setFilterCategory] = useState("");
  const [filterType, setFilterType] = useState("");
  const [fromDate, setFromDate] = useState(() => localCalendarDateYmd());
  const [toDate, setToDate] = useState(() => localCalendarDateYmd());
  const [searchDraft, setSearchDraft] = useState("");
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState<"create" | "edit" | null>(null);
  const [editing, setEditing] = useState<Transaction | null>(null);

  useEffect(() => {
    const t = window.setTimeout(() => setSearch(searchDraft.trim()), 350);
    return () => window.clearTimeout(t);
  }, [searchDraft]);

  useEffect(() => {
    setPage(1);
  }, [search]);

  const load = useCallback(async () => {
    setError(null);
    try {
      const [tx, acc, cat] = await Promise.all([
        api.fetchTransactions({
          page,
          pageSize: 20,
          accountId: filterAccount || undefined,
          categoryId: filterCategory || undefined,
          type: filterType || undefined,
          search: search || undefined,
          fromUtc: fromDate ? new Date(`${fromDate}T00:00:00`).toISOString() : undefined,
          toUtc: toDate ? new Date(`${toDate}T23:59:59.999`).toISOString() : undefined,
        }),
        accounts.length ? Promise.resolve(accounts) : api.fetchAccounts(),
        categories.length ? Promise.resolve(categories) : api.fetchCategories(),
      ]);
      setResult(tx);
      if (!accounts.length) setAccounts(acc);
      if (!categories.length) setCategories(cat);
    } catch (e) {
      setError(parseApiError(e));
    }
  }, [page, filterAccount, filterCategory, filterType, fromDate, toDate, search, accounts, categories]);

  useEffect(() => {
    void load();
  }, [load]);

  const openCreate = (): void => {
    setEditing(null);
    setModal("create");
  };

  const openEdit = (t: Transaction): void => {
    setEditing(t);
    setModal("edit");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Giao dịch</h1>
          <p className="text-sm text-slate-500">
            Phân trang; tìm theo ghi chú, địa điểm, danh mục, ví. Lọc ngày dùng lịch trình duyệt (giá trị{" "}
            <code className="rounded bg-slate-100 px-1 text-xs">yyyy-mm-dd</code>
            ); mặc định là <strong>hôm nay</strong>.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
        >
          + Thêm giao dịch
        </button>
      </div>

      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full min-w-0">
          <label className="text-xs font-medium text-slate-500">Tìm kiếm</label>
          <input
            type="search"
            enterKeyHint="search"
            placeholder="Ghi chú, địa điểm, tên danh mục hoặc ví…"
            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            value={searchDraft}
            onChange={(e) => setSearchDraft(e.target.value)}
          />
        </div>
        <div className="flex flex-wrap gap-3">
        <select
          className="rounded-lg border border-slate-200 px-2 py-1.5 text-sm"
          value={filterType}
          onChange={(e) => {
            setPage(1);
            setFilterType(e.target.value);
          }}
        >
          <option value="">Mọi loại</option>
          <option value={TransactionType.Income}>Thu</option>
          <option value={TransactionType.Expense}>Chi</option>
        </select>
        <select
          className="min-w-[140px] rounded-lg border border-slate-200 px-2 py-1.5 text-sm"
          value={filterAccount}
          onChange={(e) => {
            setPage(1);
            setFilterAccount(e.target.value);
          }}
        >
          <option value="">Mọi ví</option>
          {accounts.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name}
            </option>
          ))}
        </select>
        <select
          className="min-w-[160px] rounded-lg border border-slate-200 px-2 py-1.5 text-sm"
          value={filterCategory}
          onChange={(e) => {
            setPage(1);
            setFilterCategory(e.target.value);
          }}
        >
          <option value="">Mọi danh mục</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <label className="flex items-center gap-2 text-sm text-slate-600">
          Từ
          <input
            type="date"
            className="rounded-lg border border-slate-200 px-2 py-1.5"
            value={fromDate}
            onChange={(e) => {
              setPage(1);
              setFromDate(e.target.value);
            }}
          />
        </label>
        <label className="flex items-center gap-2 text-sm text-slate-600">
          Đến
          <input
            type="date"
            className="rounded-lg border border-slate-200 px-2 py-1.5"
            value={toDate}
            onChange={(e) => {
              setPage(1);
              setToDate(e.target.value);
            }}
          />
        </label>
        <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-2 sm:border-0 sm:pt-0">
          <button
            type="button"
            className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-700 hover:bg-slate-50"
            onClick={() => {
              const t = localCalendarDateYmd();
              setPage(1);
              setFromDate(t);
              setToDate(t);
            }}
          >
            Hôm nay
          </button>
          <button
            type="button"
            className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-700 hover:bg-slate-50"
            onClick={() => {
              setPage(1);
              setFromDate("");
              setToDate("");
            }}
          >
            Mọi ngày
          </button>
        </div>
        </div>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b border-slate-100 bg-slate-50 text-slate-600">
            <tr>
              <th className="px-4 py-3 font-medium">Thời gian</th>
              <th className="px-4 py-3 font-medium">Loại</th>
              <th className="px-4 py-3 font-medium">Số tiền</th>
              <th className="px-4 py-3 font-medium">Danh mục</th>
              <th className="px-4 py-3 font-medium">Ví</th>
              <th className="px-4 py-3 font-medium" />
            </tr>
          </thead>
          <tbody>
            {result?.data.map((t) => (
              <tr key={t.id} className="border-b border-slate-50 hover:bg-slate-50/80">
                <td className="px-4 py-3 whitespace-nowrap">{formatDateTime(t.transactionDate)}</td>
                <td className="px-4 py-3">
                  <span
                    className={
                      t.type === TransactionType.Income ? "text-emerald-700 font-medium" : "text-rose-600 font-medium"
                    }
                  >
                    {t.type === TransactionType.Income ? "Thu" : "Chi"}
                  </span>
                </td>
                <td className="px-4 py-3 font-medium">{formatVnd(t.amount)}</td>
                <td className="px-4 py-3">{t.categoryName}</td>
                <td className="px-4 py-3">{t.accountName}</td>
                <td className="px-4 py-3 text-right">
                  <button type="button" className="text-emerald-700 hover:underline" onClick={() => openEdit(t)}>
                    Sửa
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!result?.data.length && (
          <p className="p-8 text-center text-slate-500">Chưa có giao dịch phù hợp bộ lọc.</p>
        )}
      </div>

      {result && result.total > result.pageSize && (
        <div className="flex items-center justify-between text-sm">
          <span className="text-slate-600">
            Trang {result.page} / {Math.ceil(result.total / result.pageSize)} — {result.total} bản ghi
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1}
              className="rounded-lg border px-3 py-1 disabled:opacity-40"
              onClick={() => setPage((p) => p - 1)}
            >
              Trước
            </button>
            <button
              type="button"
              disabled={page >= Math.ceil(result.total / result.pageSize)}
              className="rounded-lg border px-3 py-1 disabled:opacity-40"
              onClick={() => setPage((p) => p + 1)}
            >
              Sau
            </button>
          </div>
        </div>
      )}

      {modal && (
        <TransactionFormModal
          mode={modal}
          initial={editing}
          accounts={accounts}
          categories={categories}
          onClose={() => setModal(null)}
          onSaved={async () => {
            setModal(null);
            await load();
          }}
        />
      )}
    </div>
  );
}

function TransactionFormModal({
  mode,
  initial,
  accounts,
  categories,
  onClose,
  onSaved,
}: {
  mode: "create" | "edit";
  initial: Transaction | null;
  accounts: Account[];
  categories: Category[];
  onClose: () => void;
  onSaved: () => Promise<void>;
}): React.ReactElement {
  const [type, setType] = useState<TransactionTypeValue>(
    (initial?.type as TransactionTypeValue) || TransactionType.Expense,
  );
  const [amount, setAmount] = useState(initial ? String(initial.amount) : "");
  const [accountId, setAccountId] = useState(initial?.accountId ?? "");
  const [categoryId, setCategoryId] = useState(initial?.categoryId ?? "");
  const [when, setWhen] = useState(initial ? isoToLocalInput(initial.transactionDate) : nowLocalDatetimeInput());
  const [location, setLocation] = useState(initial?.location ?? "");
  const [note, setNote] = useState(initial?.note ?? "");
  const [err, setErr] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (categories.length && !categories.some((c) => c.id === categoryId)) {
      setCategoryId(categories[0]?.id ?? "");
    }
  }, [categories, categoryId]);

  async function submit(e: React.FormEvent): Promise<void> {
    e.preventDefault();
    setErr(null);
    const amt = Number(amount.replace(/\./g, "").replace(",", "."));
    if (!Number.isFinite(amt) || amt <= 0) {
      setErr("Số tiền phải lớn hơn 0.");
      return;
    }
    if (!accountId || !categoryId) {
      setErr("Chọn ví và danh mục.");
      return;
    }
    setPending(true);
    try {
      const body = {
        amount: amt,
        type,
        accountId,
        categoryId,
        transactionDate: localInputToIso(when),
        location: location.trim() || null,
        note: note.trim() || null,
      };
      if (mode === "create") await api.createTransaction(body);
      else if (initial) await api.updateTransaction(initial.id, body);
      await onSaved();
    } catch (ex) {
      setErr(parseApiError(ex));
    } finally {
      setPending(false);
    }
  }

  async function softDelete(): Promise<void> {
    if (!initial || !confirm("Xoá mềm giao dịch này?")) return;
    setPending(true);
    try {
      await api.deleteTransaction(initial.id);
      await onSaved();
    } catch (ex) {
      setErr(parseApiError(ex));
    } finally {
      setPending(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-4 sm:items-center"
      role="presentation"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal
      >
        <h2 className="text-lg font-semibold">{mode === "create" ? "Thêm giao dịch" : "Sửa giao dịch"}</h2>
        {err && <p className="mt-2 text-sm text-red-600">{err}</p>}
        <form onSubmit={submit} className="mt-4 space-y-4">
          <div>
            <label className="text-sm font-medium text-slate-700">Loại</label>
            <select
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              value={type}
              onChange={(e) => setType(e.target.value as TransactionTypeValue)}
            >
              <option value={TransactionType.Income}>Thu</option>
              <option value={TransactionType.Expense}>Chi</option>
            </select>
          </div>
          <div>
            <label className="text-sm font-medium text-slate-700">Số tiền (VND)</label>
            <input
              required
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="50000"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-slate-700">Ví</label>
            <select
              required
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              value={accountId}
              onChange={(e) => setAccountId(e.target.value)}
            >
              <option value="">— Chọn —</option>
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name} ({a.isSystem ? "hệ thống" : "của bạn"})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-sm font-medium text-slate-700">Danh mục</label>
            <select
              required
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
            >
              <option value="">— Chọn —</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-sm font-medium text-slate-700">Thời gian</label>
            <input
              required
              type="datetime-local"
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              value={when}
              onChange={(e) => setWhen(e.target.value)}
            />
          </div>
          <div>
            <label className="text-sm font-medium text-slate-700">Địa điểm (tuỳ chọn)</label>
            <input
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
          </div>
          <div>
            <label className="text-sm font-medium text-slate-700">Ghi chú (tuỳ chọn)</label>
            <textarea
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>
          <div className="flex flex-wrap gap-2 pt-2">
            <button
              type="submit"
              disabled={pending}
              className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
            >
              {pending ? "Đang lưu…" : "Lưu"}
            </button>
            <button type="button" className="rounded-lg border px-4 py-2 text-sm" onClick={onClose}>
              Huỷ
            </button>
            {mode === "edit" && initial && (
              <button
                type="button"
                disabled={pending}
                className="ml-auto rounded-lg border border-red-200 px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                onClick={() => void softDelete()}
              >
                Xoá
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
