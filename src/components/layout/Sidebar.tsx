import { NavLink, Link } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Building2,
  CalendarClock,
  UserCog,
  Settings,
  LogOut,
  X,
  Building,
  ChevronRight,
} from "lucide-react";
import { type User, type UserRole } from "../../store/slices/authSlice";

interface NavItem {
  label: string;
  path: string;
  icon: typeof LayoutDashboard;
  allowedRoles?: UserRole[];
}

const NAV_ITEMS: NavItem[] = [
  { label: "Dashboard", path: "/", icon: LayoutDashboard },
  { label: "Leads", path: "/leads", icon: Users },
  { label: "Properties", path: "/properties", icon: Building2 },
  { label: "Follow-ups", path: "/follow-ups", icon: CalendarClock },
  {
    label: "Team",
    path: "/team",
    icon: UserCog,
    allowedRoles: ["OWNER", "ADMIN", "SALES_MANAGER"],
  },
  { label: "Settings", path: "/settings", icon: Settings },
];

interface SidebarProps {
  user: User | null;
  mobileMenuOpen: boolean;
  onCloseMobileMenu: () => void;
  onLogout: () => void;
}

export default function Sidebar({
  user,
  mobileMenuOpen,
  onCloseMobileMenu,
  onLogout,
}: SidebarProps) {
  const visibleNavItems = NAV_ITEMS.filter(
    (item) =>
      !item.allowedRoles || (user && item.allowedRoles.includes(user.role)),
  );

  const formatRoleLabel = (role?: UserRole) =>
    role ? role.replace(/_/g, " ") : "";

  const renderLinks = (onItemClick?: () => void) => (
    <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
      {visibleNavItems.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === "/"}
            onClick={onItemClick}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
                isActive
                  ? "bg-brand-600 text-white shadow-sm"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`
            }
          >
            <Icon className="h-5 w-5 shrink-0" />
            <span>{item.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );

  const renderFooterProfile = (onItemClick?: () => void) => (
    <div className="border-t border-slate-200 p-4">
      <Link
        to="/settings?tab=profile"
        onClick={onItemClick}
        title="View & edit my profile"
        className="group mb-3 flex items-center gap-3 rounded-xl bg-slate-50 p-2.5 transition hover:bg-brand-50/70"
      >
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-100 text-sm font-bold text-brand-700 transition group-hover:bg-brand-600 group-hover:text-white">
          {user?.name?.charAt(0).toUpperCase() || "U"}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-slate-900 group-hover:text-brand-700">
            {user?.name}
          </p>
          <p className="truncate text-xs font-medium text-slate-500">
            {formatRoleLabel(user?.role)}
          </p>
        </div>
        <ChevronRight className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-brand-600" />
      </Link>

      <button
        type="button"
        onClick={onLogout}
        className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-rose-600 transition hover:border-rose-200 hover:bg-rose-50"
      >
        <LogOut className="h-4 w-4" />
        <span>Sign Out</span>
      </button>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-200 bg-white lg:sticky lg:top-0 lg:flex lg:h-screen">
        <div className="flex h-16 items-center gap-2.5 border-b border-slate-200 px-6">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white shadow-sm">
            <Building className="h-5 w-5" />
          </div>
          <div>
            <span className="text-base font-bold tracking-tight text-slate-900">
              EstateFlow
            </span>
            <span className="block text-[11px] font-medium text-slate-400">
              Real Estate CRM
            </span>
          </div>
        </div>

        {renderLinks()}
        {renderFooterProfile()}
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
            onClick={onCloseMobileMenu}
          />
          <aside className="relative z-50 flex w-72 flex-col bg-white shadow-xl">
            <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white">
                  <Building className="h-5 w-5" />
                </div>
                <span className="text-base font-bold text-slate-900">
                  EstateFlow
                </span>
              </div>
              <button
                type="button"
                onClick={onCloseMobileMenu}
                aria-label="Close menu"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {renderLinks(onCloseMobileMenu)}
            {renderFooterProfile(onCloseMobileMenu)}
          </aside>
        </div>
      )}
    </>
  );
}
