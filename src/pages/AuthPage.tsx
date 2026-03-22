import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { parseApiError } from "../api/client";

type Mode = "login" | "register";

export function AuthPage(): React.ReactElement {
  const { login, register } = useAuth();
  const [mode, setMode] = useState<Mode>("login");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const [loginUser, setLoginUser] = useState("");
  const [loginPass, setLoginPass] = useState("");

  const [regUsername, setRegUsername] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPhone, setRegPhone] = useState("");
  const [regFullName, setRegFullName] = useState("");
  const [regPass, setRegPass] = useState("");

  async function onLogin(e: React.FormEvent): Promise<void> {
    e.preventDefault();
    setError(null);
    setPending(true);
    try {
      await login(loginUser.trim(), loginPass);
    } catch (err) {
      setError(parseApiError(err));
    } finally {
      setPending(false);
    }
  }

  async function onRegister(e: React.FormEvent): Promise<void> {
    e.preventDefault();
    setError(null);
    setPending(true);
    try {
      await register({
        username: regUsername.trim(),
        email: regEmail.trim(),
        phone: regPhone.trim() || undefined,
        fullName: regFullName.trim(),
        password: regPass,
      });
    } catch (err) {
      setError(parseApiError(err));
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-emerald-50 via-white to-slate-100 px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-slate-200/80 bg-white p-8 shadow-lg shadow-slate-200/60">
        <h1 className="text-center text-2xl font-semibold text-emerald-900">Finance</h1>
        <p className="mt-1 text-center text-sm text-slate-500">Quản lý thu chi cá nhân</p>

        <div className="mt-8 flex rounded-lg bg-slate-100 p-1">
          <button
            type="button"
            className={`flex-1 rounded-md py-2 text-sm font-medium transition-colors ${
              mode === "login" ? "bg-white text-emerald-800 shadow-sm" : "text-slate-600"
            }`}
            onClick={() => {
              setMode("login");
              setError(null);
            }}
          >
            Đăng nhập
          </button>
          <button
            type="button"
            className={`flex-1 rounded-md py-2 text-sm font-medium transition-colors ${
              mode === "register" ? "bg-white text-emerald-800 shadow-sm" : "text-slate-600"
            }`}
            onClick={() => {
              setMode("register");
              setError(null);
            }}
          >
            Tạo tài khoản
          </button>
        </div>

        {error && (
          <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
            {error}
          </div>
        )}

        {mode === "login" ? (
          <form onSubmit={onLogin} className="mt-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700">Tên đăng nhập hoặc email</label>
              <input
                required
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none ring-emerald-500 focus:ring-2"
                value={loginUser}
                onChange={(e) => setLoginUser(e.target.value)}
                autoComplete="username"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Mật khẩu</label>
              <input
                required
                type="password"
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none ring-emerald-500 focus:ring-2"
                value={loginPass}
                onChange={(e) => setLoginPass(e.target.value)}
                autoComplete="current-password"
              />
            </div>
            <button
              type="submit"
              disabled={pending}
              className="w-full rounded-lg bg-emerald-600 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
            >
              {pending ? "Đang xử lý…" : "Đăng nhập"}
            </button>
          </form>
        ) : (
          <form onSubmit={onRegister} className="mt-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700">Tên đăng nhập</label>
              <input
                required
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none ring-emerald-500 focus:ring-2"
                value={regUsername}
                onChange={(e) => setRegUsername(e.target.value)}
                autoComplete="username"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Email</label>
              <input
                required
                type="email"
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none ring-emerald-500 focus:ring-2"
                value={regEmail}
                onChange={(e) => setRegEmail(e.target.value)}
                autoComplete="email"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Số điện thoại (tuỳ chọn)</label>
              <input
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none ring-emerald-500 focus:ring-2"
                value={regPhone}
                onChange={(e) => setRegPhone(e.target.value)}
                autoComplete="tel"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Họ và tên</label>
              <input
                required
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none ring-emerald-500 focus:ring-2"
                value={regFullName}
                onChange={(e) => setRegFullName(e.target.value)}
                autoComplete="name"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Mật khẩu (tối thiểu 6 ký tự)</label>
              <input
                required
                minLength={6}
                type="password"
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none ring-emerald-500 focus:ring-2"
                value={regPass}
                onChange={(e) => setRegPass(e.target.value)}
                autoComplete="new-password"
              />
            </div>
            <button
              type="submit"
              disabled={pending}
              className="w-full rounded-lg bg-emerald-600 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
            >
              {pending ? "Đang xử lý…" : "Đăng ký"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
