import { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import * as api from "../api/financeApi";
import { parseApiError } from "../api/client";
import type { DashboardSummary } from "../types/models";
import { formatVnd } from "../utils/format";

export function DashboardPage(): React.ReactElement {
  const [data, setData] = useState<DashboardSummary | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const d = await api.fetchDashboard();
        if (!cancelled) setData(d);
      } catch (e) {
        if (!cancelled) setError(parseApiError(e));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  if (error) {
    return <p className="text-red-600">{error}</p>;
  }
  if (!data) {
    return (
      <div className="flex justify-center py-20">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-emerald-600 border-t-transparent" />
      </div>
    );
  }

  const chartData = [
    { name: "Hôm nay", Thu: data.todayIncome, Chi: data.todayExpense },
    { name: "Tuần này", Thu: data.weekIncome, Chi: data.weekExpense },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Tổng quan</h1>
        <p className="text-sm text-slate-500">
          Thu chi hôm nay / tuần này và <strong>số tiền còn lại</strong> từng ví + tổng toàn bộ ví.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Thu hôm nay" value={data.todayIncome} tone="income" />
        <StatCard label="Chi hôm nay" value={data.todayExpense} tone="expense" />
        <StatCard label="Thu tuần này" value={data.weekIncome} tone="income" />
        <StatCard label="Chi tuần này" value={data.weekExpense} tone="expense" />
      </div>

      <div
        className={`rounded-xl border bg-white p-6 shadow-sm ${
          data.hasNegativeBalance ? "border-amber-300 ring-1 ring-amber-200" : "border-slate-200"
        }`}
      >
        <h2 className="text-sm font-medium text-slate-500">Tổng tiền còn lại (tất cả ví)</h2>
        <p
          className={`mt-1 text-3xl font-semibold tracking-tight ${
            data.hasNegativeBalance ? "text-amber-700" : "text-slate-900"
          }`}
        >
          {formatVnd(data.totalBalance)}
        </p>
        {data.hasNegativeBalance && (
          <p className="mt-2 text-sm text-amber-800">
            Có ví hoặc tổng số dư âm — kiểm tra chi tiêu và số dư từng ví.
          </p>
        )}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm md:p-6">
        <h2 className="text-lg font-medium text-slate-800">Số tiền còn lại theo từng ví</h2>
        <p className="mt-1 text-sm text-slate-500">
          Số dư hiện tại từng tài khoản nguồn (hệ thống + của bạn), để đối chiếu với thu chi.
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {(data.walletBalances ?? []).map((w) => (
            <div
              key={w.id}
              className={`rounded-lg border px-4 py-3 ${
                w.balance < 0 ? "border-amber-200 bg-amber-50/50" : "border-slate-100 bg-slate-50/80"
              }`}
            >
              <p className="text-xs text-slate-500">{w.isSystem ? "Ví hệ thống" : "Ví của bạn"}</p>
              <p className="font-medium text-slate-900">{w.name}</p>
              <p className={`mt-1 text-lg font-semibold ${w.balance < 0 ? "text-amber-800" : "text-slate-800"}`}>
                {formatVnd(w.balance)}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm md:p-6">
        <h2 className="mb-4 text-lg font-medium text-slate-800">Thu so với chi</h2>
        <div className="h-72 w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `${(v / 1_000_000).toFixed(0)}tr`} />
              <Tooltip
                formatter={(value: number) => formatVnd(value)}
                contentStyle={{ borderRadius: 8, border: "1px solid #e2e8f0" }}
              />
              <Legend />
              <Bar dataKey="Thu" fill="#10b981" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Chi" fill="#f43f5e" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone: "income" | "expense";
}): React.ReactElement {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <p className="text-sm text-slate-500">{label}</p>
      <p className={`mt-1 text-xl font-semibold ${tone === "income" ? "text-emerald-700" : "text-rose-600"}`}>
        {formatVnd(value)}
      </p>
    </div>
  );
}
