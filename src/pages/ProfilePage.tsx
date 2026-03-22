import { useEffect, useState } from "react";
import * as api from "../api/financeApi";
import { parseApiError } from "../api/client";
import { useAuth } from "../context/AuthContext";

export function ProfilePage(): React.ReactElement {
  const { user, refreshProfile } = useAuth();
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const [curPass, setCurPass] = useState("");
  const [newPass, setNewPass] = useState("");
  const [pwMsg, setPwMsg] = useState<string | null>(null);
  const [pwErr, setPwErr] = useState<string | null>(null);
  const [pwPending, setPwPending] = useState(false);

  useEffect(() => {
    if (user) {
      setFullName(user.fullName);
      setPhone(user.phone ?? "");
    }
  }, [user]);

  async function saveProfile(e: React.FormEvent): Promise<void> {
    e.preventDefault();
    setMsg(null);
    setErr(null);
    setPending(true);
    try {
      await api.updateProfile({
        fullName: fullName.trim(),
        phone: phone.trim() || null,
      });
      await refreshProfile();
      setMsg("Đã cập nhật hồ sơ.");
    } catch (ex) {
      setErr(parseApiError(ex));
    } finally {
      setPending(false);
    }
  }

  async function savePassword(e: React.FormEvent): Promise<void> {
    e.preventDefault();
    setPwMsg(null);
    setPwErr(null);
    if (newPass.length < 6) {
      setPwErr("Mật khẩu mới tối thiểu 6 ký tự.");
      return;
    }
    setPwPending(true);
    try {
      await api.changePassword({ currentPassword: curPass, newPassword: newPass });
      setCurPass("");
      setNewPass("");
      setPwMsg("Đã đổi mật khẩu.");
    } catch (ex) {
      setPwErr(parseApiError(ex));
    } finally {
      setPwPending(false);
    }
  }

  if (!user) return <p>Đang tải…</p>;

  return (
    <div className="mx-auto max-w-lg space-y-10">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Hồ sơ</h1>
        <p className="text-sm text-slate-500">{user.email} · {user.username}</p>
        <p className="mt-1 text-xs text-slate-400">Vai trò: {user.role}</p>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="font-medium text-slate-800">Thông tin</h2>
        {msg && <p className="mt-2 text-sm text-emerald-700">{msg}</p>}
        {err && <p className="mt-2 text-sm text-red-600">{err}</p>}
        <form onSubmit={saveProfile} className="mt-4 space-y-4">
          <div>
            <label className="text-sm text-slate-600">Họ và tên</label>
            <input
              required
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
          </div>
          <div>
            <label className="text-sm text-slate-600">Điện thoại</label>
            <input
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>
          <button
            type="submit"
            disabled={pending}
            className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
          >
            {pending ? "Đang lưu…" : "Lưu hồ sơ"}
          </button>
        </form>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="font-medium text-slate-800">Đổi mật khẩu</h2>
        {pwMsg && <p className="mt-2 text-sm text-emerald-700">{pwMsg}</p>}
        {pwErr && <p className="mt-2 text-sm text-red-600">{pwErr}</p>}
        <form onSubmit={savePassword} className="mt-4 space-y-4">
          <div>
            <label className="text-sm text-slate-600">Mật khẩu hiện tại</label>
            <input
              required
              type="password"
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              value={curPass}
              onChange={(e) => setCurPass(e.target.value)}
              autoComplete="current-password"
            />
          </div>
          <div>
            <label className="text-sm text-slate-600">Mật khẩu mới</label>
            <input
              required
              minLength={6}
              type="password"
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              value={newPass}
              onChange={(e) => setNewPass(e.target.value)}
              autoComplete="new-password"
            />
          </div>
          <button
            type="submit"
            disabled={pwPending}
            className="rounded-lg bg-slate-800 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
          >
            {pwPending ? "Đang đổi…" : "Đổi mật khẩu"}
          </button>
        </form>
      </section>
    </div>
  );
}
