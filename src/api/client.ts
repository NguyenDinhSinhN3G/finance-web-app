import axios, {
  AxiosHeaders,
  type AxiosError,
  type InternalAxiosRequestConfig,
} from "axios";
import type { ApiErrorBody, AuthResponse, UserProfile } from "../types/models";

/** Bỏ slash cuối để axios ghép đúng với path `/api/...` */
const baseURL = String(import.meta.env.VITE_API_BASE_URL ?? "").replace(/\/+$/, "");

export const api = axios.create({
  baseURL,
  headers: { "Content-Type": "application/json" },
});

const refreshHttp = axios.create({
  baseURL,
  headers: { "Content-Type": "application/json" },
});

const ACCESS = "finance_access_token";
const REFRESH = "finance_refresh_token";

function readProp(obj: Record<string, unknown>, camel: string, pascal: string): unknown {
  if (Object.prototype.hasOwnProperty.call(obj, camel)) return obj[camel];
  if (Object.prototype.hasOwnProperty.call(obj, pascal)) return obj[pascal];
  return obj[camel] ?? obj[pascal];
}

/** Axios 1.x dùng AxiosHeaders — gán `config.headers.Authorization` trực tiếp có thể không đưa header lên request. */
function setAuthorizationHeader(config: InternalAxiosRequestConfig, token: string): void {
  const headers = AxiosHeaders.from(config.headers ?? {});
  headers.set("Authorization", `Bearer ${token}`);
  config.headers = headers;
}

export function getStoredAccessToken(): string | null {
  const t = localStorage.getItem(ACCESS);
  if (!t || t === "undefined" || t === "null") return null;
  return t;
}

export function getStoredRefreshToken(): string | null {
  const t = localStorage.getItem(REFRESH);
  if (!t || t === "undefined" || t === "null") return null;
  return t;
}

export function setTokens(access: string, refresh: string): void {
  localStorage.setItem(ACCESS, access);
  localStorage.setItem(REFRESH, refresh);
}

export function clearTokens(): void {
  localStorage.removeItem(ACCESS);
  localStorage.removeItem(REFRESH);
}

/**
 * Chuẩn hoá JSON từ API (.NET có thể camelCase hoặc PascalCase tùy cấu hình) và lưu token.
 */
export function parseAuthResponse(raw: unknown): AuthResponse {
  if (!raw || typeof raw !== "object") {
    throw new Error("Phản hồi đăng nhập không hợp lệ.");
  }
  const o = raw as Record<string, unknown>;
  const accessToken = String(readProp(o, "accessToken", "AccessToken") ?? "").trim();
  const refreshToken = String(readProp(o, "refreshToken", "RefreshToken") ?? "").trim();
  if (!accessToken || !refreshToken) {
    throw new Error("Thiếu accessToken hoặc refreshToken trong phản hồi API.");
  }

  const expRaw = readProp(o, "accessTokenExpiresUtc", "AccessTokenExpiresUtc");
  const accessTokenExpiresUtc =
    typeof expRaw === "string"
      ? expRaw
      : expRaw instanceof Date
        ? expRaw.toISOString()
        : String(expRaw ?? new Date().toISOString());

  const uRaw = readProp(o, "user", "User");
  if (!uRaw || typeof uRaw !== "object") {
    throw new Error("Thiếu user trong phản hồi đăng nhập.");
  }
  const u = uRaw as Record<string, unknown>;
  const user: UserProfile = {
    id: String(readProp(u, "id", "Id") ?? ""),
    username: String(readProp(u, "username", "Username") ?? ""),
    email: String(readProp(u, "email", "Email") ?? ""),
    phone: (readProp(u, "phone", "Phone") as string | null | undefined) ?? null,
    fullName: String(readProp(u, "fullName", "FullName") ?? ""),
    role: String(readProp(u, "role", "Role") ?? "User"),
  };

  setTokens(accessToken, refreshToken);
  return { accessToken, refreshToken, accessTokenExpiresUtc, user };
}

export function parseApiError(err: unknown): string {
  const ax = err as AxiosError<ApiErrorBody>;
  const data = ax.response?.data;
  if (data && typeof data.message === "string") return data.message;
  if (ax.message) return ax.message;
  return "Đã xảy ra lỗi.";
}

let refreshing = false;
let queue: Array<{ resolve: (t: string) => void; reject: (e: unknown) => void }> = [];

function flushQueue(error: unknown, token: string | null): void {
  queue.forEach(({ resolve, reject }) => {
    if (error) reject(error);
    else if (token) resolve(token);
    else reject(new Error("No token"));
  });
  queue = [];
}

api.interceptors.request.use((config) => {
  const t = getStoredAccessToken();
  if (t) setAuthorizationHeader(config, t);
  return config;
});

api.interceptors.response.use(
  (res) => res,
  async (error: AxiosError) => {
    const original = error.config as InternalAxiosRequestConfig & { _retry?: boolean };
    if (!original || error.response?.status !== 401 || original._retry) {
      return Promise.reject(error);
    }
    if (original.url?.includes("/api/auth/refresh")) {
      clearTokens();
      return Promise.reject(error);
    }

    const refresh = getStoredRefreshToken();
    if (!refresh) {
      clearTokens();
      return Promise.reject(error);
    }

    if (refreshing) {
      return new Promise<string>((resolve, reject) => {
        queue.push({ resolve, reject });
      }).then((token) => {
        setAuthorizationHeader(original, token);
        return api(original);
      });
    }

    original._retry = true;
    refreshing = true;
    try {
      const { data } = await refreshHttp.post<unknown>("/api/auth/refresh", {
        refreshToken: refresh,
      });
      const parsed = parseAuthResponse(data);
      flushQueue(null, parsed.accessToken);
      setAuthorizationHeader(original, parsed.accessToken);
      return api(original);
    } catch (e) {
      flushQueue(e, null);
      clearTokens();
      return Promise.reject(e);
    } finally {
      refreshing = false;
    }
  },
);
