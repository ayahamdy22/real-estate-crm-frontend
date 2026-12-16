import { Suspense, lazy, Component, type ReactNode } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import ProtectedRoute from "./routes/ProtectedRoute";
import PublicOnlyRoute from "./routes/PublicOnlyRoute";
import MainLayout from "./components/layout/MainLayout";
import GlobalNotification from "./common/ui/GlobalNotification";

// 1. Lazy-loaded pages for optimal bundle splitting
const LoginPage = lazy(() => import("./pages/auth/LoginPage"));
const RegisterPage = lazy(() => import("./pages/auth/RegisterPage"));
const DashboardPage = lazy(() => import("./pages/dashboard/DashboardPage"));
const LeadsPage = lazy(() => import("./pages/leads/LeadsPage"));
const LeadDetailsPage = lazy(() => import("./pages/leads/LeadDetailsPage"));
const PropertiesPage = lazy(() => import("./pages/properties/PropertiesPage"));
const PropertyDetailsPage = lazy(
  () => import("./pages/properties/PropertyDetailsPage"),
);
const FollowUpsPage = lazy(() => import("./pages/followUps/FollowUpsPage"));
const SettingsPage = lazy(() => import("./pages/settings/SettingsPage"));
// const LeadSourcesPage = lazy(() => import("./pages/settings/LeadSourcesPage"));
// const TeamPage = lazy(() => import("./pages/team/TeamPage"));
// const CompanySettingsPage = lazy(() => import("./pages/settings/CompanySettingsPage"));

// 2. Consistent Brand Loader
const PageLoader = () => (
  <div className="flex h-screen w-full items-center justify-center bg-slate-50">
    <div className="h-10 w-10 animate-spin rounded-full border-4 border-brand-600 border-t-transparent" />
  </div>
);

// 3. Error Boundary to catch chunk-loading or runtime crashes gracefully
class AppErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-screen flex-col items-center justify-center gap-4 bg-slate-50 p-6 text-center">
          <h2 className="text-xl font-bold text-slate-900">
            Something went wrong loading this page
          </h2>
          <p className="text-sm text-slate-600">
            Please check your connection and try refreshing.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
          >
            Reload Application
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  return (
    <AppErrorBoundary>
      <GlobalNotification />
      <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* Public Auth Routes (Blocked for authenticated users) */}
          <Route element={<PublicOnlyRoute />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
          </Route>

          {/* Protected CRM Workspace Routes (All authenticated roles) */}
          <Route element={<ProtectedRoute />}>
            <Route element={<MainLayout />}>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/leads" element={<LeadsPage />} />
              <Route path="/leads/:id" element={<LeadDetailsPage />} />
              <Route path="/properties" element={<PropertiesPage />} />
              <Route path="/properties/:id" element={<PropertyDetailsPage />} />
              <Route path="/follow-ups" element={<FollowUpsPage />} />
              <Route path="/settings" element={<SettingsPage />} />
              {/* <Route path="/lead-sources" element={<LeadSourcesPage />} /> */}

              {/* Management & Admin Only Routes */}
              <Route
                element={
                  <ProtectedRoute
                    allowedRoles={["OWNER", "ADMIN", "SALES_MANAGER"]}
                  />
                }
              >
                {/* <Route path="/team" element={<TeamPage />} /> */}
              </Route>

              {/* Owner & Admin Only Routes */}
              <Route
                element={<ProtectedRoute allowedRoles={["OWNER", "ADMIN"]} />}
              >
                {/* <Route path="/company" element={<CompanySettingsPage />} /> */}
              </Route>
            </Route>
          </Route>

          {/* Fallback Route */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </AppErrorBoundary>
  );
}
