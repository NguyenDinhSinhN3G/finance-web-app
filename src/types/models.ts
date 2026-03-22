export const TransactionType = {
  Income: "Income",
  Expense: "Expense",
} as const;

export type TransactionTypeValue = (typeof TransactionType)[keyof typeof TransactionType];

export interface ApiErrorBody {
  code: string;
  message: string;
  details?: string[] | null;
}

export interface UserProfile {
  id: string;
  username: string;
  email: string;
  phone?: string | null;
  fullName: string;
  role: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  accessTokenExpiresUtc: string;
  user: UserProfile;
}

export interface Transaction {
  id: string;
  amount: number;
  type: string;
  accountId: string;
  accountName: string;
  categoryId: string;
  categoryName: string;
  transactionDate: string;
  location?: string | null;
  note?: string | null;
}

export interface PagedResult<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface Category {
  id: string;
  name: string;
  userId?: string | null;
  isSystem: boolean;
  parentId?: string | null;
}

export interface Account {
  id: string;
  name: string;
  balance: number;
  userId?: string | null;
  isSystem: boolean;
}

export interface ReportResponse {
  totalIncome: number;
  totalExpense: number;
  net: number;
  buckets: ReportBucket[];
  byCategory: CategoryBreakdown[];
  byAccount: AccountBreakdown[];
  /** Tổng số dư hiện tại (tất cả ví) tại thời điểm tải báo cáo — không gắn với khoảng ngày lọc. */
  totalWalletBalance?: number;
  walletBalances?: Account[];
}

export interface ReportBucket {
  key: string;
  periodStartUtc: string;
  periodEndUtc: string;
  income: number;
  expense: number;
}

export interface CategoryBreakdown {
  categoryId: string;
  categoryName: string;
  income: number;
  expense: number;
}

export interface AccountBreakdown {
  accountId: string;
  accountName: string;
  income: number;
  expense: number;
}

export interface DashboardSummary {
  todayIncome: number;
  todayExpense: number;
  weekIncome: number;
  weekExpense: number;
  /** Tổng số dư còn lại (tất cả ví). */
  totalBalance: number;
  hasNegativeBalance: boolean;
  walletBalances?: Account[];
}

export interface CategoryBudget {
  categoryId: string;
  categoryName: string;
  monthlyExpenseLimit: number;
}

export interface BudgetUsageBucket {
  key: string;
  periodStartUtc: string;
  periodEndUtc: string;
  expense: number;
  budgetAllowance: number;
  remaining: number;
  percentUsed: number | null;
}

export interface CategoryBudgetUsage {
  categoryId: string;
  categoryName: string;
  monthlyExpenseLimit: number;
  buckets: BudgetUsageBucket[];
}

export interface BudgetUsageReport {
  granularity: string;
  fromUtc: string;
  toUtc: string;
  categories: CategoryBudgetUsage[];
}
