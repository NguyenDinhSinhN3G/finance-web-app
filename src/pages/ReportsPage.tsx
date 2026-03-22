import { useCallback, useEffect, useMemo, useState } from "react";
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
import type { BudgetUsageReport, ReportResponse } from "../types/models";
import { dateInputsToUtcIsoRange, defaultReportRange } from "../utils/dateRange";
import { formatVnd } from "../utils/format";

type Granularity = "daily" | "weekly" | "monthly";
type ReportTab = "summary" | "budget";

export function ReportsPage(): React.ReactElement {
  const defaults = useMemo(() => defaultReportRange(), []);
  const [from, setFrom] = useState(defaults.from);
  const [to, setTo] = useState(defaults.to);
  const [granularity, setGranularity] = useState<Granularity>("daily");
  const [tab, setTab] = useState<ReportTab>("summary");
  const [report, setReport] = useState<ReportResponse | null>(null);
  const [budgetReport, setBudgetReport] = useState<BudgetUsageReport | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchReport = useCallback(async () => {
    setError(null);
    setLoading(true);
    try {
      const { from: f, to: t } = dateInputsToUtcIsoRange(from, to);
      if (tab === "summary") {
        let data: ReportResponse;
        if (granularity === "daily") data = await api.fetchReportDaily(f, t);
        else if (granularity === "weekly") data = await api.fetchReportWeekly(f, t);
        else data = await api.fetchReportMonthly(f, t);
        setReport(data);
        setBudgetReport(null);
      } else {
        const b = await api.fetchBudgetUsageReport(f, t, granularity);
        setBudgetReport(b);
        setReport(null);
      }
    } catch (e) {
      setReport(null);
      setBudgetReport(null);
      setError(parseApiError(e));
    } finally {
      setLoading(false);
    }
  }, [from, to, granularity, tab]);

  useEffect(() => {
    void fetchReport();
  }, [fetchReport]);

  const bucketChartData = useMemo(() => {
    if (!report) return [];
    return report.buckets.map((b) => ({
      label: formatBucketLabel(b.key, granularity),
      Thu: b.income,
      Chi: b.expense,
    }));
  }, [report, granularity]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Báo cáo</h1>
        <p className="text-sm text-slate-500">
          <strong>Tổng hợp thu chi:</strong> theo khoảng ngày; kèm số dư từng ví.{" "}
          <strong>Hạn mức chi:</strong> so sánh chi tiêu (chỉ giao dịch chi) với hạn mức phân bổ theo ngày / tuần / tháng
          (hạn mức tháng chia đều theo số ngày trong tháng lịch).
        </p>
      </div>

      <div className="flex flex-wrap gap-2 rounded-xl border border-slate-200 bg-white p-2 shadow-sm">
        <button
          type="button"
          onClick={() => setTab("summary")}
          className={`rounded-lg px-4 py-2 text-sm font-medium ${
            tab === "summary" ? "bg-emerald-600 text-white" : "text-slate-600 hover:bg-slate-50"
          }`}
        >
          Tổng hợp thu chi
        </button>
        <button
          type="button"
          onClick={() => setTab("budget")}
          className={`rounded-lg px-4 py-2 text-sm font-medium ${
            tab === "budget" ? "bg-emerald-600 text-white" : "text-slate-600 hover:bg-slate-50"
          }`}
        >
          Hạn mức chi
        </button>
      </div>

      <div className="flex flex-wrap items-end gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div>
          <label className="block text-xs font-medium text-slate-500">Chi tiết</label>
          <select
            className="mt-1 rounded-lg border border-slate-200 px-2 py-2 text-sm"
            value={granularity}
            onChange={(e) => setGranularity(e.target.value as Granularity)}
          >
            <option value="daily">Theo ngày</option>
            <option value="weekly">Theo tuần</option>
            <option value="monthly">Theo tháng</option>
          </select>
        </div>
        <label className="text-sm text-slate-600">
          Từ
          <input
            type="date"
            className="ml-2 rounded-lg border border-slate-200 px-2 py-2"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
          />
        </label>
        <label className="text-sm text-slate-600">
          Đến
          <input
            type="date"
            className="ml-2 rounded-lg border border-slate-200 px-2 py-2"
            value={to}
            onChange={(e) => setTo(e.target.value)}
          />
        </label>
        <button
          type="button"
          onClick={() => void fetchReport()}
          disabled={loading}
          className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
        >
          {loading ? "Đang tải…" : "Tải lại"}
        </button>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      {tab === "budget" && budgetReport && (
        <BudgetUsageSection report={budgetReport} granularity={granularity} />
      )}

      {tab === "summary" && report && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <SummaryCard label="Tổng thu (trong kỳ)" value={report.totalIncome} className="text-emerald-700" />
            <SummaryCard label="Tổng chi (trong kỳ)" value={report.totalExpense} className="text-rose-600" />
            <SummaryCard label="Chênh lệch (thu − chi)" value={report.net} className="text-slate-900" />
            <SummaryCard
              label="Tổng tiền còn lại (tất cả ví)"
              value={report.totalWalletBalance ?? 0}
              className={
                (report.totalWalletBalance ?? 0) < 0 ? "text-amber-700" : "text-emerald-800"
              }
            />
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm md:p-6">
            <h2 className="text-lg font-medium text-slate-800">Số tiền còn lại theo từng ví</h2>
            <p className="mt-1 text-sm text-slate-500">
              Số dư sổ cái hiện tại — không phụ thuộc khoảng ngày lọc phía trên.
            </p>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[320px] text-left text-sm">
                <thead className="border-b border-slate-100 text-slate-600">
                  <tr>
                    <th className="py-2 pr-4 font-medium">Ví</th>
                    <th className="py-2 pr-4 font-medium">Loại</th>
                    <th className="py-2 font-medium text-right">Còn lại</th>
                  </tr>
                </thead>
                <tbody>
                  {(report.walletBalances ?? []).map((w) => (
                    <tr key={w.id} className="border-b border-slate-50">
                      <td className="py-2 pr-4 font-medium text-slate-900">{w.name}</td>
                      <td className="py-2 pr-4 text-slate-500">{w.isSystem ? "Hệ thống" : "Của bạn"}</td>
                      <td
                        className={`py-2 text-right font-semibold ${
                          w.balance < 0 ? "text-amber-700" : "text-slate-800"
                        }`}
                      >
                        {formatVnd(w.balance)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm md:p-6">
            <h2 className="mb-4 text-lg font-medium">Theo kỳ</h2>
            <div className="h-80 w-full min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={bucketChartData} margin={{ top: 8, right: 8, left: 0, bottom: 24 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="label" tick={{ fontSize: 10 }} interval={0} angle={-35} textAnchor="end" height={60} />
                  <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `${(v / 1_000_000).toFixed(0)}tr`} />
                  <Tooltip formatter={(v: number) => formatVnd(v)} />
                  <Legend />
                  <Bar dataKey="Thu" fill="#10b981" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Chi" fill="#f43f5e" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <BreakdownTable
              title="Theo danh mục"
              rows={report.byCategory.map((r) => ({
                name: r.categoryName,
                income: r.income,
                expense: r.expense,
              }))}
            />
            <BreakdownTable
              title="Theo ví"
              rows={report.byAccount.map((r) => ({
                name: r.accountName,
                income: r.income,
                expense: r.expense,
              }))}
            />
          </div>
        </>
      )}
    </div>
  );
}

function BudgetUsageSection({
  report,
  granularity,
}: {
  report: BudgetUsageReport;
  granularity: Granularity;
}): React.ReactElement {
  if (report.categories.length === 0) {
    return (
      <div className="rounded-xl border border-amber-100 bg-amber-50/80 p-4 text-sm text-amber-900">
        Bạn chưa đặt hạn mức chi tháng cho danh mục nào. Vào mục <strong>Danh mục</strong> để nhập hạn mức (VND/tháng),
        sau đó quay lại đây.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <p className="text-sm text-slate-600">
        Hạn mức tháng theo từng danh mục; phân bổ theo kỳ = tổng (hạn tháng ÷ số ngày trong tháng) cho từng ngày dương
        lịch nằm trong kỳ và trong khoảng ngày bạn chọn.
      </p>
      {report.categories.map((cat) => (
        <div key={cat.categoryId} className="rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-4 py-3">
            <h2 className="font-medium text-slate-900">{cat.categoryName}</h2>
            <p className="text-xs text-slate-500">Hạn mức tháng: {formatVnd(cat.monthlyExpenseLimit)}</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[520px] text-left text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-4 py-2 font-medium">Kỳ</th>
                  <th className="px-4 py-2 font-medium text-right">Hạn mức phân bổ</th>
                  <th className="px-4 py-2 font-medium text-right">Đã chi</th>
                  <th className="px-4 py-2 font-medium text-right">Còn lại</th>
                  <th className="px-4 py-2 font-medium text-right">% dùng</th>
                </tr>
              </thead>
              <tbody>
                {cat.buckets.map((b) => (
                  <tr key={b.key} className="border-t border-slate-50">
                    <td className="px-4 py-2">{formatBucketLabel(b.key, granularity)}</td>
                    <td className="px-4 py-2 text-right">{formatVnd(b.budgetAllowance)}</td>
                    <td className="px-4 py-2 text-right text-rose-600">{formatVnd(b.expense)}</td>
                    <td
                      className={`px-4 py-2 text-right font-medium ${
                        b.remaining < 0 ? "text-amber-700" : "text-slate-800"
                      }`}
                    >
                      {formatVnd(b.remaining)}
                    </td>
                    <td className="px-4 py-2 text-right text-slate-600">
                      {b.percentUsed != null ? `${b.percentUsed}%` : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}
    </div>
  );
}

function formatBucketLabel(key: string, g: Granularity): string {
  if (g === "monthly") {
    const parts = key.split("-");
    const y = parts[0];
    const m = parts[1];
    return `${m}/${y}`;
  }
  if (g === "weekly") {
    const base = key.replace(/_week$/, "");
    return `Từ ${base}`;
  }
  const [, mo, d] = key.split("-");
  return `${d}/${mo}`;
}

function SummaryCard({
  label,
  value,
  className,
}: {
  label: string;
  value: number;
  className?: string;
}): React.ReactElement {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <p className="text-sm text-slate-500">{label}</p>
      <p className={`mt-1 text-xl font-semibold ${className ?? ""}`}>{formatVnd(value)}</p>
    </div>
  );
}

function BreakdownTable({
  title,
  rows,
}: {
  title: string;
  rows: { name: string; income: number; expense: number }[];
}): React.ReactElement {
  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
      <h3 className="border-b border-slate-100 px-4 py-3 font-medium text-slate-800">{title}</h3>
      <div className="max-h-80 overflow-y-auto">
        <table className="w-full text-left text-sm">
          <thead className="sticky top-0 bg-slate-50 text-slate-600">
            <tr>
              <th className="px-4 py-2 font-medium">Tên</th>
              <th className="px-4 py-2 font-medium">Thu</th>
              <th className="px-4 py-2 font-medium">Chi</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr>
                <td colSpan={3} className="px-4 py-6 text-center text-slate-500">
                  Không có dữ liệu trong khoảng thời gian này.
                </td>
              </tr>
            )}
            {rows.map((r) => (
              <tr key={r.name} className="border-t border-slate-50">
                <td className="px-4 py-2">{r.name}</td>
                <td className="px-4 py-2 text-emerald-700">{formatVnd(r.income)}</td>
                <td className="px-4 py-2 text-rose-600">{formatVnd(r.expense)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
