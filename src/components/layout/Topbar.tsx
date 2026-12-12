import { Menu } from "lucide-react";
import { type User, type UserRole } from "../../store/slices/authSlice";

interface TopbarProps {
  user: User | null;
  onOpenMobileMenu: () => void;
}

export default function Topbar({ user, onOpenMobileMenu }: TopbarProps) {
  const formatRoleLabel = (role?: UserRole) =>
    role ? role.replace(/_/g, " ") : "";

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <h1 className="text-sm font-semibold text-slate-600 sm:text-base">
          Welcome back, <span className="text-slate-900">{user?.name}</span>
        </h1>
      </div>

      <div className="flex items-center gap-3">
        <span className="hidden rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700 sm:inline-block">
          {formatRoleLabel(user?.role)}
        </span>
      </div>
    </header>
  );
}
