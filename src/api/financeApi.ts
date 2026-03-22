import { api } from "./client";
import type {
  Account,
  AuthResponse,
  BudgetUsageReport,
  Category,
  CategoryBudget,
  DashboardSummary,
  PagedResult,
  ReportResponse,
  Transaction,
  UserProfile,
} from "../types/models";

export async function register(body: {
  username: string;
  email: string;
  phone?: string;
  fullName: string;
  password: string;
}): Promise<AuthResponse> {
  const { data } = await api.post<AuthResponse>("/api/auth/register", body);
  return data;
}

export async function login(body: { usernameOrEmail: string; password: string }): Promise<AuthResponse> {
  const { data } = await api.post<AuthResponse>("/api/auth/login", body);
  return data;
}

export async function getProfile(): Promise<UserProfile> {
  const { data } = await api.get<UserProfile>("/api/auth/profile");
  return data;
}

export async function updateProfile(body: { fullName: string; phone?: string | null }): Promise<UserProfile> {
  const { data } = await api.put<UserProfile>("/api/auth/profile", body);
  return data;
}

export async function changePassword(body: { currentPassword: string; newPassword: string }): Promise<void> {
  await api.post("/api/auth/change-password", body);
}

export async function fetchTransactions(params: {
  page?: number;
  pageSize?: number;
  fromUtc?: string;
  toUtc?: string;
  accountId?: string;
  categoryId?: string;
  type?: string;
  search?: string;
}): Promise<PagedResult<Transaction>> {
  const { data } = await api.get<PagedResult<Transaction>>("/api/transactions", { params });
  return data;
}

export async function getTransaction(id: string): Promise<Transaction> {
  const { data } = await api.get<Transaction>(`/api/transactions/${id}`);
  return data;
}

export async function createTransaction(body: {
  amount: number;
  type: string;
  accountId: string;
  categoryId: string;
  transactionDate: string;
  location?: string | null;
  note?: string | null;
}): Promise<Transaction> {
  const { data } = await api.post<Transaction>("/api/transactions", body);
  return data;
}

export async function updateTransaction(
  id: string,
  body: {
    amount: number;
    type: string;
    accountId: string;
    categoryId: string;
    transactionDate: string;
    location?: string | null;
    note?: string | null;
  },
): Promise<Transaction> {
  const { data } = await api.put<Transaction>(`/api/transactions/${id}`, body);
  return data;
}

export async function deleteTransaction(id: string): Promise<void> {
  await api.delete(`/api/transactions/${id}`);
}

export async function fetchCategories(): Promise<Category[]> {
  const { data } = await api.get<Category[]>("/api/categories");
  return data;
}

export async function createCategory(body: { name: string; isSystem?: boolean }): Promise<Category> {
  const { data } = await api.post<Category>("/api/categories", body);
  return data;
}

export async function updateCategory(id: string, body: { name: string }): Promise<Category> {
  const { data } = await api.put<Category>(`/api/categories/${id}`, body);
  return data;
}

export async function deleteCategory(id: string): Promise<void> {
  await api.delete(`/api/categories/${id}`);
}

export async function fetchCategoryBudgets(): Promise<CategoryBudget[]> {
  const { data } = await api.get<CategoryBudget[]>("/api/category-budgets");
  return data;
}

export async function upsertCategoryBudget(categoryId: string, monthlyExpenseLimit: number): Promise<CategoryBudget> {
  const { data } = await api.put<CategoryBudget>(`/api/category-budgets/${categoryId}`, {
    monthlyExpenseLimit,
  });
  return data;
}

export async function deleteCategoryBudget(categoryId: string): Promise<void> {
  await api.delete(`/api/category-budgets/${categoryId}`);
}

export async function fetchBudgetUsageReport(
  from: string,
  to: string,
  granularity: "daily" | "weekly" | "monthly",
): Promise<BudgetUsageReport> {
  const { data } = await api.get<BudgetUsageReport>("/api/reports/budget-usage", {
    params: { from, to, granularity },
  });
  return data;
}

export async function fetchAccounts(): Promise<Account[]> {
  const { data } = await api.get<Account[]>("/api/accounts");
  return data;
}

export async function createAccount(body: { name: string }): Promise<Account> {
  const { data } = await api.post<Account>("/api/accounts", body);
  return data;
}

export async function updateAccount(id: string, body: { name: string }): Promise<Account> {
  const { data } = await api.put<Account>(`/api/accounts/${id}`, body);
  return data;
}

export async function deleteAccount(id: string): Promise<void> {
  await api.delete(`/api/accounts/${id}`);
}

export async function fetchReportDaily(from: string, to: string): Promise<ReportResponse> {
  const { data } = await api.get<ReportResponse>("/api/reports/daily", {
    params: { from, to },
  });
  return data;
}

export async function fetchReportWeekly(from: string, to: string): Promise<ReportResponse> {
  const { data } = await api.get<ReportResponse>("/api/reports/weekly", {
    params: { from, to },
  });
  return data;
}

export async function fetchReportMonthly(from: string, to: string): Promise<ReportResponse> {
  const { data } = await api.get<ReportResponse>("/api/reports/monthly", {
    params: { from, to },
  });
  return data;
}

export async function fetchDashboard(): Promise<DashboardSummary> {
  const { data } = await api.get<DashboardSummary>("/api/dashboard/summary");
  return data;
}
