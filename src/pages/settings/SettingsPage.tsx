import { useSearchParams } from "react-router-dom";
import { MapPin, Share2, Building2, UserCircle } from "lucide-react";
import { useAppSelector } from "../../store/store";
import { type UserRole } from "../../store/slices/authSlice";
import AreasTab from "../../components/settings/AreasTab";
import LeadSourcesTab from "../../components/settings/LeadSourcesTab";
import CompanySettingsTab from "../../components/settings/CompanySettingsTab";
import ProfileSettingsTab from "../../components/settings/ProfileSettingsTab";

type SettingsTabKey = "areas" | "lead-sources" | "company" | "profile";

interface SettingsTabConfig {
  key: SettingsTabKey;
  label: string;
  icon: typeof MapPin;
  allowedRoles?: UserRole[];
}

const SETTINGS_TABS: SettingsTabConfig[] = [
  {
    key: "areas",
    label: "Areas",
    icon: MapPin,
    allowedRoles: ["OWNER", "ADMIN", "SALES_MANAGER"],
  },
  {
    key: "lead-sources",
    label: "Lead Sources",
    icon: Share2,
    allowedRoles: ["OWNER", "ADMIN", "SALES_MANAGER"],
  },
  {
    key: "company",
    label: "Company",
    icon: Building2,
    allowedRoles: ["OWNER", "ADMIN"],
  },
  {
    key: "profile",
    label: "My Profile",
    icon: UserCircle,
  },
];

export default function SettingsPage() {
  const { user } = useAppSelector((state) => state.auth);
  const [searchParams, setSearchParams] = useSearchParams();

  const visibleTabs = SETTINGS_TABS.filter(
    (tab) =>
      !tab.allowedRoles || (user && tab.allowedRoles.includes(user.role)),
  );

  const requestedTab = searchParams.get("tab") as SettingsTabKey | null;
  const activeTab: SettingsTabKey =
    visibleTabs.find((t) => t.key === requestedTab)?.key ||
    visibleTabs[0]?.key ||
    "profile";

  const handleTabChange = (key: SettingsTabKey) => {
    setSearchParams({ tab: key });
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Settings & Configuration
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Configure company catalogs, workspace details, and your personal
          account.
        </p>
      </div>

      {/* Horizontal Tabs Navigation */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3">
        {visibleTabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.key;

          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => handleTabChange(tab.key)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
                isActive
                  ? "bg-brand-600 text-white shadow-sm"
                  : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Active Tab Content */}
      <div>
        {activeTab === "areas" && <AreasTab />}
        {activeTab === "lead-sources" && <LeadSourcesTab />}
        {activeTab === "company" && <CompanySettingsTab />}
        {activeTab === "profile" && <ProfileSettingsTab />}
      </div>
    </div>
  );
}
