import { useState, type ReactNode } from "react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const nav = [
  { to: "/dashboard", label: "Tổng quan", icon: "◆" },
  { to: "/transactions", label: "Giao dịch", icon: "≡" },
  { to: "/categories", label: "Danh mục", icon: "▦" },
  { to: "/accounts", label: "Tài khoản", icon: "◎" },
  { to: "/reports", label: "Báo cáo", icon: "▤" },
  { to: "/profile", label: "Hồ sơ", icon: "○" },
];

function NavItems({ onNavigate }: { onNavigate?: () => void }): React.ReactElement {
  return (
    <nav className="flex flex-col gap-1 p-3">
      {nav.map(({ to, label, icon }) => (
        <NavLink
          key={to}
          to={to}
          onClick={onNavigate}
          className={({ isActive }) =>
            [
              "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
              isActive
                ? "bg-emerald-600 text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
            ].join(" ")
          }
        >
          <span className="w-5 text-center opacity-80" aria-hidden>
            {icon}
          </span>
          {label}
        </NavLink>
      ))}
    </nav>
  );
}

export function AppLayout({ children }: { children: ReactNode }): React.ReactElement {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 lg:flex">
      <aside className="hidden min-h-screen w-60 shrink-0 flex-col border-r border-slate-200 bg-white lg:flex">
        <div className="flex h-14 shrink-0 items-center border-b border-slate-100 px-4">
          <span className="text-lg font-semibold tracking-tight text-emerald-800">Finance</span>
        </div>
        <div className="flex-1 overflow-y-auto">
          <NavItems />
        </div>
        <div className="shrink-0 border-t border-slate-100 p-3">
          <p className="truncate px-3 text-xs text-slate-500">{user?.fullName}</p>
          <p className="truncate px-3 text-xs text-slate-400">{user?.role}</p>
          <button
            type="button"
            onClick={logout}
            className="mt-2 w-full rounded-lg px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50"
          >
            Đăng xuất
          </button>
        </div>
      </aside>

      <div className="flex min-h-screen flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4 lg:hidden">
          <span className="font-semibold text-emerald-800">Finance</span>
          <button
            type="button"
            className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm"
            onClick={() => setOpen(true)}
            aria-expanded={open}
          >
            Menu
          </button>
        </header>

        {open && (
          <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal>
            <button
              type="button"
              className="absolute inset-0 bg-slate-900/40"
              aria-label="Đóng"
              onClick={() => setOpen(false)}
            />
            <div className="absolute right-0 top-0 flex h-full w-72 flex-col bg-white shadow-xl">
              <div className="flex h-14 items-center justify-between border-b px-4">
                <span className="font-medium">Menu</span>
                <button type="button" className="text-slate-500" onClick={() => setOpen(false)}>
                  ✕
                </button>
              </div>
              <div className="flex-1 overflow-y-auto">
                <NavItems onNavigate={() => setOpen(false)} />
              </div>
              <div className="border-t p-3">
                <p className="truncate text-xs text-slate-500">{user?.fullName}</p>
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    logout();
                  }}
                  className="mt-2 w-full rounded-lg py-2 text-left text-sm text-red-600"
                >
                  Đăng xuất
                </button>
              </div>
            </div>
          </div>
        )}

        <main className="flex-1 p-4 md:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
